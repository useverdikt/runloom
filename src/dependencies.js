import fs from "node:fs";
import path from "node:path";

const IMPORT = /(?:require\(|from\s+|import\()["']([^"']+)["']/g;
const SOURCE = /\.(js|jsx|cjs|mjs|ts|tsx)$/;

export function buildDependencyGraph(repo) {
  const files = listSourceFiles(repo);
  const graph = new Map();
  for (const file of files) {
    graph.set(file, importsOf(repo, file));
  }
  return graph;
}

export function dependentsOf(graph, changed) {
  const reverse = new Map();
  for (const [file, imports] of graph.entries()) {
    for (const imported of imports) {
      if (!reverse.has(imported)) reverse.set(imported, new Set());
      reverse.get(imported).add(file);
    }
  }
  const seen = new Set();
  const queue = [...changed];
  while (queue.length) {
    const current = queue.pop();
    for (const dependent of reverse.get(current) || []) {
      if (seen.has(dependent)) continue;
      seen.add(dependent);
      queue.push(dependent);
    }
  }
  return [...seen].sort();
}

function listSourceFiles(repo) {
  const roots = ["backend/src", "frontend/src", "shared", "mcp/src", "src"];
  const files = [];
  for (const root of roots) walk(path.join(repo, root), repo, files);
  return files;
}

function walk(dir, repo, files) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, repo, files);
    else if (SOURCE.test(entry.name)) {
      files.push(path.relative(repo, full).split(path.sep).join("/"));
    }
  }
}

function importsOf(repo, file) {
  const source = fs.readFileSync(path.join(repo, file), "utf8");
  const found = new Set();
  for (const match of source.matchAll(IMPORT)) {
    const resolved = resolveImport(repo, file, match[1]);
    if (resolved) found.add(resolved);
  }
  return [...found];
}

function resolveImport(repo, fromFile, specifier) {
  if (specifier.startsWith("@shared/")) {
    return existing(repo, path.join("shared", specifier.slice("@shared/".length)));
  }
  if (specifier === "@useverdikt/shared" || specifier === "@shared") {
    return existing(repo, "shared/verdictEngine.cjs") || existing(repo, "shared/package.json");
  }
  if (!specifier.startsWith(".")) return null;
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), specifier));
  return existing(repo, base);
}

function existing(repo, candidate) {
  const options = [
    candidate,
    `${candidate}.js`,
    `${candidate}.jsx`,
    `${candidate}.ts`,
    `${candidate}.tsx`,
    `${candidate}.cjs`,
    `${candidate}.mjs`,
    `${candidate}/index.js`,
    `${candidate}/index.ts`,
  ];
  for (const option of options) {
    if (fs.existsSync(path.join(repo, option))) return option.split(path.sep).join("/");
  }
  return null;
}
