import test from "node:test";
import assert from "node:assert/strict";
import { scopePlaywright, fallbackSelection } from "../src/backend-scope.js";
import { compareResults, failedPlaywrightFiles } from "../src/compare.js";
import { renderReport } from "../src/report.js";

test("Playwright scope ignores an MCP-only change", () => {
  const scoped = scopePlaywright({
    discovery: {
      tests: [
        { id: "backend/test/score.test.js", suite: "backend", framework: "node:test" },
        { id: "frontend/e2e/app.spec.js", suite: "e2e", framework: "playwright" },
      ],
    },
    coverage: { tests: { "frontend/e2e/app.spec.js": { status: "collected" } } },
    changed: ["mcp/src/index.js"],
  });
  assert.deepEqual(scoped.discovery.tests.map((item) => item.id), ["frontend/e2e/app.spec.js"]);
  assert.deepEqual(scoped.changed, []);
});

test("Playwright scope keeps a backend API change", () => {
  const scoped = scopePlaywright({
    discovery: {
      tests: [{ id: "frontend/e2e/app.spec.js", suite: "e2e", framework: "playwright" }],
    },
    coverage: { tests: {} },
    changed: ["backend/src/server.js"],
  });
  assert.deepEqual(scoped.changed, ["backend/src/server.js"]);
});

test("a missing coverage map falls back to the full Playwright suite", () => {
  const selection = fallbackSelection(
    { tests: [{ id: "frontend/e2e/app.spec.js", suite: "e2e" }] },
    "No coverage map was available for the base revision.",
    ["frontend/src/pages/LoginPage.jsx"],
  );
  assert.equal(selection.fallback, true);
  assert.equal(selection.selected.length, 1);
  assert.match(selection.fallbackReasons[0], /No coverage map/);
});

test("comparison records a Playwright failure excluded by selection", () => {
  const result = compareResults({
    suite: "playwright",
    selection: {
      fallback: false,
      selected: [{ id: "frontend/e2e/app.spec.js" }],
    },
    selectedRun: { status: "passed", durationMs: 1200, failures: [] },
    fullCi: { status: "failed", durationMs: 48000, failures: ["frontend/e2e/cert-gate-smoke.spec.js"] },
  });
  assert.deepEqual(result.missed, ["frontend/e2e/cert-gate-smoke.spec.js"]);
});

test("comparison records no miss when the selected Playwright run failed the same spec", () => {
  const result = compareResults({
    suite: "playwright",
    selection: {
      fallback: false,
      selected: [{ id: "frontend/e2e/cert-gate-smoke.spec.js" }],
    },
    selectedRun: {
      status: "failed",
      durationMs: 900,
      failures: ["frontend/e2e/cert-gate-smoke.spec.js"],
    },
    fullCi: {
      status: "failed",
      durationMs: 48000,
      failures: ["frontend/e2e/cert-gate-smoke.spec.js"],
    },
  });
  assert.deepEqual(result.missed, []);
});

test("an unidentified Playwright CI failure is named as a Playwright miss", () => {
  const result = compareResults({
    suite: "playwright",
    selection: { fallback: false, selected: [{ id: "frontend/e2e/app.spec.js" }] },
    selectedRun: { status: "passed", durationMs: 1200, failures: [] },
    fullCi: { status: "failed", durationMs: 48000, failures: [] },
  });
  assert.deepEqual(result.missed, ["Playwright suite failed, and the failing files could not be identified"]);
});

test("failed Playwright specs are read from a CI log", () => {
  const log = [
    "  ✓   1 [chromium] › e2e/app.spec.js:12:3 › public routes › login page links to forgot password (335ms)",
    "2026-12-22T07:29:01.3805582Z   ✘  11 [chromium] › e2e/cert-gate-smoke.spec.js:18:3 › cert → signal → gate smoke › API certifies (2.7s)",
    "2026-12-22T07:29:02.1855730Z   1) [chromium] › e2e/advanced-coverage.spec.js:15:3 › session + error states › ProtectedRoute network error state is visible",
  ].join("\n");
  assert.deepEqual(failedPlaywrightFiles(log), [
    "frontend/e2e/advanced-coverage.spec.js",
    "frontend/e2e/cert-gate-smoke.spec.js",
  ]);
});

test("Playwright comparison labels name the Playwright suite", () => {
  const markdown = renderReport({
    repository: "/tmp/verdikt",
    base: "base",
    head: "head",
    suite: "playwright",
    discovery: { suites: { e2e: 6 } },
    changed: ["frontend/src/pages/LoginPage.jsx"],
    ignoredChanged: ["mcp/src/index.js"],
    selection: {
      mode: "selective-execution",
      selected: [],
      excluded: [],
      fallback: false,
      fallbackReasons: [],
      uncertain: [],
      unmapped: [],
      changed: ["frontend/src/pages/LoginPage.jsx"],
    },
    ciComparison: {
      selectedStatus: "passed",
      selectedDurationMs: 1400,
      fullStatus: "passed",
      fullDurationMs: 24000,
      fallback: false,
      missed: [],
    },
  });
  assert.match(markdown, /Selected Playwright specs: passed in 1400 ms/);
  assert.match(markdown, /Full Playwright CI: passed in 24000 ms/);
  assert.match(markdown, /Outside this Playwright experiment/);
});
