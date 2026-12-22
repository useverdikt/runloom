# Proofline suitability assessment

Proofline was assessed before it was used as a Runloom test subject. Products stay independent. This assessment does not make Proofline part of Runloom, and it does not make Runloom part of Proofline.

## What was checked

- Repository: `useverdikt/proofline`, local clone at `ba0f4a5`
- History: 8 commits, from `3111320` to `ba0f4a5`, dated 20 December 2026
- CI: no GitHub Actions workflow in the repository
- Change review: no pull-request CI history to replay
- Layout: TypeScript, Vitest, `src/`, `test/unit`, `test/property`, `test/e2e`
- End-to-end tests are Vitest CLI tests, not Playwright

## Suitability

Proofline is suitable only as a local observation subject.

It is not suitable for historical CI failure replay. There is no Actions history, no failing CI run, and no pull request against which a miss can be measured.

It is suitable for a local check that Runloom can discover a TypeScript Vitest suite, collect coverage, and compare a selected run with the full discovered suite.

## Local suite condition

The current head is not a green local suite in this environment.

- `npm test` after `npm ci` failed end-to-end files because `dist/cli.js` was missing. After `npm run build`, one end-to-end test still failed: `test/e2e/api-pack.test.ts`. A login shell in that test reported an nvm warning about `npm_config_prefix`.
- `test/unit/pilot-notes.test.ts` failed because the written `SESSION.md` template leaves `seed:` empty, while the test expects `seed: 20261212`.

An earlier commit, `c5985b3`, was used for the local observation instead. Its parent, `e6c278d`, still failed two end-to-end files locally: `test/e2e/cli.test.ts` and `test/e2e/trust.test.ts`.

Coverage collection needs `@vitest/coverage-v8`, which is not a Proofline dependency. That package was installed only in the local harness checkout.

## Decision

Use Proofline only for local observation, and only after recording this assessment. Do not treat a Proofline run as historical CI evidence. Do not change Proofline to make the harness pass.

The local observation of `c5985b3` is recorded in `reports/proofline-c5985b3.md` and `reports/RESULTS.md`.
