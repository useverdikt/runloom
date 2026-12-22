import { failedBackendFiles, failedPlaywrightFiles, failedVitestFiles } from "./compare.js";

const API = "https://api.github.com";

export async function findCiRun({ owner, repo, headSha, token, workflow = "ci.yml" }) {
  const url = `${API}/repos/${owner}/${repo}/actions/workflows/${workflow}/runs?head_sha=${headSha}&event=pull_request&per_page=10`;
  const payload = await githubJson(url, token);
  const runs = payload.workflow_runs || [];
  return runs.find((run) => run.head_sha === headSha) || null;
}

export async function waitForCiRun(options) {
  const timeoutMs = options.timeoutMs ?? 15 * 60 * 1000;
  const intervalMs = options.intervalMs ?? 15000;
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const run = await findCiRun(options);
    if (run && run.status === "completed") return run;
    await sleep(intervalMs);
  }
  return findCiRun(options);
}

export async function backendCiResult({ owner, repo, runId, token }) {
  const jobsPayload = await githubJson(`${API}/repos/${owner}/${repo}/actions/runs/${runId}/jobs?per_page=100`, token);
  const jobs = jobsPayload.jobs || [];
  const shards = jobs.filter((job) => job.name.startsWith("Backend shard"));
  const gate = jobs.find((job) => job.name === "Backend (node:test)");
  const failures = new Set();
  let shardFailed = false;

  for (const job of shards) {
    if (job.conclusion !== "success") shardFailed = true;
    if (job.conclusion === "success") continue;
    const log = await githubText(`${API}/repos/${owner}/${repo}/actions/jobs/${job.id}/logs`, token);
    for (const file of failedBackendFiles(log)) failures.add(file);
  }

  const started = shards.map((job) => Date.parse(job.started_at)).filter(Number.isFinite);
  const finished = [gate, ...shards].map((job) => Date.parse(job?.completed_at)).filter(Number.isFinite);
  const durationMs = started.length && finished.length ? Math.max(...finished) - Math.min(...started) : null;
  const status = gate?.conclusion === "success" && !shardFailed ? "passed" : "failed";

  return {
    status: shards.length ? status : "unknown",
    durationMs,
    failures: [...failures].sort(),
    runId,
    jobs: shards.map((job) => ({
      name: job.name,
      conclusion: job.conclusion,
      startedAt: job.started_at,
      completedAt: job.completed_at,
    })),
  };
}

export async function vitestCiResult({ owner, repo, runId, token }) {
  const jobsPayload = await githubJson(`${API}/repos/${owner}/${repo}/actions/runs/${runId}/jobs?per_page=100`, token);
  const jobs = jobsPayload.jobs || [];
  const job = jobs.find((item) => item.name === "Frontend (Vitest)");
  const failures = new Set();

  if (job && job.conclusion !== "success") {
    const log = await githubText(`${API}/repos/${owner}/${repo}/actions/jobs/${job.id}/logs`, token);
    for (const file of failedVitestFiles(log)) failures.add(file);
  }

  const started = Date.parse(job?.started_at);
  const finished = Date.parse(job?.completed_at);
  const durationMs = Number.isFinite(started) && Number.isFinite(finished) ? finished - started : null;
  const status = !job ? "unknown" : job.conclusion === "success" ? "passed" : "failed";

  return {
    status,
    durationMs,
    failures: [...failures].sort(),
    runId,
    jobs: job
      ? [
          {
            name: job.name,
            conclusion: job.conclusion,
            startedAt: job.started_at,
            completedAt: job.completed_at,
          },
        ]
      : [],
  };
}

export async function playwrightCiResult({ owner, repo, runId, token }) {
  const jobsPayload = await githubJson(`${API}/repos/${owner}/${repo}/actions/runs/${runId}/jobs?per_page=100`, token);
  const jobs = jobsPayload.jobs || [];
  const job = jobs.find((item) => item.name === "Frontend (Playwright)");
  const failures = new Set();

  if (job && job.conclusion !== "success") {
    const log = await githubText(`${API}/repos/${owner}/${repo}/actions/jobs/${job.id}/logs`, token);
    for (const file of failedPlaywrightFiles(log)) failures.add(file);
  }

  const started = Date.parse(job?.started_at);
  const finished = Date.parse(job?.completed_at);
  const durationMs = Number.isFinite(started) && Number.isFinite(finished) ? finished - started : null;
  const status = !job ? "unknown" : job.conclusion === "success" ? "passed" : "failed";

  return {
    status,
    durationMs,
    failures: [...failures].sort(),
    runId,
    jobs: job
      ? [
          {
            name: job.name,
            conclusion: job.conclusion,
            startedAt: job.started_at,
            completedAt: job.completed_at,
          },
        ]
      : [],
  };
}

async function githubJson(url, token) {
  const response = await fetch(url, { headers: githubHeaders(token) });
  if (!response.ok) throw new Error(`GitHub API ${response.status} for ${url}`);
  return response.json();
}

async function githubText(url, token) {
  const response = await fetch(url, { headers: githubHeaders(token) });
  if (!response.ok) throw new Error(`GitHub API ${response.status} for ${url}`);
  return response.text();
}

function githubHeaders(token) {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "runloom",
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
