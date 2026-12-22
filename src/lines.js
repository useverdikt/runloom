export function lineIndex(source) {
  const starts = [0];
  for (let i = 0; i < source.length; i += 1) {
    if (source[i] === "\n") starts.push(i + 1);
  }
  return starts;
}

export function lineOf(starts, offset) {
  let low = 0;
  let high = starts.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    if (starts[mid] <= offset) low = mid + 1;
    else high = mid - 1;
  }
  return high + 1;
}

export function addRangeLines(lines, starts, startOffset, endOffset) {
  if (endOffset <= startOffset) return;
  const first = lineOf(starts, startOffset);
  const last = lineOf(starts, Math.max(startOffset, endOffset - 1));
  for (let line = first; line <= last; line += 1) lines.add(line);
}

export function coveredLinesFromV8(source, script) {
  const starts = lineIndex(source);
  const lines = new Set();
  const length = source.length;
  for (const fn of script.functions || []) {
    const ranges = fn.ranges || [];
    const top = ranges[0];
    const wrapper =
      !fn.functionName &&
      top &&
      top.startOffset === 0 &&
      top.endOffset >= Math.max(0, length - 1);
    if (wrapper) continue;
    for (const range of ranges) {
      if (!range.count) continue;
      addRangeLines(lines, starts, range.startOffset, range.endOffset);
    }
  }
  return lines;
}

export function scriptLoaded(script) {
  const top = script.functions?.[0]?.ranges?.[0];
  return Boolean(top && top.count > 0);
}

export function coveredLinesFromIstanbul(fileCoverage) {
  const lines = new Set();
  for (const [id, hits] of Object.entries(fileCoverage.s || {})) {
    if (!hits) continue;
    const statement = fileCoverage.statementMap?.[id];
    if (!statement) continue;
    const start = statement.start?.line;
    const end = statement.end?.line || start;
    if (!start) continue;
    for (let line = start; line <= end; line += 1) lines.add(line);
  }
  return lines;
}

export function nestedFunctionLines(source, script) {
  const starts = lineIndex(source);
  const lines = new Set();
  const length = source.length;
  for (const fn of script.functions || []) {
    const top = fn.ranges?.[0];
    const wrapper =
      !fn.functionName &&
      top &&
      top.startOffset === 0 &&
      top.endOffset >= Math.max(0, length - 1);
    if (wrapper || !top) continue;
    addRangeLines(lines, starts, top.startOffset, top.endOffset);
  }
  return lines;
}
