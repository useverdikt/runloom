import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { selectTests } from "../src/select.js";

function git(repo, args) {
  execFileSync("git", ["-C", repo, ...args], { stdio: "ignore" });
}

test("selects only the test that executed the changed line", () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "runloom-select-"));
  fs.mkdirSync(path.join(repo, "backend", "src"), { recursive: true });
  fs.writeFileSync(path.join(repo, "backend", "src", "score.js"), "function score() {\n  return 1;\n}\n");
  git(repo, ["init"]);
  git(repo, ["config", "user.email", "ci@example.invalid"]);
  git(repo, ["config", "user.name", "CI"]);
  git(repo, ["add", "."]);
  git(repo, ["commit", "-m", "base"]);
  const base = execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  fs.writeFileSync(path.join(repo, "backend", "src", "score.js"), "function score() {\n  return 2;\n}\n");
  git(repo, ["add", "."]);
  git(repo, ["commit", "-m", "head"]);
  const head = execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();

  const discovery = {
    tests: [
      { id: "backend/test/score.test.js", suite: "backend", framework: "node:test", mapped: true },
      { id: "backend/test/other.test.js", suite: "backend", framework: "node:test", mapped: true },
    ],
  };
  const coverage = {
    tests: {
      "backend/test/score.test.js": {
        status: "collected",
        loaded: ["backend/src/score.js"],
        files: { "backend/src/score.js": { lines: [2], nestedFunctionLines: [1, 2, 3] } },
      },
      "backend/test/other.test.js": {
        status: "collected",
        loaded: ["backend/src/score.js"],
        files: { "backend/src/score.js": { lines: [], nestedFunctionLines: [1, 2, 3] } },
      },
    },
  };

  const result = selectTests({
    repo,
    base,
    head,
    discovery,
    coverage,
    dependents: [],
    changed: ["backend/src/score.js"],
  });

  assert.equal(result.fallback, false);
  assert.deepEqual(result.selected.map((item) => item.id), ["backend/test/score.test.js"]);
  assert.deepEqual(result.excluded.map((item) => item.id), ["backend/test/other.test.js"]);
});

test("an insertion selects tests that executed the surrounding lines", () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "runloom-insert-"));
  fs.mkdirSync(path.join(repo, "backend", "src"), { recursive: true });
  fs.writeFileSync(path.join(repo, "backend", "src", "score.js"), "function score() {\n  return 1;\n}\n");
  git(repo, ["init"]);
  git(repo, ["config", "user.email", "ci@example.invalid"]);
  git(repo, ["config", "user.name", "CI"]);
  git(repo, ["add", "."]);
  git(repo, ["commit", "-m", "base"]);
  const base = execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  fs.writeFileSync(path.join(repo, "backend", "src", "score.js"), "function score() {\n  const next = 1;\n  return next;\n}\n");
  git(repo, ["add", "."]);
  git(repo, ["commit", "-m", "head"]);
  const head = execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();

  const result = selectTests({
    repo,
    base,
    head,
    discovery: {
      tests: [
        { id: "backend/test/score.test.js", suite: "backend", framework: "node:test", mapped: true },
        { id: "backend/test/other.test.js", suite: "backend", framework: "node:test", mapped: true },
      ],
    },
    coverage: {
      tests: {
        "backend/test/score.test.js": {
          status: "collected",
          loaded: ["backend/src/score.js"],
          files: { "backend/src/score.js": { lines: [2], nestedFunctionLines: [1, 2, 3] } },
        },
        "backend/test/other.test.js": {
          status: "collected",
          loaded: ["backend/src/score.js"],
          files: { "backend/src/score.js": { lines: [], nestedFunctionLines: [1, 2, 3] } },
        },
      },
    },
    dependents: [],
    changed: ["backend/src/score.js"],
  });

  assert.equal(result.fallback, false);
  assert.deepEqual(result.selected.map((item) => item.id), ["backend/test/score.test.js"]);
});

test("falls back when a changed source file has no coverage", () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "runloom-fallback-"));
  fs.mkdirSync(path.join(repo, "backend", "src"), { recursive: true });
  fs.writeFileSync(path.join(repo, "backend", "src", "score.js"), "module.exports = 1;\n");
  git(repo, ["init"]);
  git(repo, ["config", "user.email", "ci@example.invalid"]);
  git(repo, ["config", "user.name", "CI"]);
  git(repo, ["add", "."]);
  git(repo, ["commit", "-m", "base"]);
  const base = execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  fs.writeFileSync(path.join(repo, "backend", "src", "score.js"), "module.exports = 2;\n");
  git(repo, ["add", "."]);
  git(repo, ["commit", "-m", "head"]);
  const head = execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();

  const discovery = {
    tests: [{ id: "backend/test/score.test.js", suite: "backend", framework: "node:test", mapped: true }],
  };
  const result = selectTests({
    repo,
    base,
    head,
    discovery,
    coverage: { tests: {} },
    dependents: [],
    changed: ["backend/src/score.js"],
  });
  assert.equal(result.fallback, true);
  assert.equal(result.selected.length, 1);
  assert.match(result.fallbackReasons[0], /no collected coverage/);
});

test("excludes a Playwright spec that did not execute the changed line", () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "runloom-e2e-select-"));
  fs.mkdirSync(path.join(repo, "frontend", "src"), { recursive: true });
  fs.writeFileSync(path.join(repo, "frontend", "src", "LoginPage.jsx"), "export function LoginPage() {\n  return 1;\n}\n");
  git(repo, ["init"]);
  git(repo, ["config", "user.email", "ci@example.invalid"]);
  git(repo, ["config", "user.name", "CI"]);
  git(repo, ["add", "."]);
  git(repo, ["commit", "-m", "base"]);
  const base = execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  fs.writeFileSync(path.join(repo, "frontend", "src", "LoginPage.jsx"), "export function LoginPage() {\n  return 2;\n}\n");
  git(repo, ["add", "."]);
  git(repo, ["commit", "-m", "head"]);
  const head = execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();

  const result = selectTests({
    repo,
    base,
    head,
    discovery: {
      tests: [
        { id: "frontend/e2e/app.spec.js", suite: "e2e", framework: "playwright", mapped: true },
        { id: "frontend/e2e/regression.spec.js", suite: "e2e", framework: "playwright", mapped: true },
      ],
    },
    coverage: {
      tests: {
        "frontend/e2e/app.spec.js": {
          status: "collected",
          loaded: ["frontend/src/LoginPage.jsx"],
          files: { "frontend/src/LoginPage.jsx": { lines: [2], nestedFunctionLines: [1, 2, 3] } },
        },
        "frontend/e2e/regression.spec.js": {
          status: "collected",
          loaded: ["frontend/src/LoginPage.jsx"],
          files: { "frontend/src/LoginPage.jsx": { lines: [], nestedFunctionLines: [1, 2, 3] } },
        },
      },
    },
    dependents: [],
    changed: ["frontend/src/LoginPage.jsx"],
  });

  assert.equal(result.fallback, false);
  assert.deepEqual(result.selected.map((item) => item.id), ["frontend/e2e/app.spec.js"]);
  assert.deepEqual(result.excluded.map((item) => item.id), ["frontend/e2e/regression.spec.js"]);
});

test("keeps a Playwright spec selected when its coverage failed", () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "runloom-e2e-failed-"));
  fs.mkdirSync(path.join(repo, "frontend", "src"), { recursive: true });
  fs.writeFileSync(path.join(repo, "frontend", "src", "LoginPage.jsx"), "export function LoginPage() {\n  return 1;\n}\n");
  git(repo, ["init"]);
  git(repo, ["config", "user.email", "ci@example.invalid"]);
  git(repo, ["config", "user.name", "CI"]);
  git(repo, ["add", "."]);
  git(repo, ["commit", "-m", "base"]);
  const base = execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  fs.writeFileSync(path.join(repo, "frontend", "src", "LoginPage.jsx"), "export function LoginPage() {\n  return 2;\n}\n");
  git(repo, ["add", "."]);
  git(repo, ["commit", "-m", "head"]);
  const head = execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();

  const result = selectTests({
    repo,
    base,
    head,
    discovery: {
      tests: [
        { id: "frontend/e2e/app.spec.js", suite: "e2e", framework: "playwright", mapped: true },
        { id: "frontend/e2e/regression.spec.js", suite: "e2e", framework: "playwright", mapped: true },
      ],
    },
    coverage: {
      tests: {
        "frontend/e2e/app.spec.js": {
          status: "collected",
          loaded: ["frontend/src/LoginPage.jsx"],
          files: { "frontend/src/LoginPage.jsx": { lines: [2], nestedFunctionLines: [1, 2, 3] } },
        },
        "frontend/e2e/regression.spec.js": {
          status: "failed",
          reason: "browser coverage missing",
          files: {},
          loaded: [],
        },
      },
    },
    dependents: [],
    changed: ["frontend/src/LoginPage.jsx"],
  });

  assert.equal(result.fallback, false);
  assert.deepEqual(result.selected.map((item) => item.id).sort(), [
    "frontend/e2e/app.spec.js",
    "frontend/e2e/regression.spec.js",
  ]);
});
