import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { coveredLinesFromIstanbul, coveredLinesFromV8, nestedFunctionLines, scriptLoaded } from "./lines.js";
import { inlineSourceMap, originalLinesForOffsets } from "./sourcemap.js";

const BACKEND_ENV = {
  DATABASE_URL: process.env.DATABASE_URL || "postgresql://verdikt:verdikt@127.0.0.1:5432/verdikt_test",
  TEST_DATABASE_URL: process.env.TEST_DATABASE_URL || "postgresql://verdikt:verdikt@127.0.0.1:5432/verdikt_test",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "unit-test-stub-gemini-key-not-for-production-use",
  GEMINI_LIVE_TEST: "0",
};

const PLAYWRIGHT_REGISTER = path.join(path.dirname(fileURLToPath(import.meta.url)), "playwright", "register.mjs");

export function collectCoverage(repo, tests, outFile) {
  const map = { collectedAt: new Date().toISOString(), tests: {} };
  for (const test of tests) {
    process.stderr.write(`coverage ${test.id}\n`);
    try {
      map.tests[test.id] = collectOne(repo, test);
    } catch (error) {
      map.tests[test.id] = {
        status: "failed",
        reason: error instanceof Error ? error.message : String(error),
        files: {},
        loaded: [],
      };
    }
  }
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(map, null, 2));
  return map;
}

function collectOne(repo, test) {
  if (test.framework === "playwright") return collectPlaywright(repo, test);
  if (test.framework === "vitest") return collectVitest(repo, test);
  return collectNodeTest(repo, test);
}

function collectNodeTest(repo, test) {
  const coverageDir = fs.mkdtempSync(path.join(os.tmpdir(), "runloom-v8-"));
  const cwd = nodeCwd(repo, test);
  const target = path.relative(cwd, path.join(repo, test.id));
  try {
    execFileSync(process.execPath, ["--test", target], {
      cwd,
      env: { ...process.env, ...BACKEND_ENV, NODE_V8_COVERAGE: coverageDir },
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (error) {
    throw new Error(`Test file failed while collecting coverage: ${failureDetail(error)}`);
  }
  const parsed = readV8Coverage(repo, coverageDir);
  fs.rmSync(coverageDir, { recursive: true, force: true });
  return { status: "collected", ...parsed };
}

function collectVitest(repo, test) {
  const reports = fs.mkdtempSync(path.join(os.tmpdir(), "runloom-vitest-"));
  const cwd = vitestCwd(repo, test);
  const relative = path.relative(cwd, path.join(repo, test.id));
  try {
    execFileSync(
      "npx",
      [
        "vitest",
        "run",
        relative,
        "--coverage",
        "--coverage.provider=v8",
        "--coverage.reporter=json",
        `--coverage.reportsDirectory=${reports}`,
      ],
      {
        cwd,
        env: process.env,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
  } catch (error) {
    throw new Error(`Vitest coverage failed: ${failureDetail(error)}`);
  }
  const coveragePath = path.join(reports, "coverage-final.json");
  if (!fs.existsSync(coveragePath)) {
    throw new Error("Vitest coverage failed: coverage-final.json was not written.");
  }
  const payload = JSON.parse(fs.readFileSync(coveragePath, "utf8"));
  const files = {};
  const loaded = [];
  for (const [absolute, fileCoverage] of Object.entries(payload)) {
    const relativePath = projectPath(repo, absolute);
    if (!relativePath) continue;
    loaded.push(relativePath);
    const lines = [...coveredLinesFromIstanbul(fileCoverage)].sort((a, b) => a - b);
    files[relativePath] = { lines, nestedFunctionLines: lines };
  }
  fs.rmSync(reports, { recursive: true, force: true });
  return { status: "collected", files, loaded: [...new Set(loaded)].sort() };
}

function collectPlaywright(repo, test) {
  const frontend = playwrightCwd(repo);
  const browserDir = fs.mkdtempSync(path.join(os.tmpdir(), "runloom-browser-"));
  const backendDir = fs.mkdtempSync(path.join(os.tmpdir(), "runloom-e2e-v8-"));
  const servers = [];
  try {
    if (syncPortOpen(5174) || syncPortOpen(8787)) {
      throw new Error("Playwright coverage needs ports 5174 and 8787 free.");
    }
    if (fs.existsSync(path.join(repo, "backend", "src", "server.js"))) {
      servers.push(
        spawn(process.execPath, ["src/server.js"], {
          cwd: path.join(repo, "backend"),
          env: { ...process.env, ...BACKEND_ENV, NODE_V8_COVERAGE: backendDir },
          stdio: ["ignore", "pipe", "pipe"],
          detached: true,
        }),
      );
    }
    if (fs.existsSync(path.join(frontend, "package.json"))) {
      servers.push(
        spawn("npm", ["run", "dev"], {
          cwd: frontend,
          env: process.env,
          stdio: ["ignore", "pipe", "pipe"],
          detached: true,
        }),
      );
    }
    waitForPort(8787, fs.existsSync(path.join(repo, "backend", "src", "server.js")));
    waitForPort(5174, true);
    const relative = path.relative(frontend, path.join(repo, test.id));
    try {
      const playwrightEnv = {
        ...process.env,
        ...BACKEND_ENV,
        RUNLOOM_BROWSER_COVERAGE: browserDir,
        NODE_OPTIONS: appendNodeOption(process.env.NODE_OPTIONS, `--import ${PLAYWRIGHT_REGISTER}`),
      };
      // GitHub Actions sets CI=true, which stops Playwright reusing the coverage servers.
      delete playwrightEnv.CI;
      execFileSync("npx", ["playwright", "test", relative, "--workers=1", "--reporter=line"], {
        cwd: frontend,
        env: playwrightEnv,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      });
    } catch (error) {
      throw new Error(`Playwright coverage failed: ${failureDetail(error)}`);
    }
  } finally {
    stopServers(servers);
  }

  const backend = readV8Coverage(repo, backendDir);
  const browser = readBrowserCoverage(repo, browserDir);
  fs.rmSync(browserDir, { recursive: true, force: true });
  fs.rmSync(backendDir, { recursive: true, force: true });
  if (!Object.keys(browser.files).length && !browser.loaded.length) {
    throw new Error("Playwright browser coverage was empty.");
  }
  return {
    status: "collected",
    files: mergeFiles(backend.files, browser.files),
    loaded: [...new Set([...backend.loaded, ...browser.loaded])].sort(),
  };
}

function readV8Coverage(repo, coverageDir) {
  const files = {};
  const loaded = [];
  if (!fs.existsSync(coverageDir)) return { files, loaded };
  for (const name of fs.readdirSync(coverageDir)) {
    const payload = JSON.parse(fs.readFileSync(path.join(coverageDir, name), "utf8"));
    for (const script of payload.result || []) {
      const relative = projectPath(repo, script.url);
      if (!relative) continue;
      const sourcePath = path.join(repo, relative);
      if (!fs.existsSync(sourcePath)) continue;
      const source = fs.readFileSync(sourcePath, "utf8");
      if (scriptLoaded(script)) loaded.push(relative);
      const lines = [...coveredLinesFromV8(source, script)].sort((a, b) => a - b);
      const nested = [...nestedFunctionLines(source, script)].sort((a, b) => a - b);
      if (lines.length || nested.length) {
        files[relative] = mergeFile(files[relative], { lines, nestedFunctionLines: nested });
      }
    }
  }
  return { files, loaded: [...new Set(loaded)].sort() };
}

function readBrowserCoverage(repo, coverageDir) {
  const files = {};
  const loaded = [];
  if (!fs.existsSync(coverageDir)) return { files, loaded };
  for (const name of fs.readdirSync(coverageDir)) {
    const entries = JSON.parse(fs.readFileSync(path.join(coverageDir, name), "utf8"));
    for (const entry of entries) {
      const relative = browserProjectPath(repo, entry.url);
      if (!relative) continue;
      const sourcePath = path.join(repo, relative);
      if (!fs.existsSync(sourcePath)) continue;
      loaded.push(relative);
      const source = entry.source || "";
      const map = inlineSourceMap(source);
      if (!map) continue;
      const executed = [];
      const nested = [];
      for (const fn of entry.functions || []) {
        const top = fn.ranges?.[0];
        const wrapper =
          !fn.functionName && top && top.startOffset === 0 && top.endOffset >= Math.max(0, source.length - 1);
        if (wrapper || !top) continue;
        nested.push(top);
        for (const range of fn.ranges || []) {
          if (range.count) executed.push(range);
        }
      }
      const original = fs.readFileSync(sourcePath, "utf8");
      const lines = [...originalLinesForOffsets(source, map, executed)].filter((line) => line <= original.split("\n").length);
      const nestedLines = [...originalLinesForOffsets(source, map, nested)];
      files[relative] = mergeFile(files[relative], {
        lines: lines.sort((a, b) => a - b),
        nestedFunctionLines: nestedLines.sort((a, b) => a - b),
      });
    }
  }
  return { files, loaded: [...new Set(loaded)].sort() };
}

function mergeFiles(left, right) {
  const files = { ...left };
  for (const [file, info] of Object.entries(right)) {
    files[file] = mergeFile(files[file], info);
  }
  return files;
}

function mergeFile(current, next) {
  if (!current) return next;
  return {
    lines: [...new Set([...(current.lines || []), ...(next.lines || [])])].sort((a, b) => a - b),
    nestedFunctionLines: [...new Set([...(current.nestedFunctionLines || []), ...(next.nestedFunctionLines || [])])].sort(
      (a, b) => a - b,
    ),
  };
}

function nodeCwd(repo, test) {
  if (test.suite === "mcp" || test.id.startsWith("mcp/")) return path.join(repo, "mcp");
  if (test.id.startsWith("backend/")) return path.join(repo, "backend");
  return repo;
}

function vitestCwd(repo, test) {
  if (test.id.startsWith("frontend/")) return path.join(repo, "frontend");
  return repo;
}

function playwrightCwd(repo) {
  if (fs.existsSync(path.join(repo, "frontend", "playwright.config.js"))) return path.join(repo, "frontend");
  return repo;
}

function projectPath(repo, url) {
  const cleaned = String(url || "").replace(/^file:\/\//, "");
  const absolute = path.resolve(cleaned);
  const relative = path.relative(repo, absolute).split(path.sep).join("/");
  if (!relative || relative.startsWith("..") || relative.includes("node_modules/")) return null;
  if (relative.includes("/test/") || /\.(test|spec)\.(js|jsx|ts|tsx)$/.test(relative)) return null;
  return relative;
}

function browserProjectPath(repo, url) {
  try {
    const parsed = new URL(url);
    if (parsed.pathname.startsWith("/src/")) return `frontend${parsed.pathname}`;
    const fsMarker = "/@fs/";
    const index = parsed.pathname.indexOf(fsMarker);
    if (index >= 0) {
      const absolute = parsed.pathname.slice(index + fsMarker.length - 1);
      return projectPath(repo, absolute);
    }
  } catch {
    return null;
  }
  return null;
}

function failureDetail(error) {
  const text = [error.stderr, error.stdout, error.message]
    .filter(Boolean)
    .map((part) => String(part))
    .join("\n");
  const useful = text
    .split("\n")
    .filter((line) => !/NO_COLOR|FORCE_COLOR|trace-warnings/.test(line))
    .join("\n")
    .trim();
  return (useful || text || String(error)).slice(-800);
}

function appendNodeOption(current, option) {
  return current ? `${current} ${option}` : option;
}

function waitForPort(port, required) {
  if (!required) return;
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    if (syncPortOpen(port)) return;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250);
  }
  throw new Error(`Timed out waiting for port ${port}.`);
}

function syncPortOpen(port) {
  try {
    execFileSync(process.execPath, ["-e", `const n=require('net');const s=n.connect(${port},'127.0.0.1');s.on('connect',()=>{s.end();process.exit(0)});s.on('error',()=>process.exit(1));`], {
      stdio: "ignore",
    });
    return true;
  } catch {
    return false;
  }
}

function stopServers(servers) {
  for (const child of servers) {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      if (child.exitCode === null) child.kill("SIGTERM");
    }
  }
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline && (syncPortOpen(5174) || syncPortOpen(8787))) {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
  }
  for (const child of servers) {
    try {
      process.kill(-child.pid, "SIGKILL");
    } catch {
      if (child.exitCode === null) child.kill("SIGKILL");
    }
  }
}
