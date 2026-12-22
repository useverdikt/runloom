import fs from "node:fs";
import path from "node:path";

function walk(dir, predicate, found = []) {
  if (!fs.existsSync(dir)) return found;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, predicate, found);
    else if (predicate(full)) found.push(full);
  }
  return found;
}

export function discover(repo) {
  const backend = walk(path.join(repo, "backend", "test"), (file) => file.endsWith(".test.js"));
  const frontend = walk(path.join(repo, "frontend", "src"), (file) => file.endsWith(".test.js") || file.endsWith(".test.jsx"));
  const mcp = walk(path.join(repo, "mcp", "src"), (file) => file.endsWith(".test.js"));
  const e2e = walk(path.join(repo, "frontend", "e2e"), (file) => file.endsWith(".spec.js"));

  const tests = [
    ...backend.map((file) => testRecord(repo, file, "backend", "node:test")),
    ...frontend.map((file) => testRecord(repo, file, "frontend", "vitest")),
    ...mcp.map((file) => testRecord(repo, file, "mcp", "node:test")),
    ...e2e.map((file) => testRecord(repo, file, "e2e", "playwright")),
  ];

  return {
    languages: ["JavaScript"],
    frameworks: [...new Set(tests.map((test) => test.framework))],
    tests,
    suites: {
      backend: tests.filter((test) => test.suite === "backend").length,
      frontend: tests.filter((test) => test.suite === "frontend").length,
      mcp: tests.filter((test) => test.suite === "mcp").length,
      e2e: tests.filter((test) => test.suite === "e2e").length,
    },
  };
}

function testRecord(repo, file, suite, framework) {
  return {
    id: path.relative(repo, file).split(path.sep).join("/"),
    suite,
    framework,
    mapped: suite !== "e2e",
  };
}

export function isDocumentation(file) {
  return file.endsWith(".md") || file.startsWith("docs/") || file.startsWith("docs-site/");
}

export function isProductionSource(file) {
  if (isDocumentation(file)) return false;
  if (file.includes("/test/") || file.endsWith(".test.js") || file.endsWith(".spec.js")) return false;
  return (
    file.startsWith("backend/src/") ||
    file.startsWith("frontend/src/") ||
    file.startsWith("shared/") ||
    file.startsWith("mcp/src/")
  );
}
