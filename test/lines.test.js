import test from "node:test";
import assert from "node:assert/strict";
import { coveredLinesFromV8 } from "../src/lines.js";

test("whole-file wrapper coverage does not mark every line as executed", () => {
  const source = "function add(a, b) {\n  return a + b;\n}\nmodule.exports = { add };\n";
  const script = {
    functions: [
      { functionName: "", ranges: [{ startOffset: 0, endOffset: source.length, count: 1 }] },
      { functionName: "add", ranges: [{ startOffset: 0, endOffset: 38, count: 0 }] },
    ],
  };
  assert.deepEqual([...coveredLinesFromV8(source, script)], []);
});

test("an executed function marks its lines", () => {
  const source = "function add(a, b) {\n  return a + b;\n}\n";
  const start = source.indexOf("function add");
  const end = source.indexOf("}") + 1;
  const script = {
    functions: [
      { functionName: "", ranges: [{ startOffset: 0, endOffset: source.length, count: 1 }] },
      { functionName: "add", ranges: [{ startOffset: start, endOffset: end, count: 2 }] },
    ],
  };
  const lines = coveredLinesFromV8(source, script);
  assert.equal(lines.has(1), true);
  assert.equal(lines.has(2), true);
});
