# CI Intelligence observation report

Repository: /tmp/vd-df52
Base: 2cefd12adf8689833af0b0a49e40e2def61e0c6b
Head: df52d0607873c4143fc75ddbe3f64d5490128dbe
Mode: observation. The existing full suite remains mandatory.

## Selection

Selected: 6
Excluded: 144
Fallback: no

### Selected tests

- frontend/src/lib/apiClient.test.js: the test file frontend/src/lib/apiClient.test.js changed
- frontend/src/pages/settings/workspace/settingsSaveTransforms.test.js: the test file frontend/src/pages/settings/workspace/settingsSaveTransforms.test.js changed
- frontend/e2e/advanced-coverage.spec.js: Included because coverage collection failed for this test.
- frontend/e2e/app.spec.js: Included because coverage collection failed for this test.
- frontend/e2e/cert-gate-smoke.spec.js: Included because coverage collection failed for this test.
- frontend/e2e/regression.spec.js: the test file frontend/e2e/regression.spec.js changed

### Excluded tests

- backend/test/aiClientTimeout.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/api.agentic.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/api.auth.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/api.authMembers.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/api.calibration.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/api.calibrationE2E.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/api.escalation.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/api.gateIdentity.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/api.ingest.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/api.integrationReadiness.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/api.postVerdictEffects.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/api.publicCert.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/api.releases.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/api.requestValidation.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/api.signalDefinitions.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/apiErrorContractUsage.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/authzIsolation.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/bypassMerge.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/calibrationSuggestions.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/certSignerKeyVersion.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/certificationSnapshotRetry.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/certifiedGateSnapshot.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/collectionSweep.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/collectionSweepClaims.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/emailHttp.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/escalationSlaSweep.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/evidenceQuality.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/gateActionTransitions.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/gateAudit.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/gateBlockers.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/gateContext.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/gateEnforcement.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/githubReleaseClassification.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/integrationPullStatus.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/lifecycleTransitions.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/loopReadiness.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/minorStateDefects.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/observability.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/outboundEffectLegacyObservation.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/outboundEffectOutbox.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/outboundEffectOverride.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/outboundEffectReadiness.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/outboundEffectShadowWorker.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/outboundEffectSweep.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/outboundHttp.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/outboxDeliveryGuarantees.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/p0Fixes.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/p1TransactionFixes.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/p3FailureSeams.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/p4Consistency.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/p5Polish.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/p7Backend.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/p8AuditCleanup.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/prodIngestLock.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/rateLimit.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/recommendationEngine.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/releaseBrief.integration.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/releaseBrief.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/releaseCallback.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/releaseGateFailedSignals.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/releaseIdentity.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/releaseIdentityCanonical.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/remediationDebt.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/requestValidation.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/resolveGateEvidence.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/routeAuthAudit.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/routeHumanSessionGaps.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/runMigrations.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/safeJson.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/secureConfig.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/signalIngestIdempotency.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/signalIngestUnified.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/signalReliability.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/signalSourcesPanel.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/sseCrossReplica.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/startupMode.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/stateMachineTransitions.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/sweepGuarantees.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/thresholdScope.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/trustHardening.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/unit.apiError.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/unit.auditExport.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/unit.auditIntegrityCheck.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/unit.authLogin.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/unit.certSignerEd25519.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/unit.csrf.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/unit.falseCertificationRate.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/unit.independentVerify.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/unit.intelligence.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/unit.pgSsl.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/unit.releaseRevoke.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/unit.verdict.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/unit.webhooks.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/vcsFindings.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/vcsMonitorFailure.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/vcsMonitorSweepClaims.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/vcsMonitoringRepair.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/vcsWriteback.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/verdictMath.test.js: Did not execute the changed lines, and the change was not load-time only.
- backend/test/worker.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/app/main/appMainLogic.roles.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/app/main/appMainLogic.verdict.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/auth/session.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/components/release/dashboard/releaseDashboardUtils.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/apiBase.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/apiErrorCopy.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/loopReadinessUi.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/projectEnv.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/publicCertLinks.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/recommendedPack.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/releaseAlignmentMeta.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/releaseBriefApi.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/releaseDetailRefresh.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/releaseFocusQuery.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/releaseSourceLanes.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/releaseStatus.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/serverVerdict.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/severityThresholds.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/signalProvenance.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/simulatorMandatorySignals.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/simulatorSignalDefinitions.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/thresholdBounds.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/thresholdLocalState.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/trendChart.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/trustSurface.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/verdictColors.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/verdiktMcp.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/workspacePrefs.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/workspaceResourceCache.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/workspaceSetupChecklist.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/lib/workspaceSignalUi.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/pages/intelligence/alignmentTableCopy.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/pages/intelligence/panelLoad.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/pages/onboarding/onboardingUtils.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/pages/settings/workspace/settingsWorkspaceModel.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/queries/invalidateWorkspace.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/queries/useReleaseDetailQuery.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/queries/useReleaseSummaryQueries.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/src/queries/workspaceKeys.test.js: Did not execute the changed lines, and the change was not load-time only.
- mcp/src/client.test.js: Did not execute the changed lines, and the change was not load-time only.
- mcp/src/gateFormat.test.js: Did not execute the changed lines, and the change was not load-time only.
- mcp/src/session.test.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/e2e/escalations.spec.js: Did not execute the changed lines, and the change was not load-time only.
- frontend/e2e/full-coverage.spec.js: Did not execute the changed lines, and the change was not load-time only.

## Uncertainty

- frontend/e2e/advanced-coverage.spec.js stayed selected because coverage was not collected.
- frontend/e2e/app.spec.js stayed selected because coverage was not collected.
- frontend/e2e/cert-gate-smoke.spec.js stayed selected because coverage was not collected.

## Changed files

- frontend/e2e/app.spec.js
- frontend/e2e/cert-gate-smoke.spec.js
- frontend/e2e/regression.spec.js
- frontend/src/lib/apiClient.test.js
- frontend/src/pages/settings/workspace/settingsSaveTransforms.test.js

## Full-suite comparison

Full suite: failed in 666380 ms
Selected suite: failed in 38099 ms
Missed failures: 0

Comparison covers mapped node:test, Vitest, and Playwright files.
Time saving is recorded only. It is not a pass or fail on this harness.

## Suites discovered

- backend: 100 test files
- frontend: 41 test files
- mcp: 3 test files
- e2e: 6 test files
