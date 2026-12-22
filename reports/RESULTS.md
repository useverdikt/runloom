# Milestone one results

Harness: `useverdikt/Verdikt`. Mode: observation. The Verdikt full suite was not changed and remains mandatory. Required checks and merge policy were not changed.

Coverage was collected per test file on the base revision. Module load was not treated as execution. Playwright is now included in coverage, selection, and the comparison.

The first three comparisons below were recorded before Playwright coverage existed. Later comparisons include Playwright.

## Subset case

Commit `9da883a`, compared with `374d555`.

The change inserts three lines in `backend/src/services/outboundEffectShadowWorker.js` and updates its test.

First recorded comparison, before Playwright coverage:

- Fallback: no
- Selected: 3 backend test files and 6 Playwright files
- Excluded: 133 mapped test files
- Selected backend tests: passed, 13 tests, 10.2 seconds
- Full mapped suite on that revision: passed, 530.3 seconds
- Missed failures: 0

The selected tests were `outboundEffectLegacyObservation.test.js`, `outboundEffectShadowWorker.test.js`, and `worker.test.js`. Playwright was not executed.

Repeated comparison, with Playwright coverage and execution:

- Fallback: no
- Selected: 3 backend test files and 6 Playwright files
- Excluded: 133 mapped test files
- Full mapped suite: passed, 574.9 seconds
- Selected suite: passed, 61.8 seconds
- Missed failures: 0

The Playwright specs were selected because the API process started for those specs executed the changed worker lines. This commit passed CI. A green comparison cannot show a missed failure, because the full suite found none.

## Fallback case

Commit `f360d2f`, compared with `407bfa2`.

The change adds migrations, new source files, and a frontend panel with no collected coverage.

- Fallback: yes
- Selected: all 162 discovered test files
- Full mapped suite: passed, 104.0 seconds
- Missed failures: 0

Fallback reasons included unmapped migration files, new source files, and `ProductionHealthPanel.jsx` with no collected coverage.

This commit also passed CI.

## Historical failure replay

Commit `ce916af`, compared with `349f4a0`. GitHub Actions CI run 561 failed on this commit in the backend job. The next commit, `ab3409e`, seeded certification snapshots in `bypassMerge.test.js` and CI passed.

The failing change modifies `domain.js`, `releaseGate.js`, and `releaseIdentity.js`, and adds `certifiedGateSnapshot.test.js`. It does not modify `bypassMerge.test.js`.

- Fallback: no
- Selected: 9 backend test files and 5 Playwright files
- Excluded: 63 mapped test files
- Full mapped suite: failed, 205.2 seconds
- Selected mapped suite: failed, 96.9 seconds
- Failed test file: `backend/test/bypassMerge.test.js`
- Missed failures: 0

`bypassMerge.test.js` was selected because it executed the changed lines. The selected suite caught the same failure as the full mapped suite. Playwright was not executed in that comparison.

## Validation phase

This phase stayed in observation mode. It replayed more historical Verdikt failures, included Playwright in selection and comparison, and tested more changes. Proofline was assessed before any local run.

### Historical failures

| Commit | CI failure | Local reproduction | Selection | Caught |
| --- | --- | --- | --- | --- |
| `df52d06` vs `2cefd12` | Playwright, CI run 43926498149, `cert-gate-smoke.spec.js` | Yes. The same strict-mode assertion failed locally | No fallback. Selected 2 changed frontend tests and 4 Playwright specs | Yes. Selected suite failed `cert-gate-smoke.spec.js` and `advanced-coverage.spec.js`, matching the full mapped suite |
| `12258d4` vs `b06b829` | Frontend Vitest | Yes. `releaseDetailRefresh.test.js` failed locally and passed on the parent | Fallback, because `TrendView.jsx` had no collected coverage | Yes, by fallback |
| `2855253` vs `078372c` | Backend | Yes. Two SSRF assertions in `backend.test.js` failed locally and passed on the parent. CI logs have expired | No fallback. Selected 11 backend files and 5 Playwright specs | Yes. `backend.test.js` was selected because it executed the changed lines |
| `c959de9` vs `1325eb2` | Playwright | Yes. `advanced-coverage.spec.js` failed locally and passed on the parent. CI logs have expired | Fallback, because `backend/src/lib/apiError.js` is new | Yes, by fallback |
| `498db48` vs `44fd0ba` | Backend | Yes. `certifiedGateSnapshot.test.js` failed to load because of merge conflict markers. The parent test passed | No fallback. Selected only the changed test file | Yes |
| `ce916af` vs `349f4a0` | Backend | Recorded in milestone one | No fallback | Yes |

`df52d06` changed `cert-gate-smoke.spec.js`, `app.spec.js`, and `regression.spec.js`. The recorded reason for `cert-gate-smoke.spec.js` is that parent coverage collection failed. The spec also changed, so it would still have been selected if that coverage had succeeded. `app.spec.js` and `advanced-coverage.spec.js` also stayed selected because parent coverage failed. `regression.spec.js` was selected because the spec changed. The parent itself failed Playwright in CI. `advanced-coverage.spec.js` also failed on the parent locally, so that second failure was not introduced by `df52d06`.

Cases that did not become replay evidence:

- `970deaf` failed the Verdikt backend CI job. The backend suite passed locally, so the CI failure did not reproduce.
- `3ed0610` failed the Verdikt backend CI job. After a clean local rerun, the backend suite passed. An earlier local failure was leftover database state.
- `4b993e2` failed the Verdikt Playwright CI job. Local Playwright results on that commit and its parent were not stable, so it was not used as a catch or miss.
- `2cefd12` failed Playwright and frontend lint. It is the parent of `df52d06`, not a separate replay.
- Recent Verdikt CI failures were dependency audits, not test failures.

### More Verdikt changes

| Commit | Result | Full mapped suite | Misses |
| --- | --- | --- | --- |
| `5d226d2` vs `dbaa3b6` | Fallback: new source file, and two frontend panels with no collected coverage | Passed, 117.5 seconds, after the test database was reset | 0 |
| `f2d1ca9` vs `9a74432` | Fallback: unmapped script, new source file, and a frontend panel with no collected coverage | Failed `advanced-coverage.spec.js`, 147.2 seconds | 0 |
| `70f15f9` vs `204b803` | Fallback: unmapped scripts and new source files | Failed `advanced-coverage.spec.js`, 153.1 seconds | 0 |

`advanced-coverage.spec.js` also failed on the parents of `f2d1ca9` and `70f15f9` in this local harness. Those two comparisons show fallback catching a local failure. They do not show a failure introduced by the commit. An earlier run of `5d226d2` failed the same spec; after the database reset, that comparison passed.

Across the validation comparisons, every local full-suite failure was also a selected-suite failure. Several of those catches were fallbacks, not narrow selections.

### Playwright

Playwright is collected, selected, and executed.

- On `9da883a`, all 6 Playwright specs executed the changed backend lines and were selected. The selected suite, including those specs, passed.
- On `2855253`, 5 Playwright specs were selected from coverage and executed in the comparison.
- On `df52d06`, the selected suite executed Playwright and caught the historical `cert-gate-smoke.spec.js` failure.
- A spec whose coverage failed stays selected. That happened on the `2cefd12` parent, where 3 Playwright specs failed during collection.

Playwright coverage starts the API under Node coverage and maps browser scripts back to original frontend lines. On the older `12258d4` parent, `TrendView.jsx` still had no collected coverage, so that change fell back.

### Proofline

Proofline was assessed before it was used. The assessment is in `reports/proofline-assessment.md`.

It is not a historical CI harness: the repository has no GitHub Actions workflow and no pull-request CI history. It was used only for one local observation, after that assessment.

Commit `c5985b3`, compared with `e6c278d`:

- Discovery found 13 Vitest files
- Fallback: no
- Selected: all 13 discovered test files
- Excluded: 0
- Full suite: failed `test/e2e/cli.test.ts`, 63.7 seconds
- Selected suite: failed the same file, 59.4 seconds
- Missed failures: 0

The parent suite was already red: `cli.test.ts` and `trust.test.ts` failed locally. Coverage collection failed for those two files, so they stayed selected. The other tests were selected because the changed files were loaded and the change was treated as load-time. This run shows discovery and comparison can run on Proofline. It does not show narrow selection on that repository.

Current Proofline `ba0f4a5` was not used as the observation head. Its unit suite failed `pilot-notes.test.js`, and one end-to-end file failed in this environment because a login shell reported an nvm prefix warning.

## Thresholds

- Silent misses: none in the recorded comparisons.
- Time saving: recorded only. It is not a pass or fail on this harness.
- Confidence: selection caught every local full-suite failure seen in this phase. Narrow selection was demonstrated on `2855253`, `498db48`, `9da883a`, and `df52d06`. Several other changes fell back because coverage or mapping was incomplete. Proofline did not narrow the suite.
