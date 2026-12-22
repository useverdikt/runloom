import fs from "node:fs";
import path from "node:path";

const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "coverage", "build"]);

function walk(dir, predicate, found = []) {
  if (!fs.existsSync(dir)) return found;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, predicate, found);
    else if (predicate(full)) found.push(full);
  }
  return found;
}

function relativeId(repo, file) {
  return path.relative(repo, file).split(path.sep).join("/");
}

export function discover(repo) {
  const verdikt = discoverVerdikt(repo);
  const tests = verdikt.tests.length ? verdikt.tests : discoverGeneric(repo);
  const suites = {};
  for (const test of tests) suites[test.suite] = (suites[test.suite] || 0) + 1;
  const languages = new Set();
  for (const test of tests) {
    if (/\.tsx?$/.test(test.id)) languages.add("TypeScript");
    else languages.add("JavaScript");
  }
  return {
    languages: [...languages],
    frameworks: [...new Set(tests.map((test) => test.framework))],
    tests,
    suites,
  };
}

function discoverVerdikt(repo) {
  const backend = walk(path.join(repo, "backend", "test"), (file) => file.endsWith(".test.js"));
  const frontend = walk(
    path.join(repo, "frontend", "src"),
    (file) => file.endsWith(".test.js") || file.endsWith(".test.jsx"),
  );
  const mcp = walk(path.join(repo, "mcp", "src"), (file) => file.endsWith(".test.js"));
  const e2e = walk(path.join(repo, "frontend", "e2e"), (file) => file.endsWith(".spec.js"));
  return {
    tests: [
      ...backend.map((file) => testRecord(repo, file, "backend", "node:test")),
      ...frontend.map((file) => testRecord(repo, file, "frontend", "vitest")),
      ...mcp.map((file) => testRecord(repo, file, "mcp", "node:test")),
      ...e2e.map((file) => testRecord(repo, file, "e2e", "playwright")),
    ],
  };
}

function discoverGeneric(repo) {
  const files = walk(repo, (file) => isTestFile(relativeId(repo, file)));
  const playwright = hasPlaywright(repo);
  const vitest = hasVitest(repo);
  return files.map((file) => {
    const id = relativeId(repo, file);
    if (playwright && (id.includes("/e2e/") || id.endsWith(".spec.js") || id.endsWith(".spec.ts"))) {
      return testRecord(repo, file, "e2e", "playwright");
    }
    const suite = id.startsWith("test/") ? id.split("/")[1] || "test" : "test";
    if (vitest || /\.tsx?$/.test(id)) return testRecord(repo, file, suite, "vitest");
    return testRecord(repo, file, suite, "node:test");
  });
}

function testRecord(repo, file, suite, framework) {
  return {
    id: relativeId(repo, file),
    suite,
    framework,
    mapped: true,
  };
}

function hasPlaywright(repo) {
  return ["playwright.config.js", "playwright.config.ts", "frontend/playwright.config.js"].some((file) =>
    fs.existsSync(path.join(repo, file)),
  );
}

function hasVitest(repo) {
  return ["vitest.config.ts", "vitest.config.js", "vitest.workspace.ts", "frontend/vite.config.js"].some((file) =>
    fs.existsSync(path.join(repo, file)),
  );
}

export function isTestFile(file) {
  return /\.(test|spec)\.(js|jsx|ts|tsx)$/.test(file);
}

export function isDocumentation(file) {
  return file.endsWith(".md") || file.startsWith("docs/") || file.startsWith("docs-site/");
}

export function isProductionSource(file) {
  if (isDocumentation(file) || isTestFile(file)) return false;
  if (file.includes("/test/") || file.startsWith("test/")) return false;
  if (
    file.startsWith("backend/src/") ||
    file.startsWith("frontend/src/") ||
    file.startsWith("shared/") ||
    file.startsWith("mcp/src/")
  ) {
    return /\.(js|jsx|cjs|mjs|ts|tsx)$/.test(file);
  }
  return file.startsWith("src/") && /\.(js|jsx|cjs|mjs|ts|tsx)$/.test(file);
}
