import test from "node:test";
import assert from "node:assert/strict";
import { inlineSourceMap, originalLinesForOffsets } from "../src/sourcemap.js";

test("maps a covered generated range back to the original line", () => {
  const original = "export function answer() {\n  return 42;\n}\n";
  const generated = "export function answer() {\n  return 42;\n}\n";
  const map = {
    version: 3,
    sources: ["answer.js"],
    mappings: "AAAA;AACA;AACA",
  };
  const source = `${generated}//# sourceMappingURL=data:application/json;base64,${Buffer.from(JSON.stringify(map)).toString("base64")}`;
  const parsed = inlineSourceMap(source);
  const start = generated.indexOf("return 42");
  const lines = originalLinesForOffsets(source, parsed, [{ startOffset: start, endOffset: start + "return 42".length }]);
  assert.equal(lines.has(2), true);
  assert.equal(original.includes("return 42"), true);
});
