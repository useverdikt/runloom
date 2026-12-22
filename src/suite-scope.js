import { isDocumentation } from "./discover.js";

export function isBackendRelevant(file) {
  return file.startsWith("backend/") || file.startsWith("shared/");
}

export function isPlaywrightRelevant(file) {
  return file.startsWith("frontend/") || file.startsWith("backend/") || file.startsWith("shared/");
}

export function isVitestRelevant(file) {
  return file.startsWith("frontend/") || file.startsWith("shared/");
}

export function scopeBackend({ discovery, coverage, changed }) {
  return scopeSuite({
    discovery,
    coverage,
    changed,
    suite: "backend",
    framework: "node:test",
    relevant: isBackendRelevant,
  });
}

export function scopePlaywright({ discovery, coverage, changed }) {
  return scopeSuite({
    discovery,
    coverage,
    changed,
    suite: "e2e",
    framework: "playwright",
    relevant: isPlaywrightRelevant,
  });
}

export function scopeVitest({ discovery, coverage, changed }) {
  return scopeSuite({
    discovery,
    coverage,
    changed,
    suite: "frontend",
    framework: "vitest",
    relevant: isVitestRelevant,
  });
}

export function coverageIsInsufficient(discovery, coverage) {
  const tests = discovery?.tests || [];
  if (!tests.length) return false;
  return !tests.some((test) => coverage?.tests?.[test.id]?.status === "collected");
}

export function scopeSuite({ discovery, coverage, changed, suite, framework, relevant }) {
  const tests = discovery.tests.filter((test) => test.suite === suite && test.framework === framework);
  const ids = new Set(tests.map((test) => test.id));
  const scopedCoverage = { collectedAt: coverage?.collectedAt || null, tests: {} };
  for (const [id, record] of Object.entries(coverage?.tests || {})) {
    if (ids.has(id)) scopedCoverage.tests[id] = record;
  }
  return {
    discovery: {
      ...discovery,
      tests,
      suites: { [suite]: tests.length },
      frameworks: [framework],
    },
    coverage: scopedCoverage,
    changed: changed.filter((file) => isDocumentation(file) || relevant(file)),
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
