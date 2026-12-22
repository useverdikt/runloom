export function compareResults({ selection, selectedRun, fullCi, suite = "backend" }) {
  const selectedIds = new Set((selection.selected || []).map((test) => test.id));
  const selectedFailures = new Set(selectedRun.failures || []);
  const fullFailures = fullCi.failures || [];
  const missed = [];

  for (const failure of fullFailures) {
    if (!selectedIds.has(failure) || !selectedFailures.has(failure)) missed.push(failure);
  }

  const suiteMiss = fullCi.status === "failed" && fullFailures.length === 0 && selectedRun.status !== "failed";
  const suiteLabel = suite === "playwright" ? "Playwright suite" : suite === "vitest" ? "Vitest suite" : "backend suite";
  if (suiteMiss) missed.push(`${suiteLabel} failed, and the failing files could not be identified`);

  return {
    missed,
    selectedStatus: selectedRun.status,
    fullStatus: fullCi.status,
    selectedDurationMs: selectedRun.durationMs ?? null,
    fullDurationMs: fullCi.durationMs ?? null,
    fallback: Boolean(selection.fallback),
  };
}

export function failedBackendFiles(log) {
  const files = new Set();
  const text = String(log || "");
  const patterns = [
    /(?:^|\s)(?:backend\/)?test\/([A-Za-z0-9._-]+\.test\.js)/g,
  ];
  const failureHints = /not ok|failing tests|✖|ERR_ASSERTION|AssertionError/i;
  if (!failureHints.test(text) && !/test at /.test(text)) return [];
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) {
      files.add(`backend/test/${match[1]}`);
    }
  }
  return [...files].sort();
}

export function failedVitestFiles(log) {
  const files = new Set();
  const text = String(log || "").replace(/\u001b\[[0-9;]*m/g, "");
  const patterns = [
    /(?:FAIL|Failed)\s+(?:frontend\/)?(src\/[A-Za-z0-9._/-]+\.test\.(?:js|jsx))/g,
    /(?:❯|×|✘)\s+(?:frontend\/)?(src\/[A-Za-z0-9._/-]+\.test\.(?:js|jsx))/g,
  ];
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) {
      files.add(`frontend/${match[1]}`);
    }
  }
  return [...files].sort();
}

export function failedPlaywrightFiles(log) {
  const files = new Set();
  const text = String(log || "");
  const patterns = [
    /(?:✘|×)\s+\d+\s+\[chromium\]\s+›\s+(e2e\/[A-Za-z0-9._/-]+\.spec\.js)/g,
    /\d+\)\s+\[chromium\]\s+›\s+(e2e\/[A-Za-z0-9._/-]+\.spec\.js)/g,
  ];
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) {
      files.add(`frontend/${match[1]}`);
    }
  }
  return [...files].sort();
}
