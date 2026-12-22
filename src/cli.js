#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { collectCoverage } from "./coverage.js";
import { dependentsOf, buildDependencyGraph } from "./dependencies.js";
import { discover } from "./discover.js";
import { changedFiles, resolveRef } from "./git.js";
import { renderReport } from "./report.js";
import { runFullMapped, runSelected } from "./run.js";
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
if (command !== "observe") {
  console.error("Usage: runloom observe --repo PATH --base REF --head REF --out DIR [--coverage FILE] [--compare]");
  process.exit(1);
}

const repo = path.resolve(arg("--repo", ""));
const baseRef = arg("--base", "HEAD~1");
const headRef = arg("--head", "HEAD");
const outDir = path.resolve(arg("--out", "observation"));
const coveragePath = path.resolve(arg("--coverage", path.join(outDir, "coverage.json")));

if (!repo) {
  console.error("Missing --repo");
  process.exit(1);
}

const base = resolveRef(repo, baseRef);
const head = resolveRef(repo, headRef);
const discovery = discover(repo);
fs.mkdirSync(outDir, { recursive: true });

let coverage;
if (fs.existsSync(coveragePath) && !has("--refresh-coverage")) {
  coverage = JSON.parse(fs.readFileSync(coveragePath, "utf8"));
} else {
  coverage = collectCoverage(repo, discovery.tests, coveragePath);
}

const changed = changedFiles(repo, base, head);
const graph = buildDependencyGraph(repo);
const dependents = dependentsOf(graph, changed.filter((file) => !file.endsWith(".md")));
const selection = selectTests({
  repo,
  base,
  head,
  discovery,
  coverage,
  dependents,
  changed,
});

const report = {
  repository: repo,
  base,
  head,
  discovery,
  selection,
};

if (has("--compare")) {
  const selectedTests = discovery.tests.filter((test) => selection.selected.some((item) => item.id === test.id));
  const full = runFullMapped(repo, discovery.tests);
  const selected = selection.fallback ? full : runSelected(repo, selectedTests);
  const missed = full.failures.filter((id) => !selection.selected.some((item) => item.id === id));
  report.comparison = { full, selected, missed };
}

fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(outDir, "report.md"), renderReport(report));
console.log(path.join(outDir, "report.md"));
