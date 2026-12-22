import { isDocumentation } from "./discover.js";

export function isBackendRelevant(file) {
  return file.startsWith("backend/") || file.startsWith("shared/");
}

export function scopeBackend({ discovery, coverage, changed }) {
  const tests = discovery.tests.filter((test) => test.suite === "backend");
  const ids = new Set(tests.map((test) => test.id));
  const scopedCoverage = { collectedAt: coverage?.collectedAt || null, tests: {} };
  for (const [id, record] of Object.entries(coverage?.tests || {})) {
    if (ids.has(id)) scopedCoverage.tests[id] = record;
  }
  const suites = { backend: tests.length };
  return {
    discovery: {
      ...discovery,
      tests,
      suites,
      frameworks: ["node:test"],
    },
    coverage: scopedCoverage,
    changed: changed.filter((file) => isDocumentation(file) || isBackendRelevant(file)),
  };
}

export function fallbackSelection(discovery, reason, changed) {
  return {
    mode: "selective-execution",
    fallback: true,
    docsOnly: false,
    selected: discovery.tests.map((test) => ({
      id: test.id,
      suite: test.suite,
      reason: "Included because selection fell back to the full suite.",
    })),
    excluded: [],
    unmapped: [],
    uncertain: [reason],
    fallbackReasons: [reason],
    changed,
  };
}
