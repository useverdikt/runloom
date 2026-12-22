# CI Intelligence

Runloom is the product repository for CI Intelligence.

Milestone one is coverage-backed test selection. Later work executes a selected backend, Playwright, or Vitest suite in Verdikt CI. The existing full suite stays mandatory. This repository does not replace GitHub Actions, and it does not decide whether a change or a release has enough evidence. Those questions belong to Proofline and Verdikt.

## What this milestone does

1. Discovers backend, frontend, MCP, and Playwright tests.
2. Collects per-test-file coverage.
3. Reads a diff.
4. Recommends tests that executed the changed lines.
5. Writes a report of selected tests, excluded tests, reasons, uncertainty, and fallback.

Playwright coverage is collected from the browser and from the API process started for the end-to-end run. Generated browser scripts are mapped back to the original frontend lines. A Playwright spec is excluded only when that coverage was collected and the spec did not execute the changed lines. If Playwright coverage fails, the spec stays selected and the report names the gap.

A change with no coverage, a new source file, or a file outside the mapped set falls back to the full discovered suite.

Module load is not treated as proof that a test exercised a function. A backend test that only starts the app does not get selected merely because the app loaded the changed file.

## Harness

The first experiment uses `useverdikt/Verdikt` as a technical harness only.

- Missed failures are compared with the full mapped suite.
- A miss is silent only if the report failed to fall back or to name the gap.
- Time saving is recorded. It is not a pass or fail, because recent Verdikt pull-request CI is about 1.6 minutes.

Proofline was assessed separately. It can be used for local observation. It cannot replay historical CI failures.

## Run

```bash
npm test
node src/cli.js observe --repo /path/to/Verdikt --base BASE --head HEAD --out observation --compare
```

Coverage is written to `observation/coverage.json` and reused unless `--refresh-coverage` is set. Collect coverage on the base revision. The report is observation only.

Recorded harness results are in `reports/RESULTS.md`.

## Selective backend, Playwright, and Vitest execution

`select` reads a coverage map and writes a selection. The default suite is backend. Pass `--suite playwright` to select Playwright specs, or `--suite vitest` to select frontend Vitest files. It does not collect coverage. If the map is missing, or the map has no collected coverage for that suite, selection falls back to the full suite for that experiment. A changed production file with no collected coverage also falls back.

`run-selected` executes the selected files. Backend files run with `node --test`. Playwright specs run with Playwright. Vitest files run with Vitest.

`compare-ci` finds the matching Verdikt CI run by pull-request head SHA and records missed failures and timings. Backend comparison reads the backend shards. Playwright comparison reads `Frontend (Playwright)`. Vitest comparison reads `Frontend (Vitest)`.

`report-ci` writes one pull request comment covering Backend, Vitest, and Playwright. The comment states what ran, how long it took, how that compared with full CI, and whether anything was missed or the selection fell back. A fallback is labelled as a full-suite fallback. Zero selected tests are labelled separately. A missing, failed, or cancelled suite is labelled Failed or Unavailable. Test lists stay in the technical details. The comment includes a marker so a later run updates the same comment.

```bash
node src/cli.js collect --repo /path/to/Verdikt --suite backend --out coverage.json
node src/cli.js select --repo /path/to/Verdikt --base BASE --head HEAD --coverage coverage.json --out selection
node src/cli.js run-selected --repo /path/to/Verdikt --selection selection/report.json --out selected-result.json
node src/cli.js collect --repo /path/to/Verdikt --suite playwright --out playwright-coverage.json
node src/cli.js select --repo /path/to/Verdikt --suite playwright --base BASE --head HEAD --coverage playwright-coverage.json --out playwright-selection
node src/cli.js collect --repo /path/to/Verdikt --suite vitest --out vitest-coverage.json
node src/cli.js select --repo /path/to/Verdikt --suite vitest --base BASE --head HEAD --coverage vitest-coverage.json --out vitest-selection
```

The Verdikt workflow files are in `integrations/verdikt/`. They check out public `useverdikt/Runloom` at a pinned commit. Origin `josephajilore/Runloom` remains the source of truth. `scripts/sync-github-mirror.sh` copies Origin to that mirror.

