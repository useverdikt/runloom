import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { discover, isProductionSource } from "../src/discover.js";

test("discovers a Vitest TypeScript layout outside the Verdikt tree", () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "runloom-discover-"));
  fs.mkdirSync(path.join(repo, "src"), { recursive: true });
  fs.mkdirSync(path.join(repo, "test", "unit"), { recursive: true });
  fs.writeFileSync(path.join(repo, "src", "gate.ts"), "export const gate = 1;\n");
  fs.writeFileSync(path.join(repo, "test", "unit", "gate.test.ts"), "import { gate } from '../../src/gate.ts';\n");
  fs.writeFileSync(path.join(repo, "vitest.config.ts"), "export default {};\n");
  fs.writeFileSync(path.join(repo, "package.json"), JSON.stringify({ name: "sample" }));

  const result = discover(repo);
  assert.deepEqual(result.tests.map((item) => item.id), ["test/unit/gate.test.ts"]);
  assert.equal(result.tests[0].framework, "vitest");
  assert.equal(result.tests[0].mapped, true);
  assert.equal(isProductionSource("src/gate.ts"), true);
  assert.equal(isProductionSource("test/unit/gate.test.ts"), false);
});
