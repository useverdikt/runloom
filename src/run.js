import { execFileSync } from "node:child_process";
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
  for (const test of tests) {
    if (test.suite === "e2e") continue;
    try {
      runOne(repo, test);
    } catch (error) {
      failures.push(test.id);
    }
  }
  return {
    status: failures.length ? "failed" : "passed",
    durationMs: Date.now() - started,
    failures,
  };
}

export function runFullMapped(repo, tests) {
  return runSelected(repo, tests.filter((test) => test.suite !== "e2e"));
}

function runOne(repo, test) {
  if (test.framework === "vitest") {
    const relative = path.relative(path.join(repo, "frontend"), path.join(repo, test.id));
    execFileSync("npx", ["vitest", "run", relative], {
      cwd: path.join(repo, "frontend"),
      stdio: "ignore",
    });
    return;
  }
  const cwd = test.suite === "mcp" ? path.join(repo, "mcp") : path.join(repo, "backend");
  const relative = path.relative(cwd, path.join(repo, test.id));
  execFileSync(process.execPath, ["--test", relative], {
    cwd,
    env: { ...process.env, ...BACKEND_ENV },
    stdio: "ignore",
  });
}
