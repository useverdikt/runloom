import { execFileSync } from "node:child_process";

export function git(repo, args) {
  return execFileSync("git", ["-C", repo, ...args], {
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
  }).trim();
}

export function resolveRef(repo, ref) {
  return git(repo, ["rev-parse", ref]);
}

export function changedFiles(repo, base, head) {
  const out = git(repo, ["diff", "--name-only", `${base}...${head}`]);
  return out ? out.split("\n").filter(Boolean) : [];
}

export function changedBaseLines(repo, base, head, file) {
  let diff = "";
  try {
    diff = git(repo, ["diff", "-U0", `${base}...${head}`, "--", file]);
  } catch {
    return { status: "unknown", lines: [] };
  }
  if (!diff) return { status: "unchanged", lines: [] };
  if (diff.includes("\nnew file mode ") || diff.startsWith("new file mode ")) {
    return { status: "added", lines: [] };
  }
  if (diff.includes("\ndeleted file mode ") || diff.startsWith("deleted file mode ")) {
    return { status: "deleted", lines: [] };
  }
  const lines = new Set();
  for (const row of diff.split("\n")) {
    const match = /^@@ -(\d+)(?:,(\d+))? \+\d+(?:,\d+)? @@/.exec(row);
    if (!match) continue;
    const start = Number(match[1]);
    const count = match[2] === undefined ? 1 : Number(match[2]);
    if (count === 0) {
      if (start > 0) lines.add(start);
      lines.add(start + 1);
      continue;
    }
    for (let i = 0; i < count; i += 1) lines.add(start + i);
  }
  return { status: "modified", lines: [...lines].sort((a, b) => a - b) };
}
