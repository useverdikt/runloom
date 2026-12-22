import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { coveredLinesFromIstanbul, coveredLinesFromV8, nestedFunctionLines, scriptLoaded } from "./lines.js";

const BACKEND_ENV = {
  DATABASE_URL: process.env.DATABASE_URL || "postgresql://verdikt:verdikt@127.0.0.1:5432/verdikt_test",
  TEST_DATABASE_URL: process.env.TEST_DATABASE_URL || "postgresql://verdikt:verdikt@127.0.0.1:5432/verdikt_test",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "unit-test-stub-gemini-key-not-for-production-use",
  GEMINI_LIVE_TEST: "0",
};

export function collectCoverage(repo, tests, outFile) {
  const map = { collectedAt: new Date().toISOString(), tests: {} };
  for (const test of tests) {
    if (!test.mapped) {
      map.tests[test.id] = { status: "unmapped", reason: "Playwright coverage is not collected in milestone one." };
      continue;
    }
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
  if (test.framework === "vitest") return collectVitest(repo, test);
  return collectNodeTest(repo, test);
}

function collectNodeTest(repo, test) {
  const coverageDir = fs.mkdtempSync(path.join(os.tmpdir(), "runloom-v8-"));
  const cwd = test.suite === "mcp" ? path.join(repo, "mcp") : path.join(repo, "backend");
  const target = test.suite === "mcp" ? path.relative(cwd, path.join(repo, test.id)) : path.relative(cwd, path.join(repo, test.id));
  try {
    execFileSync(process.execPath, ["--test", target], {
      cwd,
      env: { ...process.env, ...BACKEND_ENV, NODE_V8_COVERAGE: coverageDir },
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (error) {
    const detail = error.stderr || error.stdout || error.message;
    throw new Error(`Test file failed while collecting coverage: ${String(detail).slice(0, 400)}`);
  }
  const files = {};
  const loaded = [];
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
        files[relative] = { lines, nestedFunctionLines: nested };
      }
    }
  }
  fs.rmSync(coverageDir, { recursive: true, force: true });
  return { status: "collected", files, loaded: [...new Set(loaded)].sort() };
}

function collectVitest(repo, test) {
  const reports = fs.mkdtempSync(path.join(os.tmpdir(), "runloom-vitest-"));
  const relative = path.relative(path.join(repo, "frontend"), path.join(repo, test.id));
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
        cwd: path.join(repo, "frontend"),
        env: process.env,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
  } catch (error) {
    const detail = error.stderr || error.stdout || error.message;
    throw new Error(`Vitest coverage failed: ${String(detail).slice(0, 400)}`);
  }
  const coveragePath = path.join(reports, "coverage-final.json");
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

function projectPath(repo, url) {
  const cleaned = url.replace(/^file:\/\//, "");
  const absolute = path.resolve(cleaned);
  const relative = path.relative(repo, absolute).split(path.sep).join("/");
  if (!relative || relative.startsWith("..") || relative.includes("node_modules/")) return null;
  if (relative.includes("/test/") || relative.endsWith(".test.js") || relative.endsWith(".spec.js")) return null;
  return relative;
}
