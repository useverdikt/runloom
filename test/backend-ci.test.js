import test from "node:test";
import assert from "node:assert/strict";
import { scopeBackend, fallbackSelection } from "../src/backend-scope.js";
import { compareResults, failedBackendFiles } from "../src/compare.js";

test("backend scope ignores a frontend-only change", () => {
  const scoped = scopeBackend({
    discovery: {
      tests: [
        { id: "backend/test/score.test.js", suite: "backend", framework: "node:test" },
        { id: "frontend/src/lib/score.test.js", suite: "frontend", framework: "vitest" },
      ],
    },
    coverage: { tests: { "backend/test/score.test.js": { status: "collected" } } },
    changed: ["frontend/src/pages/LoginPage.jsx"],
  });
  assert.deepEqual(scoped.discovery.tests.map((test) => test.id), ["backend/test/score.test.js"]);
  assert.deepEqual(scoped.changed, []);
});

test("a missing coverage map falls back to the full backend suite", () => {
  const selection = fallbackSelection(
    { tests: [{ id: "backend/test/score.test.js", suite: "backend" }] },
    "No coverage map was available for the base revision.",
    ["backend/src/score.js"],
  );
  assert.equal(selection.fallback, true);
  assert.equal(selection.selected.length, 1);
  assert.match(selection.fallbackReasons[0], /No coverage map/);
});

test("comparison records a backend failure excluded by selection", () => {
  const result = compareResults({
    selection: {
      fallback: false,
      selected: [{ id: "backend/test/score.test.js" }],
    },
    selectedRun: { status: "passed", durationMs: 1200, failures: [] },
    fullCi: { status: "failed", durationMs: 48000, failures: ["backend/test/other.test.js"] },
  });
  assert.deepEqual(result.missed, ["backend/test/other.test.js"]);
});

test("comparison records no miss when the selected run failed the same file", () => {
  const result = compareResults({
    selection: {
      fallback: false,
      selected: [{ id: "backend/test/score.test.js" }],
    },
    selectedRun: { status: "failed", durationMs: 900, failures: ["backend/test/score.test.js"] },
    fullCi: { status: "failed", durationMs: 48000, failures: ["backend/test/score.test.js"] },
  });
  assert.deepEqual(result.missed, []);
});

test("failed backend files are read from a shard log", () => {
  const log = "not ok 4 - rejects a bad token\n  test at test/api.auth.test.js:18:1\n";
  assert.deepEqual(failedBackendFiles(log), ["backend/test/api.auth.test.js"]);
});
