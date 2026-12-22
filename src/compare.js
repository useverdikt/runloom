export function compareResults({ selection, selectedRun, fullCi }) {
  const selectedIds = new Set((selection.selected || []).map((test) => test.id));
  const selectedFailures = new Set(selectedRun.failures || []);
  const fullFailures = fullCi.failures || [];
  const missed = [];

  for (const failure of fullFailures) {
    if (!selectedIds.has(failure) || !selectedFailures.has(failure)) missed.push(failure);
  }

  const suiteMiss = fullCi.status === "failed" && fullFailures.length === 0 && selectedRun.status !== "failed";
  if (suiteMiss) missed.push("backend suite failed, and the failing files could not be identified");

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
