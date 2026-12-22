# CI Intelligence observation report

Repository: /tmp/verdikt-fail-head
Base: 349f4a007ec111fb7d91007bb1aa2f490388b256
Head: ce916af381d8b5cb67fc44831b63891a8521ba93
Mode: observation. The existing full suite remains mandatory.

## Selection

Selected: 14
Excluded: 63
Fallback: no

### Selected tests

- backend/test/backend.test.js: executed changed lines in backend/src/services/domain.js; executed changed lines in backend/src/services/releaseGate.js; executed changed lines in backend/src/services/releaseIdentity.js
- backend/test/bypassMerge.test.js: executed changed lines in backend/src/services/domain.js; executed changed lines in backend/src/services/releaseGate.js; executed changed lines in backend/src/services/releaseIdentity.js
- backend/test/certifiedGateSnapshot.test.js: the test file backend/test/certifiedGateSnapshot.test.js changed
- backend/test/gateEnforcement.test.js: executed changed lines in backend/src/services/domain.js; executed changed lines in backend/src/services/releaseGate.js; executed changed lines in backend/src/services/releaseIdentity.js
- backend/test/p0Fixes.test.js: executed changed lines in backend/src/services/domain.js
- backend/test/p1TransactionFixes.test.js: executed changed lines in backend/src/services/domain.js
- backend/test/prodIngestLock.test.js: executed changed lines in backend/src/services/domain.js
- backend/test/releaseBrief.integration.test.js: executed changed lines in backend/src/services/domain.js; executed changed lines in backend/src/services/releaseGate.js; executed changed lines in backend/src/services/releaseIdentity.js
- backend/test/releaseIdentity.test.js: executed changed lines in backend/src/services/releaseIdentity.js
- frontend/e2e/advanced-coverage.spec.js: Included because end-to-end coverage is unavailable.
- frontend/e2e/app.spec.js: Included because end-to-end coverage is unavailable.
- frontend/e2e/escalations.spec.js: Included because end-to-end coverage is unavailable.
- frontend/e2e/full-coverage.spec.js: Included because end-to-end coverage is unavailable.
- frontend/e2e/regression.spec.js: Included because end-to-end coverage is unavailable.

### Excluded tests

- backend/test/calibrationSuggestions.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/certificationSnapshotRetry.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/escalationSlaSweep.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/evidenceQuality.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/gateBlockers.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/githubReleaseClassification.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/integrationPullStatus.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/loopReadiness.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/observability.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/p3FailureSeams.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/p4Consistency.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/p5Polish.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/p7Backend.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/p8AuditCleanup.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/recommendationEngine.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/releaseBrief.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/releaseCallback.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/remediationDebt.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/routeHumanSessionGaps.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/safeJson.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/signalIngestIdempotency.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/signalReliability.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/signalSourcesPanel.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/thresholdScope.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/trustHardening.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/vcsFindings.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/vcsWriteback.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/app/main/appMainLogic.verdict.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/auth/session.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/components/release/dashboard/releaseDashboardUtils.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/apiBase.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/apiClient.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/apiErrorCopy.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/hydrationPool.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/loopReadinessUi.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/projectEnv.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/releaseAlignmentMeta.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/releaseConfidenceMeta.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/releaseDetailRefresh.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/releaseSourceLanes.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/releaseStatus.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/severityThresholds.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/signalProvenance.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/simulatorMandatorySignals.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/simulatorSignalDefinitions.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/thresholdBounds.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/thresholdLocalState.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/trendChart.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/verdictColors.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/verdiktMcp.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/workspacePrefs.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/workspaceResourceCache.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/workspaceSignalUi.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/pages/intelligence/alignmentTableCopy.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/pages/intelligence/panelLoad.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/pages/onboarding/onboardingUtils.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/pages/settings/workspace/settingsSaveTransforms.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/pages/settings/workspace/settingsWorkspaceModel.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/queries/invalidateWorkspace.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/queries/workspaceKeys.test.js: Did not execute the changed lines, and the change was not load-time only.
- mcp/src/client.test.js: Did not execute the changed lines, and the change was not load-time only.
- mcp/src/gateFormat.test.js: Did not execute the changed lines, and the change was not load-time only.
- mcp/src/session.test.js: Did not execute the changed lines, and the change was not load-time only.

## Uncertainty

- Playwright tests are not coverage-mapped in milestone one, so none of them are excluded.

## Changed files

- backend/src/services/domain.js
- backend/src/services/releaseGate.js
- backend/src/services/releaseIdentity.js
- backend/test/certifiedGateSnapshot.test.js

## Full-suite comparison

Full suite: failed in 205223 ms
Selected suite: failed in 96906 ms
Missed failures: 0

Comparison covers mapped node:test and Vitest files. Playwright was not executed.
Time saving is recorded only. It is not a pass or fail on this harness.

## Suites discovered

- backend: 36 test files
- frontend: 33 test files
- mcp: 3 test files
- e2e: 5 test files
