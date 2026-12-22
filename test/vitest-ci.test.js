import test from "node:test";
import assert from "node:assert/strict";
import { coverageIsInsufficient, fallbackSelection, scopeVitest } from "../src/backend-scope.js";
import { compareResults, failedVitestFiles } from "../src/compare.js";
import { renderCiComment } from "../src/report.js";

test("Vitest scope ignores a backend-only change", () => {
  const scoped = scopeVitest({
    discovery: {
      tests: [
        { id: "backend/test/score.test.js", suite: "backend", framework: "node:test" },
        { id: "frontend/src/lib/releaseDetailRefresh.test.js", suite: "frontend", framework: "vitest" },
        { id: "mcp/src/client.test.js", suite: "mcp", framework: "node:test" },
      ],
    },
    coverage: { tests: { "frontend/src/lib/releaseDetailRefresh.test.js": { status: "collected" } } },
    changed: ["backend/src/server.js", "mcp/src/client.js"],
  });
  assert.deepEqual(scoped.discovery.tests.map((item) => item.id), [
    "frontend/src/lib/releaseDetailRefresh.test.js",
  ]);
  assert.deepEqual(scoped.changed, []);
});

test("Vitest scope keeps a frontend source change and a shared change", () => {
  const scoped = scopeVitest({
    discovery: {
      tests: [{ id: "frontend/src/lib/releaseDetailRefresh.test.js", suite: "frontend", framework: "vitest" }],
    },
    coverage: { tests: {} },
    changed: ["frontend/src/lib/releaseDetailRefresh.js", "shared/index.js", "backend/src/server.js"],
  });
  assert.deepEqual(scoped.changed, ["frontend/src/lib/releaseDetailRefresh.js", "shared/index.js"]);
});

test("a missing coverage map falls back to the full Vitest suite", () => {
  const selection = fallbackSelection(
    { tests: [{ id: "frontend/src/lib/releaseDetailRefresh.test.js", suite: "frontend" }] },
    "No coverage map was available for the base revision.",
    ["frontend/src/lib/releaseDetailRefresh.js"],
  );
  assert.equal(selection.fallback, true);
  assert.equal(selection.selected.length, 1);
  assert.match(selection.fallbackReasons[0], /No coverage map/);
});

test("coverage with no collected Vitest files is insufficient", () => {
  assert.equal(
    coverageIsInsufficient(
      { tests: [{ id: "frontend/src/lib/releaseDetailRefresh.test.js" }] },
      { tests: { "frontend/src/lib/releaseDetailRefresh.test.js": { status: "failed" } } },
    ),
    true,
  );
  assert.equal(
    coverageIsInsufficient(
      { tests: [{ id: "frontend/src/lib/releaseDetailRefresh.test.js" }] },
      { tests: { "frontend/src/lib/releaseDetailRefresh.test.js": { status: "collected" } } },
    ),
    false,
  );
});

test("comparison records a Vitest failure excluded by selection", () => {
  const result = compareResults({
    suite: "vitest",
    selection: {
      fallback: false,
      selected: [{ id: "frontend/src/lib/releaseDetailRefresh.test.js" }],
    },
    selectedRun: { status: "passed", durationMs: 1200, failures: [] },
    fullCi: {
      status: "failed",
      durationMs: 33000,
      failures: ["frontend/src/lib/apiClient.test.js"],
    },
  });
  assert.deepEqual(result.missed, ["frontend/src/lib/apiClient.test.js"]);
});

test("an unidentified Vitest CI failure is named as a Vitest miss", () => {
  const result = compareResults({
    suite: "vitest",
    selection: { fallback: false, selected: [{ id: "frontend/src/lib/releaseDetailRefresh.test.js" }] },
    selectedRun: { status: "passed", durationMs: 1200, failures: [] },
    fullCi: { status: "failed", durationMs: 33000, failures: [] },
  });
  assert.deepEqual(result.missed, ["Vitest suite failed, and the failing files could not be identified"]);
});

test("failed Vitest files are read from a CI log", () => {
  const log = [
    "2026-12-22T13:49:55.2069233Z  ✓ src/lib/releaseStatus.test.js (8 tests) 9ms",
    "2026-12-22T13:49:56.1000000Z  ❯ src/lib/releaseDetailRefresh.test.js (16 tests | 1 failed) 11ms",
    "2026-12-22T13:49:56.2000000Z FAIL  src/lib/apiClient.test.js > getWorkspaceId > reads the stored id",
  ].join("\n");
  assert.deepEqual(failedVitestFiles(log), [
    "frontend/src/lib/apiClient.test.js",
    "frontend/src/lib/releaseDetailRefresh.test.js",
  ]);
});

test("Vitest comparison comment distinguishes fallback from zero selected tests", () => {
  const fallback = renderCiComment({
    base: "758fe374286a86bdf8dac0d829e6b2603f004077",
    head: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    suite: "vitest",
    discovery: {
      tests: [
        { id: "frontend/src/lib/releaseDetailRefresh.test.js" },
        { id: "frontend/src/lib/apiClient.test.js" },
      ],
    },
    selection: {
      fallback: true,
      fallbackReasons: ["frontend/src/components/app/views/TrendView.jsx has no collected coverage."],
      selected: [
        { id: "frontend/src/lib/releaseDetailRefresh.test.js", reason: "Included because selection fell back to the full suite." },
        { id: "frontend/src/lib/apiClient.test.js", reason: "Included because selection fell back to the full suite." },
      ],
      excluded: [],
    },
    selectedRun: {
      files: [
        "frontend/src/lib/releaseDetailRefresh.test.js",
        "frontend/src/lib/apiClient.test.js",
      ],
    },
    ciComparison: {
      selectedStatus: "passed",
      selectedDurationMs: 9000,
      fullStatus: "passed",
      fullDurationMs: 33000,
      fallback: true,
      missed: [],
    },
  });
  const fallbackVisible = fallback.split("<details>")[0];
  assert.match(fallback, /## Runloom · Vitest comparison/);
  assert.match(fallbackVisible, /\*\*Selection:\*\* Full-suite fallback/);
  assert.match(fallbackVisible, /TrendView\.jsx has no collected coverage/);
  assert.match(fallbackVisible, /not selective test reduction/);
  assert.doesNotMatch(fallbackVisible, /releaseDetailRefresh\.test\.js/);

  const none = renderCiComment({
    suite: "vitest",
    discovery: {
      tests: [
        { id: "frontend/src/lib/releaseDetailRefresh.test.js" },
        { id: "frontend/src/lib/apiClient.test.js" },
      ],
    },
    selection: {
      fallback: false,
      fallbackReasons: [],
      selected: [],
      excluded: [
        { id: "frontend/src/lib/releaseDetailRefresh.test.js", reason: "Did not execute the changed lines." },
        { id: "frontend/src/lib/apiClient.test.js", reason: "Did not execute the changed lines." },
      ],
    },
    selectedRun: { files: [] },
    ciComparison: {
      selectedStatus: "passed",
      selectedDurationMs: 0,
      fullStatus: "passed",
      fullDurationMs: 33000,
      fallback: false,
      missed: [],
    },
  });
  const noneVisible = none.split("<details>")[0];
  assert.match(none, /## Runloom · Vitest comparison/);
  assert.match(noneVisible, /\*\*Selection:\*\* 0 of 2 test files/);
  assert.match(noneVisible, /No test files were selected for this change/);
  assert.doesNotMatch(noneVisible, /Full-suite fallback/);
});
