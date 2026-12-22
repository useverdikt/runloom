#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { coverageIsInsufficient, fallbackSelection, scopeBackend, scopePlaywright, scopeVitest } from "./backend-scope.js";
import { compareResults } from "./compare.js";
import { collectCoverage } from "./coverage.js";
import { dependentsOf, buildDependencyGraph } from "./dependencies.js";
import { discover } from "./discover.js";
import { changedFiles, resolveRef } from "./git.js";
import { backendCiResult, playwrightCiResult, vitestCiResult, waitForCiRun } from "./github-ci.js";
import { renderCiComment, renderConsolidatedComment, renderReport } from "./report.js";
import { runBackendSelected, runFullMapped, runPlaywrightSelected, runSelected, runVitestSelected } from "./run.js";
import { selectTests } from "./select.js";

function arg(name, fallback = null) {
  const index = process.argv.indexOf(name);
  if (index === -1) return fallback;
  return process.argv[index + 1] || fallback;
}

function has(name) {
  return process.argv.includes(name);
}

const command = process.argv[2];

if (command === "observe") observe();
else if (command === "collect") collect();
else if (command === "select") select();
else if (command === "run-selected") runSelectedCommand();
else if (command === "compare-ci") await compareCi();
else if (command === "report-ci") reportCi();
else {
  console.error("Usage: runloom observe|collect|select|run-selected|compare-ci|report-ci");
  process.exit(1);
}

function observe() {
  const repo = requiredRepo();
  const base = resolveRef(repo, arg("--base", "HEAD~1"));
  const head = resolveRef(repo, arg("--head", "HEAD"));
  const outDir = path.resolve(arg("--out", "observation"));
  const coveragePath = path.resolve(arg("--coverage", path.join(outDir, "coverage.json")));
  const discovery = discover(repo);
  fs.mkdirSync(outDir, { recursive: true });

  let coverage;
  if (fs.existsSync(coveragePath) && !has("--refresh-coverage")) {
    coverage = JSON.parse(fs.readFileSync(coveragePath, "utf8"));
  } else {
    coverage = collectCoverage(repo, discovery.tests, coveragePath);
  }

  const report = buildSelectionReport({ repo, base, head, discovery, coverage });
  if (has("--compare")) {
    const selectedTests = discovery.tests.filter((test) => report.selection.selected.some((item) => item.id === test.id));
    const full = runFullMapped(repo, discovery.tests);
    const selected = report.selection.fallback ? full : runSelected(repo, selectedTests);
    const missed = full.failures.filter((id) => !report.selection.selected.some((item) => item.id === id));
    report.comparison = { full, selected, missed };
  }
  writeReport(outDir, report);
}

function collect() {
  const repo = requiredRepo();
  const outFile = path.resolve(arg("--out", "coverage.json"));
  const discovery = scopedDiscovery(repo);
  collectCoverage(repo, discovery.tests, outFile);
  console.log(outFile);
}

function select() {
  const repo = requiredRepo();
  const base = resolveRef(repo, arg("--base", "HEAD~1"));
  const head = resolveRef(repo, arg("--head", "HEAD"));
  const outDir = path.resolve(arg("--out", "selection"));
  const coveragePath = arg("--coverage", "");
  const discovery = discover(repo);
  const changed = changedFiles(repo, base, head);
  fs.mkdirSync(outDir, { recursive: true });

  let coverage = null;
  if (coveragePath && fs.existsSync(coveragePath)) {
    coverage = JSON.parse(fs.readFileSync(path.resolve(coveragePath), "utf8"));
  }

  const suite = selectedSuite();
  const scoped = suite === "playwright"
    ? scopePlaywright({ discovery, coverage, changed })
    : suite === "vitest"
      ? scopeVitest({ discovery, coverage, changed })
      : scopeBackend({ discovery, coverage, changed });
  let selection;
  if (!coverage) {
    selection = fallbackSelection(
      scoped.discovery,
      "No coverage map was available for the base revision.",
      scoped.changed,
    );
  } else if (coverageIsInsufficient(scoped.discovery, scoped.coverage)) {
    selection = fallbackSelection(
      scoped.discovery,
      "Coverage was insufficient for the base revision.",
      scoped.changed,
    );
  } else {
    selection = selectTests({
      repo,
      base,
      head,
      discovery: scoped.discovery,
      coverage: scoped.coverage,
      dependents: dependentsOf(buildDependencyGraph(repo), scoped.changed.filter((file) => !file.endsWith(".md"))),
      changed: scoped.changed,
    });
    selection.mode = "selective-execution";
  }

  const report = {
    repository: repo,
    base,
    head,
    discovery: scoped.discovery,
    selection,
    suite,
    changed,
    ignoredChanged: changed.filter((file) => !scoped.changed.includes(file)),
  };
  writeReport(outDir, report);
}

function runSelectedCommand() {
  const repo = requiredRepo();
  const selectionPath = path.resolve(arg("--selection", ""));
  const outFile = path.resolve(arg("--out", "selected-result.json"));
  if (!selectionPath || !fs.existsSync(selectionPath)) {
    console.error("Missing --selection report.json");
    process.exit(1);
  }
  const report = JSON.parse(fs.readFileSync(selectionPath, "utf8"));
  const discovery = discover(repo);
  const selectedTests = discovery.tests.filter((test) => report.selection.selected.some((item) => item.id === test.id));
  const suite = report.suite || "backend";
  const result = suite === "playwright"
    ? runPlaywrightSelected(repo, selectedTests)
    : suite === "vitest"
      ? runVitestSelected(repo, selectedTests)
      : runBackendSelected(repo, selectedTests);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(result, null, 2));
  console.log(outFile);
  if (result.status !== "passed") process.exit(1);
}

async function compareCi() {
  const selectionPath = path.resolve(arg("--selection", ""));
  const selectedPath = path.resolve(arg("--selected", ""));
  const outDir = path.resolve(arg("--out", "comparison"));
  const owner = arg("--owner", process.env.GITHUB_REPOSITORY_OWNER || "");
  const repoName = arg("--repo-name", (process.env.GITHUB_REPOSITORY || "").split("/")[1] || "");
  const headSha = arg("--head-sha", process.env.GITHUB_SHA || "");
  const token = process.env.GITHUB_TOKEN || "";
  if (!selectionPath || !selectedPath || !owner || !repoName || !headSha || !token) {
    console.error("compare-ci needs --selection, --selected, repository, head SHA, and GITHUB_TOKEN");
    process.exit(1);
  }

  const report = JSON.parse(fs.readFileSync(selectionPath, "utf8"));
  const selectedRun = JSON.parse(fs.readFileSync(selectedPath, "utf8"));
  const suite = report.suite || "backend";
  const run = await waitForCiRun({ owner, repo: repoName, headSha, token });
  const fullCi = run
    ? suite === "playwright"
      ? await playwrightCiResult({ owner, repo: repoName, runId: run.id, token })
      : suite === "vitest"
        ? await vitestCiResult({ owner, repo: repoName, runId: run.id, token })
        : await backendCiResult({ owner, repo: repoName, runId: run.id, token })
    : { status: "unknown", durationMs: null, failures: [], runId: null, jobs: [] };
  report.selectedRun = selectedRun;
  report.fullCi = fullCi;
  report.ciComparison = compareResults({ selection: report.selection, selectedRun, fullCi, suite });
  writeReport(outDir, report);
  fs.writeFileSync(path.join(outDir, "report.md"), renderCiComment(report));
  if (report.ciComparison.missed.length) process.exitCode = 0;
}

function reportCi() {
  const outFile = path.resolve(arg("--out", "report.md"));
  const jobsPath = arg("--jobs", "");
  const jobs = jobsPath && fs.existsSync(jobsPath) ? JSON.parse(fs.readFileSync(jobsPath, "utf8")) : {};
  const suites = {};
  for (const suite of ["backend", "vitest", "playwright"]) {
    const reportPath = arg(`--${suite}`, "");
    suites[suite] = {
      selectResult: jobs[suite]?.select || "missing",
      compareResult: jobs[suite]?.compare || "missing",
      report: reportPath && fs.existsSync(reportPath) ? JSON.parse(fs.readFileSync(reportPath, "utf8")) : null,
    };
  }
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, renderConsolidatedComment(suites));
  console.log(outFile);
}

function buildSelectionReport({ repo, base, head, discovery, coverage }) {
  const changed = changedFiles(repo, base, head);
  const graph = buildDependencyGraph(repo);
  const dependents = dependentsOf(graph, changed.filter((file) => !file.endsWith(".md")));
  const selection = selectTests({ repo, base, head, discovery, coverage, dependents, changed });
  return { repository: repo, base, head, discovery, selection };
}

function scopedDiscovery(repo) {
  const discovery = discover(repo);
  const suite = arg("--suite", "");
  if (suite === "backend") return scopeBackend({ discovery, coverage: { tests: {} }, changed: [] }).discovery;
  if (suite === "playwright") return scopePlaywright({ discovery, coverage: { tests: {} }, changed: [] }).discovery;
  if (suite === "vitest") return scopeVitest({ discovery, coverage: { tests: {} }, changed: [] }).discovery;
  if (suite) {
    console.error("Unsupported --suite. Use backend, playwright, or vitest.");
    process.exit(1);
  }
  return discovery;
}

function selectedSuite() {
  const suite = arg("--suite", "backend");
  if (suite !== "backend" && suite !== "playwright" && suite !== "vitest") {
    console.error("Unsupported --suite. Use backend, playwright, or vitest.");
    process.exit(1);
  }
  return suite;
}

function writeReport(outDir, report) {
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(outDir, "report.md"), renderReport(report));
  console.log(path.join(outDir, "report.md"));
}

function requiredRepo() {
  const repo = path.resolve(arg("--repo", ""));
  if (!repo) {
    console.error("Missing --repo");
    process.exit(1);
  }
  return repo;
}
