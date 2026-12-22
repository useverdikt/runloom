# Milestone one results

Harness: `useverdikt/Verdikt`. Mode: observation. The Verdikt full suite was not changed and remains mandatory.

Coverage was collected per test file on the base revision. Module load was not treated as execution. Playwright was not coverage-mapped and was not executed in the comparison.

## Subset case

Commit `9da883a`, compared with `374d555`.

The change inserts three lines in `backend/src/services/outboundEffectShadowWorker.js` and updates its test.

- Fallback: no
- Selected: 3 backend test files and 6 Playwright files
- Excluded: 133 mapped test files
- Selected backend tests: passed, 13 tests, 10.2 seconds
- Full mapped suite on that revision: passed, 530.3 seconds
- Missed failures: 0

The selected tests were `outboundEffectLegacyObservation.test.js`, `outboundEffectShadowWorker.test.js`, and `worker.test.js`.

This commit passed CI. A green comparison cannot show a missed failure, because the full suite found none.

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

`bypassMerge.test.js` was selected because it executed the changed lines. The selected suite caught the same failure as the full mapped suite.

## Thresholds

- Silent misses: none in these three comparisons.
- Time saving: recorded only. It is not a pass or fail on this harness.
