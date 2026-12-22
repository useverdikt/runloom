import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BACKEND_ENV = {
  DATABASE_URL: process.env.DATABASE_URL || "postgresql://verdikt:verdikt@127.0.0.1:5432/verdikt_test",
  TEST_DATABASE_URL: process.env.TEST_DATABASE_URL || "postgresql://verdikt:verdikt@127.0.0.1:5432/verdikt_test",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "unit-test-stub-gemini-key-not-for-production-use",
  GEMINI_LIVE_TEST: "0",
};

export function runSelected(repo, tests) {
  const started = Date.now();
  const failures = [];
  const ordinary = tests.filter((test) => test.framework !== "playwright");
  const playwright = tests.filter((test) => test.framework === "playwright");
  for (const test of ordinary) {
    try {
      runOne(repo, test);
    } catch {
      failures.push(test.id);
    }
  }
  failures.push(...runPlaywright(repo, playwright));
  return {
    status: failures.length ? "failed" : "passed",
    durationMs: Date.now() - started,
    failures,
  };
}

export function runFullMapped(repo, tests) {
  return runSelected(repo, tests);
}

export function runPlaywrightSelected(repo, tests) {
  const started = Date.now();
  const selected = tests.filter((test) => test.framework === "playwright");
  const failures = runPlaywright(repo, selected);
  return {
    status: failures.length ? "failed" : "passed",
    durationMs: Date.now() - started,
    failures,
    files: selected.map((test) => test.id),
  };
}

export function runVitestSelected(repo, tests) {
  const started = Date.now();
  const selected = tests.filter((test) => test.suite === "frontend" && test.framework === "vitest");
  if (!selected.length) {
    return { status: "passed", durationMs: Date.now() - started, failures: [], files: [] };
  }
  const cwd = path.join(repo, "frontend");
  const relatives = selected.map((test) => path.relative(cwd, path.join(repo, test.id)));
  try {
    execFileSync("npx", ["vitest", "run", ...relatives], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return {
      status: "passed",
      durationMs: Date.now() - started,
      failures: [],
      files: selected.map((test) => test.id),
    };
  } catch (error) {
    const failures = [];
    for (const test of selected) {
      const relative = path.relative(cwd, path.join(repo, test.id));
      try {
        execFileSync("npx", ["vitest", "run", relative], {
          cwd,
          stdio: "ignore",
        });
      } catch {
        failures.push(test.id);
      }
    }
    const output = `${error.stdout || ""}\n${error.stderr || ""}`;
    return {
      status: "failed",
      durationMs: Date.now() - started,
      failures: failures.length ? failures : selected.map((test) => test.id),
      files: selected.map((test) => test.id),
      detail: output.slice(-2000),
    };
  }
}

export function runBackendSelected(repo, tests) {
  const started = Date.now();
  const selected = tests.filter((test) => test.suite === "backend" && test.framework === "node:test");
  if (!selected.length) {
    return { status: "passed", durationMs: Date.now() - started, failures: [], files: [] };
  }
  const cwd = path.join(repo, "backend");
  const relatives = selected.map((test) => path.relative(cwd, path.join(repo, test.id)));
  try {
    execFileSync(process.execPath, ["--test-concurrency=1", "--test", ...relatives], {
      cwd,
      env: { ...process.env, ...BACKEND_ENV },
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return {
      status: "passed",
      durationMs: Date.now() - started,
      failures: [],
      files: selected.map((test) => test.id),
    };
  } catch (error) {
    const output = `${error.stdout || ""}\n${error.stderr || ""}`;
    const failures = selected
      .filter((test) => output.includes(path.basename(test.id)))
      .map((test) => test.id);
    return {
      status: "failed",
      durationMs: Date.now() - started,
      failures: failures.length ? failures : selected.map((test) => test.id),
      files: selected.map((test) => test.id),
      detail: output.slice(-2000),
    };
  }
}

function runOne(repo, test) {
  if (test.framework === "vitest") {
    const cwd = test.id.startsWith("frontend/") ? path.join(repo, "frontend") : repo;
    const relative = path.relative(cwd, path.join(repo, test.id));
    execFileSync("npx", ["vitest", "run", relative], {
      cwd,
      stdio: "ignore",
    });
    return;
  }
  const cwd = test.suite === "mcp" || test.id.startsWith("mcp/")
    ? path.join(repo, "mcp")
    : test.id.startsWith("backend/")
      ? path.join(repo, "backend")
      : repo;
  const relative = path.relative(cwd, path.join(repo, test.id));
  execFileSync(process.execPath, ["--test", relative], {
    cwd,
    env: { ...process.env, ...BACKEND_ENV },
    stdio: "ignore",
  });
}

function runPlaywright(repo, tests) {
  if (!tests.length) return [];
  const cwd = fs.existsSync(path.join(repo, "frontend", "playwright.config.js"))
    ? path.join(repo, "frontend")
    : repo;
  const relatives = tests.map((test) => path.relative(cwd, path.join(repo, test.id)));
  try {
    execFileSync("npx", ["playwright", "test", ...relatives, "--workers=1", "--reporter=line"], {
      cwd,
      env: { ...process.env, ...BACKEND_ENV },
      stdio: "ignore",
    });
    return [];
  } catch {
    const failures = [];
    for (const test of tests) {
      const relative = path.relative(cwd, path.join(repo, test.id));
      try {
        execFileSync("npx", ["playwright", "test", relative, "--workers=1", "--reporter=line"], {
          cwd,
          env: { ...process.env, ...BACKEND_ENV },
          stdio: "ignore",
        });
      } catch {
        failures.push(test.id);
      }
    }
    return failures;
  }
}
