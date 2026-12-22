export function renderReport(report) {
  const lines = [];
  lines.push(`# CI Intelligence observation report`);
  lines.push("");
  lines.push(`Repository: ${report.repository}`);
  lines.push(`Base: ${report.base}`);
  lines.push(`Head: ${report.head}`);
  lines.push(
    report.selection.mode === "selective-execution"
      ? `Mode: selective execution. The existing full suite remains mandatory.`
      : `Mode: observation. The existing full suite remains mandatory.`,
  );
  lines.push("");
  lines.push(`## Selection`);
  lines.push("");
  lines.push(`Selected: ${report.selection.selected.length}`);
  lines.push(`Excluded: ${report.selection.excluded.length}`);
  lines.push(`Fallback: ${report.selection.fallback ? "yes" : "no"}`);
  lines.push("");
  if (report.selection.fallbackReasons.length) {
    lines.push(`### Why fallback`);
    lines.push("");
    for (const reason of report.selection.fallbackReasons) lines.push(`- ${reason}`);
    lines.push("");
  }
  lines.push(`### Selected tests`);
  lines.push("");
  for (const test of report.selection.selected) lines.push(`- ${test.id}: ${test.reason}`);
  if (!report.selection.selected.length) lines.push("- None.");
  lines.push("");
  lines.push(`### Excluded tests`);
  lines.push("");
  for (const test of report.selection.excluded) lines.push(`- ${test.id}: ${test.reason}`);
  if (!report.selection.excluded.length) lines.push("- None.");
  lines.push("");
  lines.push(`## Uncertainty`);
  lines.push("");
  for (const item of report.selection.uncertain) lines.push(`- ${item}`);
  for (const file of report.selection.unmapped) lines.push(`- Unmapped change: ${file}`);
  if (!report.selection.uncertain.length && !report.selection.unmapped.length) lines.push("- None recorded.");
  lines.push("");
  lines.push(`## Changed files`);
  lines.push("");
  for (const file of report.changed || report.selection.changed) lines.push(`- ${file}`);
  lines.push("");
  if (report.ignoredChanged?.length) {
    const experiment = report.suite === "playwright" ? "Playwright" : "backend";
    lines.push(`## Outside this ${experiment} experiment`);
    lines.push("");
    for (const file of report.ignoredChanged) lines.push(`- ${file}`);
    lines.push("");
  }
  if (report.comparison) {
    lines.push(`## Full-suite comparison`);
    lines.push("");
    lines.push(`Full suite: ${report.comparison.full.status} in ${report.comparison.full.durationMs} ms`);
    lines.push(`Selected suite: ${report.comparison.selected.status} in ${report.comparison.selected.durationMs} ms`);
    lines.push(`Missed failures: ${report.comparison.missed.length}`);
    for (const miss of report.comparison.missed) lines.push(`- ${miss}`);
    lines.push("");
    lines.push(`Comparison covers mapped node:test, Vitest, and Playwright files.`);
    lines.push(`Time saving is recorded only. It is not a pass or fail on this harness.`);
    lines.push("");
  }
  if (report.ciComparison) {
    const comparison = report.ciComparison;
    lines.push(`## CI comparison`);
    lines.push("");
    const selectedLabel = report.suite === "playwright" ? "Selected Playwright specs" : "Selected backend tests";
    const fullLabel = report.suite === "playwright" ? "Full Playwright CI" : "Full backend CI";
    lines.push(`${selectedLabel}: ${comparison.selectedStatus} in ${formatMs(comparison.selectedDurationMs)}`);
    lines.push(`${fullLabel}: ${comparison.fullStatus} in ${formatMs(comparison.fullDurationMs)}`);
    lines.push(`Fallback: ${comparison.fallback ? "yes" : "no"}`);
    lines.push(`Missed failures: ${comparison.missed.length}`);
    for (const miss of comparison.missed) lines.push(`- ${miss}`);
    lines.push("");
    lines.push(`The existing full suite remains mandatory. This comparison does not change required checks.`);
    lines.push("");
  }
  lines.push(`## Suites discovered`);
  lines.push("");
  for (const [suite, count] of Object.entries(report.discovery.suites)) {
    lines.push(`- ${suite}: ${count} test files`);
  }
  lines.push("");
  return lines.join("\n");
}

function formatMs(value) {
  if (value == null) return "unknown";
  return `${value} ms`;
}
