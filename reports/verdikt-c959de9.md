# CI Intelligence observation report

Repository: /tmp/vd-c959
Base: 1325eb20b68ad8e05a33b3f978e945135a8998fc
Head: c959de928e1df552ca96e9e99dc059f08868a96d
Mode: observation. The existing full suite remains mandatory.

## Selection

Selected: 100
Excluded: 0
Fallback: yes

### Why fallback

- backend/src/lib/apiError.js is new, so no base coverage exists for it.

### Selected tests

- backend/test/api.agentic.test.js: Included because selection fell back to the full suite.
- backend/test/api.auth.test.js: Included because selection fell back to the full suite.
- backend/test/api.authMembers.test.js: Included because selection fell back to the full suite.
- backend/test/api.calibration.test.js: Included because selection fell back to the full suite.
- backend/test/api.calibrationE2E.test.js: Included because selection fell back to the full suite.
- backend/test/api.escalation.test.js: Included because selection fell back to the full suite.
- backend/test/api.gateIdentity.test.js: Included because selection fell back to the full suite.
- backend/test/api.ingest.test.js: Included because selection fell back to the full suite.
- backend/test/api.integrationReadiness.test.js: Included because selection fell back to the full suite.
- backend/test/api.postVerdictEffects.test.js: Included because selection fell back to the full suite.
- backend/test/api.publicCert.test.js: Included because selection fell back to the full suite.
- backend/test/api.releases.test.js: Included because selection fell back to the full suite.
- backend/test/api.signalDefinitions.test.js: Included because selection fell back to the full suite.
- backend/test/apiErrorContractUsage.test.js: Included because selection fell back to the full suite.
- backend/test/bypassMerge.test.js: Included because selection fell back to the full suite.
- backend/test/calibrationSuggestions.test.js: Included because selection fell back to the full suite.
- backend/test/certificationSnapshotRetry.test.js: Included because selection fell back to the full suite.
- backend/test/certifiedGateSnapshot.test.js: Included because selection fell back to the full suite.
- backend/test/escalationSlaSweep.test.js: Included because selection fell back to the full suite.
- backend/test/evidenceQuality.test.js: Included because selection fell back to the full suite.
- backend/test/gateBlockers.test.js: Included because selection fell back to the full suite.
- backend/test/gateContext.test.js: Included because selection fell back to the full suite.
- backend/test/gateEnforcement.test.js: Included because selection fell back to the full suite.
- backend/test/githubReleaseClassification.test.js: Included because selection fell back to the full suite.
- backend/test/integrationPullStatus.test.js: Included because selection fell back to the full suite.
- backend/test/loopReadiness.test.js: Included because selection fell back to the full suite.
- backend/test/observability.test.js: Included because selection fell back to the full suite.
- backend/test/p0Fixes.test.js: Included because selection fell back to the full suite.
- backend/test/p1TransactionFixes.test.js: Included because selection fell back to the full suite.
- backend/test/p3FailureSeams.test.js: Included because selection fell back to the full suite.
- backend/test/p4Consistency.test.js: Included because selection fell back to the full suite.
- backend/test/p5Polish.test.js: Included because selection fell back to the full suite.
- backend/test/p7Backend.test.js: Included because selection fell back to the full suite.
- backend/test/p8AuditCleanup.test.js: Included because selection fell back to the full suite.
- backend/test/prodIngestLock.test.js: Included because selection fell back to the full suite.
- backend/test/rateLimit.test.js: Included because selection fell back to the full suite.
- backend/test/recommendationEngine.test.js: Included because selection fell back to the full suite.
- backend/test/releaseBrief.integration.test.js: Included because selection fell back to the full suite.
- backend/test/releaseBrief.test.js: Included because selection fell back to the full suite.
- backend/test/releaseCallback.test.js: Included because selection fell back to the full suite.
- backend/test/releaseIdentity.test.js: Included because selection fell back to the full suite.
- backend/test/remediationDebt.test.js: Included because selection fell back to the full suite.
- backend/test/routeAuthAudit.test.js: Included because selection fell back to the full suite.
- backend/test/routeHumanSessionGaps.test.js: Included because selection fell back to the full suite.
- backend/test/safeJson.test.js: Included because selection fell back to the full suite.
- backend/test/signalIngestIdempotency.test.js: Included because selection fell back to the full suite.
- backend/test/signalReliability.test.js: Included because selection fell back to the full suite.
- backend/test/signalSourcesPanel.test.js: Included because selection fell back to the full suite.
- backend/test/sseCrossReplica.test.js: Included because selection fell back to the full suite.
- backend/test/startupMode.test.js: Included because selection fell back to the full suite.
- backend/test/thresholdScope.test.js: Included because selection fell back to the full suite.
- backend/test/trustHardening.test.js: Included because selection fell back to the full suite.
- backend/test/unit.apiError.test.js: Included because selection fell back to the full suite.
- backend/test/unit.intelligence.test.js: Included because selection fell back to the full suite.
- backend/test/unit.verdict.test.js: Included because selection fell back to the full suite.
- backend/test/unit.webhooks.test.js: Included because selection fell back to the full suite.
- backend/test/vcsFindings.test.js: Included because selection fell back to the full suite.
- backend/test/vcsWriteback.test.js: Included because selection fell back to the full suite.
- backend/test/worker.test.js: Included because selection fell back to the full suite.
- frontend/src/app/main/appMainLogic.verdict.test.js: Included because selection fell back to the full suite.
- frontend/src/auth/session.test.js: Included because selection fell back to the full suite.
- frontend/src/components/release/dashboard/releaseDashboardUtils.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/apiBase.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/apiClient.test.js: Included because selection fell back to the full suite.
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
- frontend/src/lib/thresholdLocalState.test.js: Included because selection fell back to the full suite.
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

- backend/test/apiErrorContractUsage.test.js stayed selected because coverage was not collected.
- backend/test/unit.apiError.test.js stayed selected because coverage was not collected.
- Unmapped change: backend/src/lib/apiError.js

## Changed files

- backend/src/lib/apiError.js
- backend/src/middleware/auth.js
- backend/src/middleware/csrf.js
- backend/src/middleware/errorHandler.js
- backend/src/middleware/rateLimit.js
- backend/src/routes/auth.js
- backend/src/routes/deps.js
- backend/src/routes/publicCert.js
- backend/src/routes/releases.js
- backend/src/routes/webhooks.js
- backend/src/routes/workspaces/agentSessions.js
- backend/src/routes/workspaces/apiKeys.js
- backend/src/routes/workspaces/escalations.js
- backend/src/routes/workspaces/gate.js
- backend/src/routes/workspaces/github.js
- backend/src/routes/workspaces/integrations.js
- backend/src/routes/workspaces/members.js
- backend/src/routes/workspaces/policies.js
- backend/src/routes/workspaces/signalDefinitions.js
- backend/src/routes/workspaces/thresholds.js
- backend/src/routes/workspaces/workspaceReleases.js
- backend/test/api.auth.test.js
- backend/test/apiErrorContractUsage.test.js
- backend/test/prodIngestLock.test.js
- backend/test/remediationDebt.test.js
- backend/test/routeHumanSessionGaps.test.js
- backend/test/unit.apiError.test.js
- frontend/src/lib/apiClient.js
- frontend/src/lib/apiClient.test.js
- mcp/src/client.js

## Full-suite comparison

Full suite: failed in 480583 ms
Selected suite: failed in 480583 ms
Missed failures: 0

Comparison covers mapped node:test, Vitest, and Playwright files.
Time saving is recorded only. It is not a pass or fail on this harness.

## Suites discovered

- backend: 59 test files
- frontend: 33 test files
- mcp: 3 test files
- e2e: 5 test files
