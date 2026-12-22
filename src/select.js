import { changedBaseLines } from "./git.js";
import { isDocumentation, isProductionSource } from "./discover.js";

export function selectTests({ repo, base, head, discovery, coverage, dependents }) {
  const changed = arguments[0].changed || [];
  const decisions = [];
  const unmapped = [];
  const uncertain = [];
  let fallback = false;
  const fallbackReasons = [];

  const docsOnly = changed.length > 0 && changed.every(isDocumentation);
  if (docsOnly) {
    return {
      mode: "observation",
      fallback: false,
      docsOnly: true,
      selected: [],
      excluded: discovery.tests.map((test) => ({
        id: test.id,
        reason: "The change is documentation only.",
      })),
      unmapped: [],
      uncertain: [],
      fallbackReasons: [],
      changed,
    };
  }

  const impact = [];
  for (const file of changed) {
    if (isDocumentation(file)) continue;
    if (discovery.tests.some((test) => test.id === file)) {
      impact.push({ file, kind: "test", lines: [] });
      continue;
    }
    if (!isProductionSource(file)) {
      fallback = true;
      fallbackReasons.push(`${file} is outside the mapped source and test set.`);
      unmapped.push(file);
      continue;
    }
    const diff = changedBaseLines(repo, base, head, file);
    if (diff.status === "added") {
      fallback = true;
      fallbackReasons.push(`${file} is new, so no base coverage exists for it.`);
      unmapped.push(file);
      continue;
    }
    const covering = testsCovering(coverage, file, diff.lines);
    if (covering.executed.length === 0 && covering.loaded.length === 0) {
      fallback = true;
      fallbackReasons.push(`${file} has no collected coverage.`);
      unmapped.push(file);
      continue;
    }
    impact.push({
      file,
      kind: covering.lineChange ? "executed-lines" : "load-time",
      lines: diff.lines,
      executed: covering.executed,
      loaded: covering.loaded,
    });
  }

  const selectedIds = new Set();
  if (fallback) {
    for (const test of discovery.tests) selectedIds.add(test.id);
  } else {
    for (const item of impact) {
      if (item.kind === "test") selectedIds.add(item.file);
      for (const id of item.executed || []) selectedIds.add(id);
      if (item.kind === "load-time") {
        for (const id of item.loaded || []) selectedIds.add(id);
      }
    }
  }

  const selected = [];
  const excluded = [];
  for (const test of discovery.tests) {
    const coverageRecord = coverage.tests?.[test.id];
    if (coverageRecord?.status === "failed" && !fallback) {
      selectedIds.add(test.id);
    }
    if (selectedIds.has(test.id)) {
      selected.push({
        id: test.id,
        suite: test.suite,
        reason: fallback
          ? "Included because selection fell back to the full suite."
          : coverageRecord?.status === "failed"
            ? "Included because coverage collection failed for this test."
            : reasonFor(test.id, impact),
      });
    } else {
      excluded.push({
        id: test.id,
        suite: test.suite,
        reason: "Did not execute the changed lines, and the change was not load-time only.",
      });
    }
  }

  if (discovery.tests.some((test) => test.suite === "e2e")) {
    uncertain.push("Playwright tests are not coverage-mapped in milestone one, so none of them are excluded.");
    for (const test of discovery.tests.filter((item) => item.suite === "e2e")) {
      if (selectedIds.has(test.id)) continue;
      selectedIds.add(test.id);
      selected.push({
        id: test.id,
        suite: test.suite,
        reason: "Included because end-to-end coverage is unavailable.",
      });
      const excludedIndex = excluded.findIndex((item) => item.id === test.id);
      if (excludedIndex >= 0) excluded.splice(excludedIndex, 1);
    }
  }

  return {
    mode: "observation",
    fallback,
    docsOnly: false,
    selected,
    excluded,
    unmapped,
    uncertain,
    fallbackReasons,
    changed,
    dependents,
    impact,
  };
}

function testsCovering(coverage, file, lines) {
  const executed = [];
  const loaded = [];
  let lineChange = false;
  for (const [id, record] of Object.entries(coverage.tests || {})) {
    if (record.status !== "collected") continue;
    if ((record.loaded || []).includes(file)) loaded.push(id);
    const info = record.files?.[file];
    if (!info) continue;
    const nested = new Set(info.nestedFunctionLines || []);
    const hit = (info.lines || []).some((line) => lines.includes(line));
    const touchesFunction = lines.some((line) => nested.has(line));
    if (hit) {
      executed.push(id);
      lineChange = true;
    } else if (lines.length && !touchesFunction && (record.loaded || []).includes(file)) {
      lineChange = false;
    }
  }
  if (!lineChange && lines.length) {
    const anyFunction = Object.values(coverage.tests || {}).some((record) =>
      lines.some((line) => (record.files?.[file]?.nestedFunctionLines || []).includes(line)),
    );
    lineChange = anyFunction;
  }
  return { executed, loaded, lineChange };
}

function reasonFor(testId, impact) {
  const hits = [];
  for (const item of impact) {
    if (item.kind === "test" && item.file === testId) hits.push(`the test file ${item.file} changed`);
    if ((item.executed || []).includes(testId)) hits.push(`executed changed lines in ${item.file}`);
    if (item.kind === "load-time" && (item.loaded || []).includes(testId)) {
      hits.push(`loaded ${item.file}, whose change is outside covered functions`);
    }
  }
  return hits.join("; ") || "Selected by the coverage map.";
}
