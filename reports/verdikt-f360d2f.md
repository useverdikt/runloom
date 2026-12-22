# CI Intelligence observation report

Repository: /tmp/verdikt
Base: 407bfa245b642c044a4aa55d147ecf920f452692
Head: f360d2f9646fb63a3e516c41a5754d483a27f4fb
Mode: observation. The existing full suite remains mandatory.

## Selection

Selected: 162
Excluded: 0
Fallback: yes

### Why fallback

- backend/migrations/postgres/054_production_evidence_envelope.sql is outside the mapped source and test set.
- backend/src/database/productionEnvelopeSchema.js is new, so no base coverage exists for it.
- backend/src/lib/productionEvidenceEnvelope.js is new, so no base coverage exists for it.
- frontend/src/pages/intelligence/panels/ProductionHealthPanel.jsx has no collected coverage.
- supabase/migrations/20261220000001_production_evidence_envelope.sql is outside the mapped source and test set.

### Selected tests

- backend/test/adversarialCertification.test.js: Included because selection fell back to the full suite.
- backend/test/aiClientTimeout.test.js: Included because selection fell back to the full suite.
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
- backend/test/api.requestValidation.test.js: Included because selection fell back to the full suite.
- backend/test/api.signalDefinitions.test.js: Included because selection fell back to the full suite.
- backend/test/apiErrorContractUsage.test.js: Included because selection fell back to the full suite.
- backend/test/auditChainDag.test.js: Included because selection fell back to the full suite.
- backend/test/authzIsolation.test.js: Included because selection fell back to the full suite.
- backend/test/bypassMerge.test.js: Included because selection fell back to the full suite.
- backend/test/calibrationSuggestions.test.js: Included because selection fell back to the full suite.
- backend/test/certSignerKeyVersion.test.js: Included because selection fell back to the full suite.
- backend/test/certificationSnapshotRetry.test.js: Included because selection fell back to the full suite.
- backend/test/certifiedGateSnapshot.test.js: Included because selection fell back to the full suite.
- backend/test/collectionSweep.test.js: Included because selection fell back to the full suite.
- backend/test/collectionSweepClaims.test.js: Included because selection fell back to the full suite.
- backend/test/emailHttp.test.js: Included because selection fell back to the full suite.
- backend/test/escalationSlaSweep.test.js: Included because selection fell back to the full suite.
- backend/test/evidenceIndependence.test.js: Included because selection fell back to the full suite.
- backend/test/evidenceQuality.test.js: Included because selection fell back to the full suite.
- backend/test/gateActionTransitions.test.js: Included because selection fell back to the full suite.
- backend/test/gateAudit.test.js: Included because selection fell back to the full suite.
- backend/test/gateBlockers.test.js: Included because selection fell back to the full suite.
- backend/test/gateContext.test.js: Included because selection fell back to the full suite.
- backend/test/gateEnforcement.test.js: Included because selection fell back to the full suite.
- backend/test/githubReleaseClassification.test.js: Included because selection fell back to the full suite.
- backend/test/historicalBugs.property.test.js: Included because selection fell back to the full suite.
- backend/test/integrationPullStatus.test.js: Included because selection fell back to the full suite.
- backend/test/invariants.formal.test.js: Included because selection fell back to the full suite.
- backend/test/lifecycleTransitions.test.js: Included because selection fell back to the full suite.
- backend/test/loopReadiness.test.js: Included because selection fell back to the full suite.
- backend/test/minorStateDefects.test.js: Included because selection fell back to the full suite.
- backend/test/observability.test.js: Included because selection fell back to the full suite.
- backend/test/outboundEffectLegacyObservation.test.js: Included because selection fell back to the full suite.
- backend/test/outboundEffectOutbox.test.js: Included because selection fell back to the full suite.
- backend/test/outboundEffectOverride.test.js: Included because selection fell back to the full suite.
- backend/test/outboundEffectReadiness.test.js: Included because selection fell back to the full suite.
- backend/test/outboundEffectShadowWorker.test.js: Included because selection fell back to the full suite.
- backend/test/outboundEffectSweep.test.js: Included because selection fell back to the full suite.
- backend/test/outboundHttp.test.js: Included because selection fell back to the full suite.
- backend/test/outboxDeliveryGuarantees.test.js: Included because selection fell back to the full suite.
- backend/test/p0Fixes.test.js: Included because selection fell back to the full suite.
- backend/test/p1TransactionFixes.test.js: Included because selection fell back to the full suite.
- backend/test/p3FailureSeams.test.js: Included because selection fell back to the full suite.
- backend/test/p4Consistency.test.js: Included because selection fell back to the full suite.
- backend/test/p5Polish.test.js: Included because selection fell back to the full suite.
- backend/test/p7Backend.test.js: Included because selection fell back to the full suite.
- backend/test/p8AuditCleanup.test.js: Included because selection fell back to the full suite.
- backend/test/prodIngestLock.test.js: Included because selection fell back to the full suite.
- backend/test/productionEvidenceEnvelope.test.js: Included because selection fell back to the full suite.
- backend/test/productionObservationContract.test.js: Included because selection fell back to the full suite.
- backend/test/productionOutcomeIntegrity.test.js: Included because selection fell back to the full suite.
- backend/test/provenance.test.js: Included because selection fell back to the full suite.
- backend/test/rateLimit.test.js: Included because selection fell back to the full suite.
- backend/test/recommendationEngine.test.js: Included because selection fell back to the full suite.
- backend/test/releaseBrief.integration.test.js: Included because selection fell back to the full suite.
- backend/test/releaseBrief.test.js: Included because selection fell back to the full suite.
- backend/test/releaseCallback.test.js: Included because selection fell back to the full suite.
- backend/test/releaseGateFailedSignals.test.js: Included because selection fell back to the full suite.
- backend/test/releaseIdentity.test.js: Included because selection fell back to the full suite.
- backend/test/releaseIdentityCanonical.test.js: Included because selection fell back to the full suite.
- backend/test/remediationDebt.test.js: Included because selection fell back to the full suite.
- backend/test/requestValidation.test.js: Included because selection fell back to the full suite.
- backend/test/resolveGateEvidence.test.js: Included because selection fell back to the full suite.
- backend/test/riskAdaptiveSignals.test.js: Included because selection fell back to the full suite.
- backend/test/routeAuthAudit.test.js: Included because selection fell back to the full suite.
- backend/test/routeHumanSessionGaps.test.js: Included because selection fell back to the full suite.
- backend/test/runMigrations.test.js: Included because selection fell back to the full suite.
- backend/test/safeJson.test.js: Included because selection fell back to the full suite.
- backend/test/secureConfig.test.js: Included because selection fell back to the full suite.
- backend/test/securityContractMappers.test.js: Included because selection fell back to the full suite.
- backend/test/signalIngestIdempotency.test.js: Included because selection fell back to the full suite.
- backend/test/signalIngestUnified.test.js: Included because selection fell back to the full suite.
- backend/test/signalReliability.test.js: Included because selection fell back to the full suite.
- backend/test/signalSourcesPanel.test.js: Included because selection fell back to the full suite.
- backend/test/sseCrossReplica.test.js: Included because selection fell back to the full suite.
- backend/test/startupMode.test.js: Included because selection fell back to the full suite.
- backend/test/stateMachineTransitions.test.js: Included because selection fell back to the full suite.
- backend/test/sweepGuarantees.test.js: Included because selection fell back to the full suite.
- backend/test/thresholdScope.test.js: Included because selection fell back to the full suite.
- backend/test/trustHardening.test.js: Included because selection fell back to the full suite.
- backend/test/unit.apiError.test.js: Included because selection fell back to the full suite.
- backend/test/unit.auditExport.test.js: Included because selection fell back to the full suite.
- backend/test/unit.auditIntegrityCheck.test.js: Included because selection fell back to the full suite.
- backend/test/unit.authLogin.test.js: Included because selection fell back to the full suite.
- backend/test/unit.certSignerEd25519.test.js: Included because selection fell back to the full suite.
- backend/test/unit.csrf.test.js: Included because selection fell back to the full suite.
- backend/test/unit.falseCertificationRate.test.js: Included because selection fell back to the full suite.
- backend/test/unit.independentVerify.test.js: Included because selection fell back to the full suite.
- backend/test/unit.intelligence.test.js: Included because selection fell back to the full suite.
- backend/test/unit.pgSsl.test.js: Included because selection fell back to the full suite.
- backend/test/unit.releaseRevoke.test.js: Included because selection fell back to the full suite.
- backend/test/unit.verdict.test.js: Included because selection fell back to the full suite.
- backend/test/unit.webhooks.test.js: Included because selection fell back to the full suite.
- backend/test/vcsFindings.test.js: Included because selection fell back to the full suite.
- backend/test/vcsMonitorFailure.test.js: Included because selection fell back to the full suite.
- backend/test/vcsMonitorSweepClaims.test.js: Included because selection fell back to the full suite.
- backend/test/vcsMonitoringRepair.test.js: Included because selection fell back to the full suite.
- backend/test/vcsWriteback.test.js: Included because selection fell back to the full suite.
- backend/test/verdictMath.test.js: Included because selection fell back to the full suite.
- backend/test/worker.test.js: Included because selection fell back to the full suite.
- frontend/src/app/main/appMainLogic.roles.test.js: Included because selection fell back to the full suite.
- frontend/src/app/main/appMainLogic.verdict.test.js: Included because selection fell back to the full suite.
- frontend/src/auth/session.test.js: Included because selection fell back to the full suite.
- frontend/src/components/release/dashboard/releaseDashboardUtils.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/apiBase.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/apiClient.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/apiErrorCopy.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/auditIntegrityDisplay.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/loopReadinessUi.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/projectEnv.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/publicCertLinks.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/recommendedPack.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/releaseAlignmentMeta.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/releaseBriefApi.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/releaseDetailRefresh.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/releaseFocusQuery.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/releaseSourceLanes.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/releaseStatus.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/serverVerdict.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/severityThresholds.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/signalProvenance.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/simulatorMandatorySignals.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/simulatorSignalDefinitions.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/thresholdBounds.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/thresholdLocalState.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/trendChart.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/trustSurface.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/verdictColors.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/verdiktMcp.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/workspacePrefs.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/workspaceResourceCache.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/workspaceSetupChecklist.test.js: Included because selection fell back to the full suite.
- frontend/src/lib/workspaceSignalUi.test.js: Included because selection fell back to the full suite.
- frontend/src/pages/intelligence/alignmentTableCopy.test.js: Included because selection fell back to the full suite.
- frontend/src/pages/intelligence/panelLoad.test.js: Included because selection fell back to the full suite.
- frontend/src/pages/onboarding/onboardingUtils.test.js: Included because selection fell back to the full suite.
- frontend/src/pages/settings/workspace/settingsSaveTransforms.test.js: Included because selection fell back to the full suite.
- frontend/src/pages/settings/workspace/settingsWorkspaceModel.test.js: Included because selection fell back to the full suite.
- frontend/src/queries/invalidateWorkspace.test.js: Included because selection fell back to the full suite.
- frontend/src/queries/useReleaseDetailQuery.test.js: Included because selection fell back to the full suite.
- frontend/src/queries/useReleaseSummaryQueries.test.js: Included because selection fell back to the full suite.
- frontend/src/queries/workspaceKeys.test.js: Included because selection fell back to the full suite.
- mcp/src/client.test.js: Included because selection fell back to the full suite.
- mcp/src/gateFormat.test.js: Included because selection fell back to the full suite.
- mcp/src/session.test.js: Included because selection fell back to the full suite.
- frontend/e2e/advanced-coverage.spec.js: Included because selection fell back to the full suite.
- frontend/e2e/app.spec.js: Included because selection fell back to the full suite.
- frontend/e2e/cert-gate-smoke.spec.js: Included because selection fell back to the full suite.
- frontend/e2e/escalations.spec.js: Included because selection fell back to the full suite.
- frontend/e2e/full-coverage.spec.js: Included because selection fell back to the full suite.
- frontend/e2e/regression.spec.js: Included because selection fell back to the full suite.

### Excluded tests

- None.

## Uncertainty

- Playwright tests are not coverage-mapped in milestone one, so none of them are excluded.
- Unmapped change: backend/migrations/postgres/054_production_evidence_envelope.sql
- Unmapped change: backend/src/database/productionEnvelopeSchema.js
- Unmapped change: backend/src/lib/productionEvidenceEnvelope.js
- Unmapped change: frontend/src/pages/intelligence/panels/ProductionHealthPanel.jsx
- Unmapped change: supabase/migrations/20261220000001_production_evidence_envelope.sql

## Changed files

- backend/README.md
- backend/migrations/postgres/054_production_evidence_envelope.sql
- backend/src/database/index.js
- backend/src/database/productionEnvelopeSchema.js
- backend/src/lib/productionEvidenceEnvelope.js
- backend/src/middleware/auth.js
- backend/src/routes/releases/production.js
- backend/src/services/productionFeedback.js
- backend/src/services/productionOutcomeRecalculation.js
- backend/src/services/vcsMonitor.js
- backend/test/productionEvidenceEnvelope.test.js
- backend/test/productionOutcomeIntegrity.test.js
- frontend/src/pages/intelligence/panels/ProductionHealthPanel.jsx
- supabase/migrations/20261220000001_production_evidence_envelope.sql

## Suites discovered

- backend: 111 test files
- frontend: 42 test files
- mcp: 3 test files
- e2e: 6 test files
