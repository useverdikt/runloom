import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { COMMENT_MARKER, renderConsolidatedComment } from "../src/report.js";

function suiteReport({ suite, selected, full, fallback = false, selectedStatus = "passed", fullStatus = "passed", missed = [] }) {
  const unitIds = {
    backend: ["backend/test/score.test.js", "backend/test/other.test.js"],
    vitest: ["frontend/src/lib/releaseDetailRefresh.test.js", "frontend/src/lib/apiClient.test.js"],
    playwright: ["frontend/e2e/app.spec.js", "frontend/e2e/regression.spec.js"],
  }[suite];
  return {
    suite,
    base: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    head: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    discovery: { tests: unitIds.map((id) => ({ id })) },
    selection: {
      fallback,
      fallbackReasons: fallback ? ["No coverage map was available for the base revision."] : [],
      selected: unitIds.slice(0, selected).map((id) => ({ id, reason: "Selected by the coverage map." })),
      excluded: unitIds.slice(selected).map((id) => ({ id, reason: "Did not execute the changed lines." })),
    },
    selectedRun: { files: unitIds.slice(0, selected), status: selectedStatus, failures: selectedStatus === "failed" ? [unitIds[0]] : [] },
    ciComparison: {
      selectedStatus,
      selectedDurationMs: 1200,
      fullStatus,
      fullDurationMs: 33000,
      fallback,
      missed,
    },
  };
}

function available(report) {
  return { selectResult: "success", compareResult: "success", report };
}

test("consolidated report marks successful selective execution for every suite", () => {
  const markdown = renderConsolidatedComment({
    backend: available(suiteReport({ suite: "backend", selected: 1, full: 2 })),
    vitest: available(suiteReport({ suite: "vitest", selected: 1, full: 2 })),
    playwright: available(suiteReport({ suite: "playwright", selected: 1, full: 2 })),
  });
  assert.match(markdown, new RegExp(COMMENT_MARKER));
  assert.match(markdown, /### Backend[\s\S]*\*\*Result:\*\* Selective execution/);
  assert.match(markdown, /### Vitest[\s\S]*\*\*Result:\*\* Selective execution/);
  assert.match(markdown, /### Playwright[\s\S]*\*\*Result:\*\* Selective execution/);
  assert.match(markdown, /\*\*Selection:\*\* 1 of 2 test files/);
  assert.match(markdown, /\*\*Selection:\*\* 1 of 2 specs/);
  assert.doesNotMatch(markdown, /Full-suite fallback/);
});

test("consolidated report labels a full-suite fallback separately from selection", () => {
  const markdown = renderConsolidatedComment({
    backend: available(suiteReport({ suite: "backend", selected: 2, full: 2, fallback: true })),
    vitest: available(suiteReport({ suite: "vitest", selected: 1, full: 2 })),
    playwright: available(suiteReport({ suite: "playwright", selected: 1, full: 2 })),
  });
  assert.match(markdown, /### Backend[\s\S]*\*\*Result:\*\* Full-suite fallback/);
  assert.match(markdown, /No coverage map was available for the base revision/);
  assert.match(markdown, /not selective test reduction/);
  assert.match(markdown, /### Vitest[\s\S]*\*\*Result:\*\* Selective execution/);
});

test("consolidated report labels zero selected tests separately from fallback", () => {
  const markdown = renderConsolidatedComment({
    backend: available(suiteReport({ suite: "backend", selected: 1, full: 2 })),
    vitest: available(suiteReport({ suite: "vitest", selected: 0, full: 2 })),
    playwright: available(suiteReport({ suite: "playwright", selected: 1, full: 2 })),
  });
  assert.match(markdown, /### Vitest[\s\S]*\*\*Result:\*\* Zero selection/);
  assert.match(markdown, /\*\*Selection:\*\* 0 of 2 test files/);
  assert.match(markdown, /No test files were selected for this change/);
  assert.doesNotMatch(markdown.split("### Vitest")[1].split("### Playwright")[0], /Full-suite fallback/);
});

test("consolidated report labels a suite test failure as failed", () => {
  const markdown = renderConsolidatedComment({
    backend: available(suiteReport({ suite: "backend", selected: 1, full: 2 })),
    vitest: {
      selectResult: "failure",
      compareResult: "success",
      report: suiteReport({ suite: "vitest", selected: 1, full: 2, selectedStatus: "failed", fullStatus: "failed" }),
    },
    playwright: available(suiteReport({ suite: "playwright", selected: 1, full: 2 })),
  });
  assert.match(markdown, /\*\*Failed\*\*/);
  assert.match(markdown, /### Vitest[\s\S]*\*\*Result:\*\* Failed/);
  assert.match(markdown, /### Backend[\s\S]*\*\*Result:\*\* Selective execution/);
  assert.doesNotMatch(markdown.split("### Vitest")[1].split("### Playwright")[0], /Selective execution/);
});

test("consolidated report names missing, failed, and cancelled suites", () => {
  const markdown = renderConsolidatedComment({
    backend: { selectResult: "failure", compareResult: "failure", report: null },
    vitest: { selectResult: "cancelled", compareResult: "cancelled", report: null },
    playwright: { selectResult: "success", compareResult: "success", report: null },
  });
  assert.match(markdown, /\*\*Failed\*\*/);
  assert.match(markdown, /### Backend[\s\S]*\*\*Result:\*\* Failed/);
  assert.match(markdown, /Backend failed before a comparison was available/);
  assert.match(markdown, /### Vitest[\s\S]*\*\*Result:\*\* Unavailable/);
  assert.match(markdown, /Vitest was cancelled/);
  assert.match(markdown, /### Playwright[\s\S]*\*\*Result:\*\* Unavailable/);
  assert.match(markdown, /Playwright comparison was unavailable/);
  assert.doesNotMatch(markdown, /Selective execution/);
  assert.doesNotMatch(markdown, /\*\*Result:\*\* Passed/);
});

test("report-ci writes one marked comment and accounts for a missing suite file", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "runloom-report-"));
  const backend = path.join(dir, "backend.json");
  const vitest = path.join(dir, "vitest.json");
  const jobs = path.join(dir, "jobs.json");
  const out = path.join(dir, "report.md");
  fs.writeFileSync(backend, JSON.stringify(suiteReport({ suite: "backend", selected: 1, full: 2 })));
  fs.writeFileSync(vitest, JSON.stringify(suiteReport({ suite: "vitest", selected: 0, full: 2 })));
  fs.writeFileSync(
    jobs,
    JSON.stringify({
      backend: { select: "success", compare: "success" },
      vitest: { select: "success", compare: "success" },
      playwright: { select: "failure", compare: "failure" },
    }),
  );

  execFileSync(process.execPath, [
    "src/cli.js",
    "report-ci",
    "--backend",
    backend,
    "--vitest",
    vitest,
    "--playwright",
    path.join(dir, "missing-playwright.json"),
    "--jobs",
    jobs,
    "--out",
    out,
  ], { cwd: path.resolve(".") });

  const markdown = fs.readFileSync(out, "utf8");
  assert.match(markdown, new RegExp(COMMENT_MARKER));
  assert.match(markdown, /### Backend[\s\S]*\*\*Result:\*\* Selective execution/);
  assert.match(markdown, /### Vitest[\s\S]*\*\*Result:\*\* Zero selection/);
  assert.match(markdown, /### Playwright[\s\S]*\*\*Result:\*\* Failed/);
  assert.match(markdown, /Playwright failed before a comparison was available/);
});
