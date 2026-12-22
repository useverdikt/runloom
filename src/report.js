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
    const experiment = report.suite === "playwright" ? "Playwright" : report.suite === "vitest" ? "Vitest" : "backend";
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
    const selectedLabel = report.suite === "playwright"
      ? "Selected Playwright specs"
      : report.suite === "vitest"
        ? "Selected Vitest tests"
        : "Selected backend tests";
    const fullLabel = report.suite === "playwright"
      ? "Full Playwright CI"
      : report.suite === "vitest"
        ? "Full Vitest CI"
        : "Full backend CI";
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

export const COMMENT_MARKER = "<!-- runloom-ci-report -->";

const CONSOLIDATED_SUITES = ["backend", "vitest", "playwright"];

export function renderCiComment(report) {
  const suite = report.suite === "playwright" || report.suite === "vitest" ? report.suite : "backend";
  const copy = suiteCopy(suite);
  const comparison = report.ciComparison || {};
  const selection = report.selection || {};
  const selectedCount = report.selectedRun?.files?.length ?? selection.selected?.length ?? 0;
  const fullCount = report.discovery?.tests?.length ?? selectedCount;
  const fallback = Boolean(comparison.fallback ?? selection.fallback);
  const missed = comparison.missed || [];
  const lines = [];

  lines.push(`## Runloom · ${copy.title} comparison`);
  lines.push("");
  lines.push(`**${commentStatus(comparison, missed)}**`);
  lines.push("");
  lines.push("| | Runloom | Full CI |");
  lines.push("| --- | --- | --- |");
  lines.push(`| Tests executed | ${countLabel(selectedCount, copy.unit)} | ${countLabel(fullCount, copy.unit)} |`);
  lines.push(`| Execution time | ${formatDuration(comparison.selectedDurationMs)} | ${formatDuration(comparison.fullDurationMs)} |`);
  lines.push(`| Result | ${statusLabel(comparison.selectedStatus)} | ${statusLabel(comparison.fullStatus)} |`);
  lines.push("");

  if (fallback) {
    lines.push("**Selection:** Full-suite fallback");
    for (const reason of selection.fallbackReasons || []) lines.push(`**Reason:** ${reason}`);
    if (!(selection.fallbackReasons || []).length) {
      lines.push("**Reason:** Selection fell back to the full suite.");
    }
  } else {
    lines.push(`**Selection:** ${selectedCount} of ${fullCount} ${copy.unit}`);
  }
  lines.push("");
  lines.push(`**Missed failures:** ${missed.length}`);
  for (const miss of missed) lines.push(`- ${miss}`);
  lines.push("");
  lines.push("The existing full suite remains mandatory. No required checks or merge rules were changed.");
  lines.push("");
  lines.push("### What this tells us");
  lines.push("");
  for (const paragraph of interpretation({ suite, copy, fallback, selectedCount, fullCount, missed, comparison })) {
    lines.push(paragraph);
    lines.push("");
  }

  lines.push("<details>");
  lines.push("<summary>Technical details</summary>");
  lines.push("");
  lines.push(`- Base: ${shortSha(report.base)}`);
  lines.push(`- Head: ${shortSha(report.head)}`);
  lines.push(`- Selected: ${selection.selected?.length ?? selectedCount}`);
  lines.push(`- Excluded: ${selection.excluded?.length ?? 0}`);
  lines.push(`- Fallback: ${fallback ? "Yes" : "No"}`);
  lines.push(`- Discovered: ${fullCount} ${copy.discovered}`);
  lines.push("");
  lines.push("Selected tests:");
  lines.push("");
  for (const test of selection.selected || []) lines.push(`- ${test.id}: ${test.reason}`);
  if (!(selection.selected || []).length) lines.push("- None.");
  lines.push("");
  lines.push("Excluded tests:");
  lines.push("");
  for (const test of selection.excluded || []) lines.push(`- ${test.id}: ${test.reason}`);
  if (!(selection.excluded || []).length) lines.push("- None.");
  lines.push("");
  lines.push("</details>");
  lines.push("");
  return lines.join("\n");
}

export function renderConsolidatedComment(suites) {
  const lines = [COMMENT_MARKER, "", "## Runloom comparison", ""];
  const sections = CONSOLIDATED_SUITES.map((suite) => suiteSection(suite, suites?.[suite]));
  lines.push(`**${consolidatedStatus(sections)}**`);
  lines.push("");
  lines.push("The existing full suites remain mandatory. No required checks or merge rules were changed.");
  lines.push("");

  for (const section of sections) {
    lines.push(`### ${section.title}`);
    lines.push("");
    lines.push(`**Result:** ${section.state}`);
    if (section.reason) lines.push(`**Reason:** ${section.reason}`);
    lines.push("");
    if (!section.report) continue;

    const report = section.report;
    const copy = suiteCopy(section.suite);
    const comparison = report.ciComparison || {};
    const selection = report.selection || {};
    const selectedCount = report.selectedRun?.files?.length ?? selection.selected?.length ?? 0;
    const fullCount = report.discovery?.tests?.length ?? selectedCount;
    const fallback = Boolean(comparison.fallback ?? selection.fallback);
    const missed = comparison.missed || [];

    lines.push("| | Runloom | Full CI |");
    lines.push("| --- | --- | --- |");
    lines.push(`| Tests executed | ${countLabel(selectedCount, copy.unit)} | ${countLabel(fullCount, copy.unit)} |`);
    lines.push(`| Execution time | ${formatDuration(comparison.selectedDurationMs)} | ${formatDuration(comparison.fullDurationMs)} |`);
    lines.push(`| Suite result | ${statusLabel(comparison.selectedStatus)} | ${statusLabel(comparison.fullStatus)} |`);
    lines.push("");
    if (fallback) {
      lines.push("**Selection:** Full-suite fallback");
      for (const reason of selection.fallbackReasons || []) lines.push(`**Reason:** ${reason}`);
      if (!(selection.fallbackReasons || []).length) {
        lines.push("**Reason:** Selection fell back to the full suite.");
      }
    } else {
      lines.push(`**Selection:** ${selectedCount} of ${fullCount} ${copy.unit}`);
    }
    lines.push("");
    lines.push(`**Missed failures:** ${missed.length}`);
    for (const miss of missed) lines.push(`- ${miss}`);
    lines.push("");
    for (const paragraph of interpretation({ suite: section.suite, copy, fallback, selectedCount, fullCount, missed, comparison })) {
      lines.push(paragraph);
      lines.push("");
    }
    lines.push("<details>");
    lines.push(`<summary>${copy.title} technical details</summary>`);
    lines.push("");
    lines.push(`- Base: ${shortSha(report.base)}`);
    lines.push(`- Head: ${shortSha(report.head)}`);
    lines.push(`- Selected: ${selection.selected?.length ?? selectedCount}`);
    lines.push(`- Excluded: ${selection.excluded?.length ?? 0}`);
    lines.push(`- Fallback: ${fallback ? "Yes" : "No"}`);
    lines.push(`- Discovered: ${fullCount} ${copy.discovered}`);
    lines.push("");
    lines.push("Selected tests:");
    lines.push("");
    for (const test of selection.selected || []) lines.push(`- ${test.id}: ${test.reason}`);
    if (!(selection.selected || []).length) lines.push("- None.");
    lines.push("");
    lines.push("Excluded tests:");
    lines.push("");
    for (const test of selection.excluded || []) lines.push(`- ${test.id}: ${test.reason}`);
    if (!(selection.excluded || []).length) lines.push("- None.");
    lines.push("");
    lines.push("</details>");
    lines.push("");
  }

  return lines.join("\n");
}

function suiteSection(suite, input = {}) {
  const copy = suiteCopy(suite);
  const selectResult = input.selectResult || "missing";
  const compareResult = input.compareResult || "missing";
  const report = input.report || null;

  if (selectResult === "cancelled" || compareResult === "cancelled") {
    return { suite, title: copy.title, state: "Unavailable", reason: `${copy.title} was cancelled.`, report: null };
  }
  if (!report?.ciComparison) {
    if (selectResult === "failure" || compareResult === "failure") {
      return {
        suite,
        title: copy.title,
        state: "Failed",
        reason: `${copy.title} failed before a comparison was available.`,
        report: null,
      };
    }
    return {
      suite,
      title: copy.title,
      state: "Unavailable",
      reason: `${copy.title} comparison was unavailable.`,
      report: null,
    };
  }

  const comparison = report.ciComparison;
  const selection = report.selection || {};
  const selectedCount = report.selectedRun?.files?.length ?? selection.selected?.length ?? 0;
  const missed = comparison.missed || [];
  const fallback = Boolean(comparison.fallback ?? selection.fallback);

  if (missed.length) {
    return { suite, title: copy.title, state: "Missed failures", reason: null, report };
  }
  if (comparison.selectedStatus === "failed" || comparison.fullStatus === "failed" || selectResult === "failure") {
    return { suite, title: copy.title, state: "Failed", reason: null, report };
  }
  if (comparison.selectedStatus === "unknown" || comparison.fullStatus === "unknown" || compareResult !== "success") {
    return {
      suite,
      title: copy.title,
      state: "Unavailable",
      reason: `${copy.title} comparison was incomplete.`,
      report,
    };
  }
  if (fallback) return { suite, title: copy.title, state: "Full-suite fallback", reason: null, report };
  if (selectedCount === 0) return { suite, title: copy.title, state: "Zero selection", reason: null, report };
  return { suite, title: copy.title, state: "Selective execution", reason: null, report };
}

function consolidatedStatus(sections) {
  if (sections.some((section) => section.state === "Missed failures")) return "Missed failures";
  if (sections.some((section) => section.state === "Failed")) return "Failed";
  if (sections.some((section) => section.state === "Unavailable")) return "Unavailable results";
  if (sections.some((section) => section.state === "Full-suite fallback")) return "Full-suite fallback";
  return "Observation complete";
}

function suiteCopy(suite) {
  if (suite === "playwright") {
    return { title: "Playwright", unit: "specs", discovered: "Playwright spec files" };
  }
  if (suite === "vitest") {
    return { title: "Vitest", unit: "test files", discovered: "Vitest test files" };
  }
  return { title: "Backend", unit: "test files", discovered: "backend test files" };
}

function commentStatus(comparison, missed) {
  if (missed.length) return "Missed failures";
  if (comparison.fullStatus === "unknown" || comparison.selectedStatus === "unknown") return "Comparison incomplete";
  return "Observation complete";
}

function interpretation({ copy, fallback, selectedCount, fullCount, missed, comparison }) {
  const paragraphs = [];
  if (comparison.selectedStatus === "failed" || comparison.fullStatus === "failed") {
    paragraphs.push(`Runloom executed the ${copy.title} selection and compared it with full CI. At least one of those runs failed.`);
  } else if (comparison.fullStatus === "unknown") {
    paragraphs.push(`Runloom executed the ${copy.title} selection. The matching full CI result was not available.`);
  } else {
    paragraphs.push(`Runloom executed the ${copy.title} selection and compared its result with full CI.`);
  }

  if (missed.length) {
    paragraphs.push("Full CI recorded a failure that the selected run did not catch.");
  } else if (fallback) {
    paragraphs.push(
      `This was a fallback run, not selective test reduction. A faster time does not yet prove that Runloom can safely select fewer ${copy.unit}.`,
    );
  } else if (selectedCount === 0) {
    paragraphs.push(`No ${copy.unit} were selected for this change. Full CI still ran the complete suite.`);
  } else if (selectedCount < fullCount) {
    paragraphs.push(
      `Runloom selected ${selectedCount} of ${fullCount} ${copy.unit}. The comparison found no missed failures.`,
    );
  } else {
    paragraphs.push(`Runloom selected the full ${copy.title} suite for this change. The comparison found no missed failures.`);
  }
  return paragraphs;
}

function countLabel(count, unit) {
  if (count === 1) return `1 ${unit.endsWith("s") ? unit.slice(0, -1) : unit}`;
  return `${count} ${unit}`;
}

function statusLabel(status) {
  if (status === "passed") return "Passed";
  if (status === "failed") return "Failed";
  return "Unknown";
}

function shortSha(value) {
  const text = String(value || "");
  return text.length > 7 ? text.slice(0, 7) : text || "unknown";
}

export function formatDuration(value) {
  if (value == null || !Number.isFinite(value)) return "unknown";
  if (value < 1000) return `${Math.round(value)}ms`;
  const seconds = value / 1000;
  if (seconds < 60) {
    const rounded = Math.round(seconds * 10) / 10;
    return `${rounded}s`;
  }
  const totalSeconds = Math.round(value / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const remainder = totalSeconds % 60;
  return `${minutes}m ${remainder}s`;
}
