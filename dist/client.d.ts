/**
 * DocVerify JavaScript/TypeScript SDK client.
 *
 * Sprint 5, Story 5.2.3, Tasks T-159 through T-163
 *
 * Usage:
 *   import { DocVerifyClient } from "docverify";
 *
 *   const client = new DocVerifyClient({ apiKey: "dv_..." });
 *   const result = await client.verify({
 *     source: "The contract term is 24 months.",
 *     ai_output: "The contract term is 36 months.",
 *     domain: "legal",
 *   });
 *   console.log(result.verdict); // "MAJOR_ISSUES"
 */
import type { AbTest, AbTestListResponse, AdapterCreateResponse, AdapterDeleteResponse, AdapterResponse, AddClaimAnnotationParams, AddClaimTagParams, AddMemberParams, AlertHistoryResponse, AlertListResponse, AlertRule, AlertRuleParams, AnalyticsParams, AnalyticsResponse, AuditLogParams, AuditLogResponse, BatchVerificationResponse, BatchVerifyParams, CacheConfig, CacheStats, ClaimAnnotationListResponse, ClaimTagListResponse, CompareParams, CompareResponse, ComplianceReport, ComplianceStatus, CreateAbTestParams, CreateAdapterParams, CreateModelVersionParams, CreateNamespaceParams, CreateSnapshotParams, CreateTeamParams, CreateTemplateParams, DashboardStats, DeadLetterListResponse, DeadLetterReplayResponse, DiagnosticsResponse, DocVerifyClientOptions, ExplanationResponse, ExportParams, FeedbackItem, FeedbackResponse, ForecastParams, ForecastResponse, GetFeedbackParams, HealthResponse, IpAllowlistResponse, JobListResponse, JobResponse, JobSubmitParams, LanguageConfig, LanguageDetectResponse, LanguageListResponse, ModelVersion, ModelVersionListResponse, Namespace, NamespaceListResponse, PerformanceAnalyticsParams, PerformanceAnalyticsResponse, Policy, PolicyCreateParams, PolicyListResponse, PolicyUpdateParams, RetentionApplyResponse, RetentionPolicy, RotateKeyResponse, ScopesResponse, SearchClaimsParams, SearchClaimsResponse, SearchVerificationsParams, SearchVerificationsResponse, SecurityConfig, SecurityHeadersResponse, SetCacheConfigParams, SetIpAllowlistParams, SetLanguageConfigParams, SetRetentionParams, SetSecurityConfigParams, SnapshotDiffParams, SnapshotDiffResponse, SnapshotListResponse, SnapshotSummary, SSEEvent, SubmitFeedbackParams, Team, TeamListResponse, Template, TemplateListResponse, TeamMember, TeamMemberListResponse, TrendsParams, TrendsResponse, UpdateScopesParams, VerificationProfile, VerificationResponse, VerifyOptions, VerifyStreamParams, VerifyWithTemplateParams, WebhookDeleteResponse, WebhookDeliveryListResponse, WebhookListResponse, WebhookRetryResponse, WebhookStats, WebhookSubscribeParams, SetStatusParams, StatusResponse, AddSignOffParams, SignOff, SignOffListResponse, CostEstimateParams, CostEstimateResponse, CostSummaryResponse, CreateBudgetParams, Budget, BudgetListResponse, QualityAnalyticsResponse, QualityByDomainResponse, ClaimAnalyticsResponse, RecommendationsResponse, SetBaselineParams, DriftBaseline, DriftAnalysisResponse, AnomaliesResponse, HealthScoreResponse, ProvenanceResponse, GdprExportResponse, GdprForgetResponse, CertificationsResponse, RateLimitConfig, SetRateLimitParams, RateLimitStatus, CreateSandboxParams, Sandbox, SandboxListResponse, SandboxResetResponse, CreateExtractionRuleParams, UpdateExtractionRuleParams, ExtractionRule, ExtractionRuleListResponse, TestExtractionRulesParams, TestRulesResponse, CreateChangelogEntryParams, ChangelogEntry, ChangelogListResponse, CreateDeprecationParams, DeprecationNotice, DeprecationListResponse, CreateClassificationLabelParams, ClassificationLabel, AssignClassificationParams, Classification, ClassificationSummary } from "./types";
export declare class DocVerifyClient {
    private apiKey;
    private baseUrl;
    private timeout;
    constructor(options: DocVerifyClientOptions);
    /**
     * Verify AI-generated output against a source document.
     */
    verify(options: VerifyOptions): Promise<VerificationResponse>;
    /**
     * Verify AI output against a file via multipart upload.
     * Sends the file directly to /v1/verify/file (no base64 encoding needed).
     */
    verifyFile(fileContent: ArrayBuffer | Buffer | Blob, fileName: string, aiOutput: string, options?: {
        task_type?: "extraction" | "summary" | "analysis";
        domain?: "legal" | "financial" | "medical" | "general";
    }): Promise<VerificationResponse>;
    /**
     * Stream verification results via Server-Sent Events.
     * Returns an async generator that yields SSE event objects.
     */
    verifyStream(options: VerifyStreamParams): AsyncGenerator<SSEEvent, void, unknown>;
    /**
     * Submit verdict correction feedback.
     */
    submitFeedback(params: SubmitFeedbackParams): Promise<FeedbackResponse>;
    /**
     * Get feedback items for the authenticated API key.
     */
    getFeedback(params?: GetFeedbackParams): Promise<FeedbackItem[]>;
    /**
     * Verify multiple AI outputs against a single source document.
     */
    batchVerify(params: BatchVerifyParams): Promise<BatchVerificationResponse>;
    /**
     * Compare multiple AI outputs against a single source document.
     * Runs batch verification then cross-compares claims across outputs.
     */
    compare(params: CompareParams): Promise<CompareResponse>;
    /**
     * Create a custom LoRA adapter from labeled NLI data.
     */
    createAdapter(params: CreateAdapterParams): Promise<AdapterCreateResponse>;
    /**
     * List custom adapters for the authenticated API key.
     */
    listAdapters(): Promise<AdapterResponse[]>;
    /**
     * Delete a custom adapter.
     */
    deleteAdapter(adapterId: string): Promise<AdapterDeleteResponse>;
    /**
     * Get dashboard statistics for the authenticated API key.
     */
    getDashboardStats(): Promise<DashboardStats>;
    /**
     * Get comprehensive system diagnostics.
     */
    getDiagnostics(): Promise<DiagnosticsResponse>;
    /**
     * Get audit log entries for the authenticated API key.
     */
    getAuditLogs(params?: AuditLogParams): Promise<AuditLogResponse>;
    /**
     * Download a PDF verification report.
     * Returns the PDF as an ArrayBuffer.
     */
    getReport(verificationId: string): Promise<ArrayBuffer>;
    /**
     * Subscribe a webhook URL for event notifications.
     */
    subscribeWebhook(params: WebhookSubscribeParams): Promise<{
        webhook_id: string;
        url: string;
        events: string[];
        status: string;
    }>;
    /**
     * List active webhook subscriptions.
     */
    listWebhooks(): Promise<WebhookListResponse>;
    /**
     * Delete a webhook subscription.
     */
    deleteWebhook(webhookId: string): Promise<WebhookDeleteResponse>;
    /**
     * Rotate the current API key.
     */
    rotateKey(): Promise<RotateKeyResponse>;
    /**
     * Get the current scopes for the authenticated API key.
     */
    getScopes(): Promise<ScopesResponse>;
    /**
     * Update scopes for the authenticated API key.
     */
    updateScopes(params: UpdateScopesParams): Promise<ScopesResponse>;
    /**
     * Create a new team.
     */
    createTeam(params: CreateTeamParams): Promise<Team>;
    /**
     * List teams the current API key belongs to.
     */
    listTeams(): Promise<TeamListResponse>;
    /**
     * Get team details.
     */
    getTeam(teamId: string): Promise<Team>;
    /**
     * Add a member to a team.
     */
    addTeamMember(teamId: string, params: AddMemberParams): Promise<TeamMember>;
    /**
     * List members of a team.
     */
    listTeamMembers(teamId: string): Promise<TeamMemberListResponse>;
    /**
     * Remove a member from a team.
     */
    removeTeamMember(teamId: string, memberId: string): Promise<{
        status: string;
    }>;
    /**
     * Get the current IP allowlist.
     */
    getIpAllowlist(): Promise<IpAllowlistResponse>;
    /**
     * Set the IP allowlist.
     */
    setIpAllowlist(params: SetIpAllowlistParams): Promise<IpAllowlistResponse>;
    /**
     * Clear the IP allowlist (disable enforcement).
     */
    clearIpAllowlist(): Promise<{
        api_key_id: string;
        status: string;
    }>;
    /**
     * Export audit logs as JSON or CSV.
     * Returns JSON object for format="json", or raw response for "csv".
     */
    exportAudit(params?: ExportParams): Promise<{
        events: unknown[];
    }>;
    /**
     * Export verification history as JSON or CSV.
     */
    exportVerifications(params?: ExportParams): Promise<{
        verifications: unknown[];
    }>;
    /**
     * Get usage analytics.
     */
    getAnalytics(params?: AnalyticsParams): Promise<AnalyticsResponse>;
    /**
     * List all verification templates (built-in + custom).
     */
    listTemplates(): Promise<TemplateListResponse>;
    /**
     * Create a custom verification template.
     */
    createTemplate(params: CreateTemplateParams): Promise<Template>;
    /**
     * Get a template by ID.
     */
    getTemplate(templateId: string): Promise<Template>;
    /**
     * Delete a custom template.
     */
    deleteTemplate(templateId: string): Promise<{
        status: string;
        template_id: string;
    }>;
    /**
     * Verify AI output using a template's preset configuration.
     */
    verifyWithTemplate(templateId: string, params: VerifyWithTemplateParams): Promise<VerificationResponse>;
    /**
     * Get the current data retention policy.
     */
    getRetention(): Promise<RetentionPolicy>;
    /**
     * Set data retention policy.
     */
    setRetention(params: SetRetentionParams): Promise<RetentionPolicy>;
    /**
     * Manually trigger retention cleanup.
     */
    applyRetention(): Promise<RetentionApplyResponse>;
    /**
     * Remove retention policy (disable auto-cleanup).
     */
    clearRetention(): Promise<{
        status: string;
    }>;
    /**
     * List all namespaces for the authenticated API key.
     */
    listNamespaces(): Promise<NamespaceListResponse>;
    /**
     * Create a new namespace.
     */
    createNamespace(params: CreateNamespaceParams): Promise<Namespace>;
    /**
     * Delete a namespace.
     */
    deleteNamespace(namespaceId: string): Promise<{
        status: string;
        namespace_id: string;
    }>;
    /**
     * Get detailed explanations for a verification result.
     */
    getExplanation(verificationId: string): Promise<ExplanationResponse>;
    /**
     * Submit an async verification job.
     */
    submitJob(params: JobSubmitParams): Promise<JobResponse>;
    /**
     * Get job detail and results when completed.
     */
    getJob(jobId: string): Promise<JobResponse>;
    /**
     * List jobs for the authenticated API key.
     */
    listJobs(): Promise<JobListResponse>;
    /**
     * Cancel a pending job.
     */
    cancelJob(jobId: string): Promise<{
        job_id: string;
        status: string;
    }>;
    /**
     * Get delivery attempts for a webhook subscription.
     */
    getWebhookDeliveries(webhookId: string): Promise<WebhookDeliveryListResponse>;
    /**
     * Retry a failed webhook delivery.
     */
    retryWebhookDelivery(webhookId: string, deliveryId: string): Promise<WebhookRetryResponse>;
    /**
     * Create a usage alert rule.
     */
    createAlert(params: AlertRuleParams): Promise<AlertRule>;
    /**
     * List active alert rules.
     */
    listAlerts(): Promise<AlertListResponse>;
    /**
     * Delete an alert rule.
     */
    deleteAlert(alertId: string): Promise<{
        alert_id: string;
        status: string;
    }>;
    /**
     * List triggered alert events.
     */
    getAlertHistory(): Promise<AlertHistoryResponse>;
    /**
     * Create a verification policy.
     */
    createPolicy(params: PolicyCreateParams): Promise<Policy>;
    /**
     * List policies for the authenticated API key.
     */
    listPolicies(): Promise<PolicyListResponse>;
    /**
     * Get policy detail.
     */
    getPolicy(policyId: string): Promise<Policy>;
    /**
     * Update a policy.
     */
    updatePolicy(policyId: string, params: PolicyUpdateParams): Promise<Policy>;
    /**
     * Delete a policy.
     */
    deletePolicy(policyId: string): Promise<{
        policy_id: string;
        status: string;
    }>;
    /**
     * List supported languages with status.
     */
    listLanguages(): Promise<LanguageListResponse>;
    /**
     * Detect language from text.
     */
    detectLanguage(text: string): Promise<LanguageDetectResponse>;
    /**
     * Get language preferences.
     */
    getLanguageConfig(): Promise<LanguageConfig>;
    /**
     * Set language preferences.
     */
    setLanguageConfig(params: SetLanguageConfigParams): Promise<LanguageConfig>;
    /**
     * List registered model versions.
     */
    listModelVersions(): Promise<ModelVersionListResponse>;
    /**
     * Register a new model version.
     */
    createModelVersion(params: CreateModelVersionParams): Promise<ModelVersion>;
    /**
     * Get model version detail.
     */
    getModelVersion(versionId: string): Promise<ModelVersion>;
    /**
     * Retire a model version.
     */
    retireModelVersion(versionId: string): Promise<{
        version_id: string;
        status: string;
    }>;
    /**
     * Create an A/B test between two model versions.
     */
    createAbTest(params: CreateAbTestParams): Promise<AbTest>;
    /**
     * List A/B tests.
     */
    listAbTests(): Promise<AbTestListResponse>;
    /**
     * Get A/B test detail with results.
     */
    getAbTest(testId: string): Promise<AbTest>;
    /**
     * Cancel an A/B test.
     */
    cancelAbTest(testId: string): Promise<{
        test_id: string;
        status: string;
    }>;
    /**
     * Get semantic cache statistics.
     */
    getCacheStats(): Promise<CacheStats>;
    /**
     * Clear semantic cache.
     */
    clearCache(): Promise<{
        cleared_entries: number;
    }>;
    /**
     * Get cache settings.
     */
    getCacheConfig(): Promise<CacheConfig>;
    /**
     * Update cache settings.
     */
    setCacheConfig(params: SetCacheConfigParams): Promise<CacheConfig>;
    /**
     * Get delivery statistics for a webhook.
     */
    getWebhookStats(webhookId: string): Promise<WebhookStats>;
    /**
     * List dead letter queue entries for a webhook.
     */
    listDeadLetter(webhookId: string): Promise<DeadLetterListResponse>;
    /**
     * Re-enqueue a dead letter entry for retry.
     */
    replayDeadLetter(webhookId: string, entryId: string): Promise<DeadLetterReplayResponse>;
    /**
     * Dismiss a dead letter entry.
     */
    dismissDeadLetter(webhookId: string, entryId: string): Promise<{
        entry_id: string;
        status: string;
    }>;
    /**
     * Get comprehensive compliance posture.
     */
    getComplianceStatus(): Promise<ComplianceStatus>;
    /**
     * Get full compliance report.
     */
    getComplianceReport(): Promise<ComplianceReport>;
    /**
     * List security headers applied to all API responses.
     */
    getSecurityHeaders(): Promise<SecurityHeadersResponse>;
    /**
     * Get security settings.
     */
    getSecurityConfig(): Promise<SecurityConfig>;
    /**
     * Update security settings.
     */
    setSecurityConfig(params: SetSecurityConfigParams): Promise<SecurityConfig>;
    /**
     * Search verification history with filters.
     */
    searchVerifications(params?: SearchVerificationsParams): Promise<SearchVerificationsResponse>;
    /**
     * Search individual claims across verifications.
     */
    searchClaims(params?: SearchClaimsParams): Promise<SearchClaimsResponse>;
    /**
     * Get timing breakdown for a verification.
     */
    getVerificationProfile(verificationId: string): Promise<VerificationProfile>;
    /**
     * Get aggregate performance statistics.
     */
    getPerformanceAnalytics(params?: PerformanceAnalyticsParams): Promise<PerformanceAnalyticsResponse>;
    /**
     * Add a tag to a claim.
     */
    addClaimTag(verificationId: string, params: AddClaimTagParams): Promise<{
        tag_id: string;
        tag: string;
        claim_index: number;
    }>;
    /**
     * List tags for a verification.
     */
    listClaimTags(verificationId: string): Promise<ClaimTagListResponse>;
    /**
     * Delete a claim tag.
     */
    deleteClaimTag(verificationId: string, tagId: string): Promise<{
        tag_id: string;
        deleted: boolean;
    }>;
    /**
     * Add an annotation to a claim.
     */
    addClaimAnnotation(verificationId: string, params: AddClaimAnnotationParams): Promise<{
        annotation_id: string;
        type: string;
        text: string;
    }>;
    /**
     * List annotations for a verification.
     */
    listClaimAnnotations(verificationId: string): Promise<ClaimAnnotationListResponse>;
    /**
     * Delete a claim annotation.
     */
    deleteClaimAnnotation(verificationId: string, annotationId: string): Promise<{
        annotation_id: string;
        deleted: boolean;
    }>;
    /**
     * Create a snapshot from a verification result.
     */
    createSnapshot(params: CreateSnapshotParams): Promise<SnapshotSummary>;
    /**
     * List snapshots.
     */
    listSnapshots(params?: {
        limit?: number;
        offset?: number;
    }): Promise<SnapshotListResponse>;
    /**
     * Get snapshot detail with full verification data.
     */
    getSnapshot(snapshotId: string): Promise<Record<string, unknown>>;
    /**
     * Delete a snapshot.
     */
    deleteSnapshot(snapshotId: string): Promise<{
        snapshot_id: string;
        deleted: boolean;
    }>;
    /**
     * Compare two snapshots.
     */
    diffSnapshots(params: SnapshotDiffParams): Promise<SnapshotDiffResponse>;
    /**
     * Predict future usage.
     */
    getUsageForecast(params?: ForecastParams): Promise<ForecastResponse>;
    /**
     * Analyze usage patterns.
     */
    getUsageTrends(params?: TrendsParams): Promise<TrendsResponse>;
    /**
     * Transition verification workflow status.
     */
    setVerificationStatus(verificationId: string, params: SetStatusParams): Promise<StatusResponse>;
    /**
     * Get current workflow status and history.
     */
    getVerificationStatus(verificationId: string): Promise<StatusResponse>;
    /**
     * Add a sign-off to a verification.
     */
    addSignOff(verificationId: string, params: AddSignOffParams): Promise<SignOff>;
    /**
     * List sign-offs for a verification.
     */
    listSignOffs(verificationId: string): Promise<SignOffListResponse>;
    /**
     * Estimate cost for a verification.
     */
    estimateCost(params: CostEstimateParams): Promise<CostEstimateResponse>;
    /**
     * Get spending summary.
     */
    getCostSummary(): Promise<CostSummaryResponse>;
    /**
     * Create a budget.
     */
    createBudget(params: CreateBudgetParams): Promise<Budget>;
    /**
     * List budgets.
     */
    listBudgets(): Promise<BudgetListResponse>;
    /**
     * Delete a budget.
     */
    deleteBudget(budgetId: string): Promise<{
        budget_id: string;
        status: string;
    }>;
    /**
     * Get overall quality statistics.
     */
    getQualityAnalytics(): Promise<QualityAnalyticsResponse>;
    /**
     * Get per-domain quality breakdown.
     */
    getQualityByDomain(): Promise<QualityByDomainResponse>;
    /**
     * Get claim-level quality analytics.
     */
    getQualityClaims(): Promise<ClaimAnalyticsResponse>;
    /**
     * Get heuristic improvement recommendations.
     */
    getRecommendations(): Promise<RecommendationsResponse>;
    /**
     * Set drift detection baseline.
     */
    setDriftBaseline(params: SetBaselineParams): Promise<DriftBaseline>;
    /**
     * Get drift analysis against stored baseline.
     */
    getDriftAnalysis(params?: {
        domain?: string;
        window_days?: number;
    }): Promise<DriftAnalysisResponse>;
    /**
     * Get anomaly detection results.
     */
    getAnomalies(): Promise<AnomaliesResponse>;
    /**
     * Get composite model health score (0-100).
     */
    getHealthScore(): Promise<HealthScoreResponse>;
    /**
     * Get data lineage for a verification.
     */
    getProvenance(verificationId: string): Promise<ProvenanceResponse>;
    /**
     * Export all data for the authenticated API key (GDPR).
     */
    gdprExport(): Promise<GdprExportResponse>;
    /**
     * Right to be forgotten — clear all data.
     */
    gdprForget(): Promise<GdprForgetResponse>;
    /**
     * Get compliance certification self-assessments.
     */
    getCertifications(): Promise<CertificationsResponse>;
    /**
     * View effective rate limits for caller.
     */
    getRateLimits(): Promise<RateLimitConfig>;
    /**
     * Set custom rate limit overrides.
     */
    setRateLimits(params: SetRateLimitParams): Promise<RateLimitConfig>;
    /**
     * Reset rate limits to tier defaults.
     */
    resetRateLimits(): Promise<{
        status: string;
    }>;
    /**
     * Get real-time rate limit usage status.
     */
    getRateLimitStatus(): Promise<RateLimitStatus>;
    /**
     * Create a sandbox environment.
     */
    createSandbox(params: CreateSandboxParams): Promise<Sandbox>;
    /**
     * List sandbox environments.
     */
    listSandboxes(): Promise<SandboxListResponse>;
    /**
     * Get sandbox detail.
     */
    getSandbox(sandboxId: string): Promise<Sandbox>;
    /**
     * Reset sandbox data.
     */
    resetSandbox(sandboxId: string): Promise<SandboxResetResponse>;
    /**
     * Delete a sandbox.
     */
    deleteSandbox(sandboxId: string): Promise<{
        status: string;
    }>;
    /**
     * Create a custom extraction rule.
     */
    createExtractionRule(params: CreateExtractionRuleParams): Promise<ExtractionRule>;
    /**
     * List extraction rules.
     */
    listExtractionRules(params?: {
        domain?: string;
        enabled?: boolean;
    }): Promise<ExtractionRuleListResponse>;
    /**
     * Update an extraction rule.
     */
    updateExtractionRule(ruleId: string, params: UpdateExtractionRuleParams): Promise<ExtractionRule>;
    /**
     * Delete an extraction rule.
     */
    deleteExtractionRule(ruleId: string): Promise<{
        status: string;
    }>;
    /**
     * Test extraction rules against text.
     */
    testExtractionRules(params: TestExtractionRulesParams): Promise<TestRulesResponse>;
    /**
     * List changelog entries.
     */
    getChangelog(params?: {
        version?: string;
        type?: string;
        limit?: number;
        offset?: number;
    }): Promise<ChangelogListResponse>;
    /**
     * Create a changelog entry (admin).
     */
    createChangelogEntry(params: CreateChangelogEntryParams): Promise<ChangelogEntry>;
    /**
     * List deprecation notices.
     */
    listDeprecations(params?: {
        status?: string;
    }): Promise<DeprecationListResponse>;
    /**
     * Create a deprecation notice (admin).
     */
    createDeprecation(params: CreateDeprecationParams): Promise<DeprecationNotice>;
    /**
     * Acknowledge a deprecation notice.
     */
    acknowledgeDeprecation(noticeId: string): Promise<{
        notice_id: string;
        acknowledged: boolean;
        acknowledged_at: string;
    }>;
    /**
     * List all classification labels (builtin + custom).
     */
    listClassificationLabels(): Promise<{
        labels: ClassificationLabel[];
    }>;
    /**
     * Create a custom classification label.
     */
    createClassificationLabel(params: CreateClassificationLabelParams): Promise<ClassificationLabel>;
    /**
     * Assign a classification label to a verification.
     */
    assignClassification(params: AssignClassificationParams): Promise<Classification>;
    /**
     * Get classification for a verification.
     */
    getClassification(verificationId: string): Promise<Classification>;
    /**
     * Get classification summary counts.
     */
    getClassificationSummary(): Promise<ClassificationSummary>;
    /**
     * Check API health status.
     */
    getHealth(): Promise<HealthResponse>;
    private request;
}
