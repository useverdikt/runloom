# CI Intelligence

Runloom is the product repository for CI Intelligence.

Milestone one is coverage-backed test selection in observation mode. The existing full suite stays mandatory. This repository does not replace GitHub Actions, and it does not decide whether a change or a release has enough evidence. Those questions belong to Proofline and Verdikt.

## What this milestone does

1. Discovers backend, frontend, MCP, and Playwright tests.
2. Collects per-test-file coverage.
3. Reads a diff.
4. Recommends tests that executed the changed lines.
5. Writes a report of selected tests, excluded tests, reasons, uncertainty, and fallback.

Playwright tests are not coverage-mapped yet. The report says so, and none of them are excluded.

A change with no coverage, a new source file, or a file outside the mapped set falls back to the full discovered suite.

Module load is not treated as proof that a test exercised a function. A backend test that only starts the app does not get selected merely because the app loaded the changed file.

## Harness

The first experiment uses `useverdikt/Verdikt` as a technical harness only.

- Missed failures are compared with the full mapped suite.
- A miss is silent only if the report failed to fall back or to name the gap.
- Time saving is recorded. It is not a pass or fail, because recent Verdikt pull-request CI is about 1.6 minutes.

## Run

```bash
npm test
node src/cli.js observe --repo /path/to/Verdikt --base BASE --head HEAD --out observation --compare
```

Coverage is written to `observation/coverage.json` and reused unless `--refresh-coverage` is set. Collect coverage on the base revision. The report is observation only.

Recorded harness results are in `reports/RESULTS.md`. Those results include a green subset, a full-suite fallback, and a historical backend failure that the selected tests still caught.
