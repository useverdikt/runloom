# CI Intelligence observation report

Repository: /tmp/vd-122
Base: b06b829d96199877ea6cc4db7d0ff5b31e552d40
Head: 12258d427f6d32a63c29f4178b3d3e0cb8eb6b01
Mode: observation. The existing full suite remains mandatory.

## Selection

Selected: 71
Excluded: 0
Fallback: yes

### Why fallback

- frontend/src/components/app/views/TrendView.jsx has no collected coverage.

### Selected tests

- backend/test/backend.test.js: Included because selection fell back to the full suite.
- backend/test/bypassMerge.test.js: Included because selection fell back to the full suite.
- backend/test/calibrationSuggestions.test.js: Included because selection fell back to the full suite.
- backend/test/evidenceQuality.test.js: Included because selection fell back to the full suite.
- backend/test/gateBlockers.test.js: Included because selection fell back to the full suite.
- backend/test/gateEnforcement.test.js: Included because selection fell back to the full suite.
- backend/test/githubReleaseClassification.test.js: Included because selection fell back to the full suite.
- backend/test/integrationPullStatus.test.js: Included because selection fell back to the full suite.
- backend/test/loopReadiness.test.js: Included because selection fell back to the full suite.
- backend/test/p0Fixes.test.js: Included because selection fell back to the full suite.
- backend/test/p1TransactionFixes.test.js: Included because selection fell back to the full suite.
- backend/test/p3FailureSeams.test.js: Included because selection fell back to the full suite.
- backend/test/p4Consistency.test.js: Included because selection fell back to the full suite.
- backend/test/p5Polish.test.js: Included because selection fell back to the full suite.
- backend/test/p7Backend.test.js: Included because selection fell back to the full suite.
- backend/test/p8AuditCleanup.test.js: Included because selection fell back to the full suite.
- backend/test/p9Backend.test.js: Included because selection fell back to the full suite.
- backend/test/prodIngestLock.test.js: Included because selection fell back to the full suite.
- backend/test/recommendationEngine.test.js: Included because selection fell back to the full suite.
- backend/test/releaseBrief.integration.test.js: Included because selection fell back to the full suite.
- backend/test/releaseBrief.test.js: Included because selection fell back to the full suite.
- backend/test/releaseCallback.test.js: Included because selection fell back to the full suite.
- backend/test/releaseIdentity.test.js: Included because selection fell back to the full suite.
- backend/test/remediationDebt.test.js: Included because selection fell back to the full suite.
- backend/test/safeJson.test.js: Included because selection fell back to the full suite.
- backend/test/signalIngestIdempotency.test.js: Included because selection fell back to the full suite.
- backend/test/signalReliability.test.js: Included because selection fell back to the full suite.
- backend/test/signalSourcesPanel.test.js: Included because selection fell back to the full suite.
- backend/test/thresholdScope.test.js: Included because selection fell back to the full suite.
- backend/test/trustHardening.test.js: Included because selection fell back to the full suite.
- backend/test/vcsFindings.test.js: Included because selection fell back to the full suite.
- backend/test/vcsWriteback.test.js: Included because selection fell back to the full suite.
- frontend/src/app/main/appMainLogic.verdict.test.js: Included because selection fell back to the full suite.
- frontend/src/auth/session.test.js: Included because selection fell back to the full suite.
- frontend/src/components/release/dashboard/releaseDashboardUtils.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/apiBase.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/apiErrorCopy.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/hydrationPool.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/loopReadinessUi.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/projectEnv.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/releaseAlignmentMeta.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/releaseConfidenceMeta.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/releaseDetailRefresh.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/releaseSourceLanes.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/releaseStatus.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/severityThresholds.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/signalProvenance.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/simulatorMandatorySignals.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/simulatorSignalDefinitions.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/thresholdBounds.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/trendChart.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/verdictColors.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/verdiktMcp.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/workspacePrefs.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/workspaceResourceCache.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/workspaceSignalUi.test.js: Included because selection fell back to the full suite.
- frontend/src/pages/intelligence/alignmentTableCopy.test.js: Included because selection fell back to the full suite.
- frontend/src/pages/intelligence/panelLoad.test.js: Included because selection fell back to the full suite.
- frontend/src/pages/onboarding/onboardingUtils.test.js: Included because selection fell back to the full suite.
- frontend/src/pages/settings/workspace/settingsSaveTransforms.test.js: Included because selection fell back to the full suite.
- frontend/src/pages/settings/workspace/settingsWorkspaceModel.test.js: Included because selection fell back to the full suite.
- frontend/src/queries/invalidateWorkspace.test.js: Included because selection fell back to the full suite.
- frontend/src/queries/workspaceKeys.test.js: Included because selection fell back to the full suite.
- mcp/src/client.test.js: Included because selection fell back to the full suite.
- mcp/src/gateFormat.test.js: Included because selection fell back to the full suite.
- mcp/src/session.test.js: Included because selection fell back to the full suite.
- frontend/e2e/advanced-coverage.spec.js: Included because selection fell back to the full suite.
- frontend/e2e/app.spec.js: Included because selection fell back to the full suite.
- frontend/e2e/escalations.spec.js: Included because selection fell back to the full suite.
- frontend/e2e/full-coverage.spec.js: Included because selection fell back to the full suite.
- frontend/e2e/regression.spec.js: Included because selection fell back to the full suite.

### Excluded tests

- None.

## Uncertainty

- frontend/src/lib/trendChart.test.js stayed selected because coverage was not collected.
- Unmapped change: frontend/src/components/app/views/TrendView.jsx

## Changed files

- frontend/src/components/app/views/TrendView.jsx
- frontend/src/lib/hydrationPool.js
- frontend/src/lib/releaseDetailRefresh.js
- frontend/src/lib/releaseDetailRefresh.test.js
- frontend/src/lib/trendChart.js
- frontend/src/lib/trendChart.test.js

## Full-suite comparison

Full suite: failed in 198513 ms
Selected suite: failed in 198513 ms
Missed failures: 0

Comparison covers mapped node:test, Vitest, and Playwright files.
Time saving is recorded only. It is not a pass or fail on this harness.

## Suites discovered

- backend: 32 test files
- frontend: 31 test files
- mcp: 3 test files
- e2e: 5 test files
