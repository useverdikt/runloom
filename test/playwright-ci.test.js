import test from "node:test";
import assert from "node:assert/strict";
import { scopePlaywright, fallbackSelection } from "../src/backend-scope.js";
import { compareResults, failedPlaywrightFiles } from "../src/compare.js";
import { formatDuration, renderCiComment, renderReport } from "../src/report.js";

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

test("Playwright comparison comment stays short and names a fallback", () => {
  const markdown = renderCiComment({
    repository: "/home/runner/work/Verdikt/Verdikt",
    base: "f6c7fbe09655cd2cb22702c2ef025bc055d1b86e",
    head: "d1e017d56ad106b39cc5e06817aa3a857b82c462",
    suite: "playwright",
    discovery: {
      tests: [
        { id: "frontend/e2e/app.spec.js" },
        { id: "frontend/e2e/regression.spec.js" },
      ],
      suites: { e2e: 2 },
    },
    selection: {
      fallback: true,
      fallbackReasons: ["No coverage map was available for the base revision."],
      selected: [
        { id: "frontend/e2e/app.spec.js", reason: "Included because selection fell back to the full suite." },
        { id: "frontend/e2e/regression.spec.js", reason: "Included because selection fell back to the full suite." },
      ],
      excluded: [],
    },
    selectedRun: { files: ["frontend/e2e/app.spec.js", "frontend/e2e/regression.spec.js"] },
    ciComparison: {
      selectedStatus: "passed",
      selectedDurationMs: 18288,
      fullStatus: "passed",
      fullDurationMs: 395000,
      fallback: true,
      missed: [],
    },
  });
  const visible = markdown.split("<details>")[0];
  assert.match(markdown, /## Runloom · Playwright comparison/);
  assert.match(visible, /\| Tests executed \| 2 specs \| 2 specs \|/);
  assert.match(visible, /\| Execution time \| 18\.3s \| 6m 35s \|/);
  assert.match(visible, /\*\*Selection:\*\* Full-suite fallback/);
  assert.match(visible, /No coverage map was available for the base revision/);
  assert.match(visible, /\*\*Missed failures:\*\* 0/);
  assert.match(visible, /not selective test reduction/);
  assert.doesNotMatch(visible, /frontend\/e2e\/app\.spec\.js/);
  assert.doesNotMatch(markdown, /\/home\/runner\/work\/Verdikt\/Verdikt/);
  assert.match(markdown, /<summary>Technical details<\/summary>/);
  assert.match(markdown, /frontend\/e2e\/app\.spec\.js/);
  assert.match(markdown, /- Base: f6c7fbe/);
});

test("backend comparison comment hides excluded tests until technical details", () => {
  const markdown = renderCiComment({
    base: "befeed5ba9e26aedec762b2e5a4da7b6e20d67bb",
    head: "afb37cdcb136faa60723a2fbae84f04f652b1759",
    suite: "backend",
    discovery: { tests: [{ id: "backend/test/score.test.js" }, { id: "backend/test/other.test.js" }] },
    selection: {
      fallback: false,
      fallbackReasons: [],
      selected: [],
      excluded: [
        { id: "backend/test/score.test.js", reason: "Did not execute the changed lines." },
        { id: "backend/test/other.test.js", reason: "Did not execute the changed lines." },
      ],
    },
    selectedRun: { files: [] },
    ciComparison: {
      selectedStatus: "passed",
      selectedDurationMs: 0,
      fullStatus: "passed",
      fullDurationMs: 74000,
      fallback: false,
      missed: [],
    },
  });
  const visible = markdown.split("<details>")[0];
  assert.match(markdown, /## Runloom · Backend comparison/);
  assert.match(visible, /\*\*Selection:\*\* 0 of 2 test files/);
  assert.match(visible, /\| Execution time \| 0ms \| 1m 14s \|/);
  assert.doesNotMatch(visible, /backend\/test\/score\.test\.js/);
  assert.match(markdown, /backend\/test\/score\.test\.js/);
});

test("comparison comment lists a missed failure in the main result", () => {
  const markdown = renderCiComment({
    suite: "playwright",
    discovery: { tests: [{ id: "frontend/e2e/app.spec.js" }] },
    selection: { fallback: false, fallbackReasons: [], selected: [], excluded: [] },
    ciComparison: {
      selectedStatus: "passed",
      selectedDurationMs: 1200,
      fullStatus: "failed",
      fullDurationMs: 24000,
      fallback: false,
      missed: ["frontend/e2e/cert-gate-smoke.spec.js"],
    },
  });
  const visible = markdown.split("<details>")[0];
  assert.match(visible, /\*\*Missed failures:\*\* 1/);
  assert.match(visible, /frontend\/e2e\/cert-gate-smoke\.spec\.js/);
  assert.match(visible, /\*\*Missed failures\*\*/);
});

test("durations are shown in seconds and minutes", () => {
  assert.equal(formatDuration(18288), "18.3s");
  assert.equal(formatDuration(395000), "6m 35s");
  assert.equal(formatDuration(0), "0ms");
});

test("the local observation report still records the repository path", () => {
  const markdown = renderReport({
    repository: "/tmp/verdikt",
    base: "base",
    head: "head",
    suite: "playwright",
    discovery: { suites: { e2e: 6 } },
    changed: ["frontend/src/pages/LoginPage.jsx"],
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
  });
  assert.match(markdown, /Repository: \/tmp\/verdikt/);
});
