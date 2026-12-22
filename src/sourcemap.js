const VLQ = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

export function inlineSourceMap(source) {
  const match = /sourceMappingURL=data:application\/json;base64,([A-Za-z0-9+/=]+)/.exec(source || "");
  if (!match) return null;
  return JSON.parse(Buffer.from(match[1], "base64").toString("utf8"));
}

export function originalLinesForOffsets(source, map, ranges) {
  const generated = generatedLineIndex(source);
  const mapped = mappedOriginalLines(map);
  const lines = new Set();
  for (const range of ranges) {
    if (!range || range.endOffset <= range.startOffset) continue;
    const first = lineOf(generated, range.startOffset);
    const last = lineOf(generated, Math.max(range.startOffset, range.endOffset - 1));
    for (let line = first; line <= last; line += 1) {
      for (const original of mapped.get(line) || []) lines.add(original);
    }
  }
  return lines;
}

function mappedOriginalLines(map) {
  const byGenerated = new Map();
  let originalLine = 0;
  const rows = String(map.mappings || "").split(";");
  for (let generated = 0; generated < rows.length; generated += 1) {
    const row = rows[generated];
    if (!row) continue;
    const lines = new Set();
    for (const segment of row.split(",")) {
      if (!segment) continue;
      const values = decodeVlq(segment);
      if (values.length < 4) continue;
      originalLine += values[2];
      lines.add(originalLine + 1);
    }
    if (lines.size) byGenerated.set(generated, lines);
  }
  return byGenerated;
}

function decodeVlq(segment) {
  const values = [];
  let shift = 0;
  let value = 0;
  for (const char of segment) {
    const digit = VLQ.indexOf(char);
    if (digit < 0) continue;
    value += (digit & 31) << shift;
    if (digit & 32) {
      shift += 5;
      continue;
    }
    const negate = value & 1;
    value >>= 1;
    values.push(negate ? -value : value);
    value = 0;
    shift = 0;
  }
  return values;
}

function generatedLineIndex(source) {
  const starts = [0];
  for (let i = 0; i < source.length; i += 1) {
    if (source[i] === "\n") starts.push(i + 1);
  }
  return starts;
}

function lineOf(starts, offset) {
  let low = 0;
  let high = starts.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    if (starts[mid] <= offset) low = mid + 1;
    else high = mid - 1;
  }
  return high;
}
