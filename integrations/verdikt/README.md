# Verdikt integration

These workflows are the Verdikt CI experiment. They are not installed until they are added to `useverdikt/Verdikt`.

- `runloom-coverage.yml` collects a backend coverage map on `main`.
- `runloom-backend.yml` selects and runs backend tests on a pull request, then compares that run with the matching `ci.yml` run for the same head SHA.
- `runloom-playwright-coverage.yml` collects a Playwright coverage map on `main`.
- `runloom-playwright.yml` selects and runs Playwright specs on a pull request, then compares that run with `Frontend (Playwright)` for the same head SHA.
- `runloom-vitest-coverage.yml` collects a Vitest coverage map on `main`.
- `runloom-vitest.yml` selects and runs Vitest files on a pull request, then compares that run with `Frontend (Vitest)` for the same head SHA.

The existing `ci.yml` workflow stays unchanged. These checks are not required. The full backend suite, the full Vitest job, the full MCP job, and the full Playwright job stay mandatory. MCP coverage and selection are out of scope.

## Mirror access

| Location | Purpose |
| --- | --- |
| Origin `josephajilore/Runloom` | Source of truth. Runloom is developed here. |
| GitHub `useverdikt/Runloom` | Public mirror for CI checkout only. |
| GitHub `useverdikt/Verdikt` | Runs the experiment. |

The mirror is public, the same arrangement as `useverdikt/proofline`. Verdikt checks it out at a pinned commit SHA. No GitHub App or personal access token is needed to read it.

The mirror is updated only by `scripts/sync-github-mirror.sh`. That script pushes Origin `main` and the commit being pinned. It refuses to continue if GitHub `main` contains a commit that Origin `main` does not contain. Do not develop on the GitHub mirror.

`gh` is used only inside GitHub Actions, with the workflow `GITHUB_TOKEN`, to download the coverage artifact and comment on the pull request.
