# CI Intelligence observation report

Repository: /tmp/pf-c598
Base: e6c278d0b468038a1a0b1f3626dac01c8725c485
Head: c5985b3efab8e219ff4dd58c865397ddaadbbd88
Mode: observation. The existing full suite remains mandatory.

## Selection

Selected: 13
Excluded: 0
Fallback: no

### Selected tests

- test/e2e/breaking.test.ts: loaded src/cli.ts, whose change is outside covered functions; loaded src/evidence.ts, whose change is outside covered functions; loaded src/store.ts, whose change is outside covered functions
- test/e2e/cli.test.ts: Included because coverage collection failed for this test.
- test/e2e/trust.test.ts: Included because coverage collection failed for this test.
- test/property/invariants.test.ts: loaded src/cli.ts, whose change is outside covered functions; loaded src/evidence.ts, whose change is outside covered functions; executed changed lines in src/gate.ts; loaded src/store.ts, whose change is outside covered functions
- test/unit/checks.test.ts: loaded src/cli.ts, whose change is outside covered functions; loaded src/evidence.ts, whose change is outside covered functions; loaded src/store.ts, whose change is outside covered functions
- test/unit/config.test.ts: loaded src/cli.ts, whose change is outside covered functions; loaded src/evidence.ts, whose change is outside covered functions; loaded src/store.ts, whose change is outside covered functions
- test/unit/featuremap.test.ts: loaded src/cli.ts, whose change is outside covered functions; loaded src/evidence.ts, whose change is outside covered functions; loaded src/store.ts, whose change is outside covered functions
- test/unit/gate.test.ts: loaded src/cli.ts, whose change is outside covered functions; loaded src/evidence.ts, whose change is outside covered functions; executed changed lines in src/gate.ts; loaded src/store.ts, whose change is outside covered functions; the test file test/unit/gate.test.ts changed
- test/unit/git-parse.test.ts: loaded src/cli.ts, whose change is outside covered functions; loaded src/evidence.ts, whose change is outside covered functions; loaded src/store.ts, whose change is outside covered functions
- test/unit/misc.test.ts: loaded src/cli.ts, whose change is outside covered functions; loaded src/evidence.ts, whose change is outside covered functions; loaded src/store.ts, whose change is outside covered functions
- test/unit/review.test.ts: loaded src/cli.ts, whose change is outside covered functions; loaded src/evidence.ts, whose change is outside covered functions; loaded src/store.ts, whose change is outside covered functions
- test/unit/sensor-contract.test.ts: loaded src/cli.ts, whose change is outside covered functions; loaded src/evidence.ts, whose change is outside covered functions; loaded src/store.ts, whose change is outside covered functions
- test/unit/store-github.test.ts: loaded src/cli.ts, whose change is outside covered functions; loaded src/evidence.ts, whose change is outside covered functions; loaded src/store.ts, whose change is outside covered functions

### Excluded tests

- None.

## Uncertainty

- test/e2e/cli.test.ts stayed selected because coverage was not collected.
- test/e2e/trust.test.ts stayed selected because coverage was not collected.

## Changed files

- src/cli.ts
- src/evidence.ts
- src/gate.ts
- src/store.ts
- test/unit/gate.test.ts

## Full-suite comparison

Full suite: failed in 63665 ms
Selected suite: failed in 59388 ms
Missed failures: 0

Comparison covers mapped node:test, Vitest, and Playwright files.
Time saving is recorded only. It is not a pass or fail on this harness.

## Suites discovered

- e2e: 3 test files
- property: 1 test files
- unit: 9 test files
