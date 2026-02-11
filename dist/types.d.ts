/**
 * DocVerify SDK TypeScript types.
 *
 * These types mirror the API response schemas exactly.
 */
export type Verdict = "SUPPORTED" | "CONTRADICTED" | "UNSUPPORTED" | "PARTIAL" | "AMBIGUOUS";
export type OverallVerdict = "ACCURATE" | "MINOR_ISSUES" | "MAJOR_ISSUES" | "UNRELIABLE";
export type Severity = "critical" | "high" | "medium" | "low";
export type SourceType = "text" | "pdf" | "docx";
export type TaskType = "extraction" | "summary" | "analysis";
export type Domain = "legal" | "financial" | "medical" | "general";
export interface EvidenceDetail {
    source_text: string | null;
    source_location: Record<string, number> | null;
    reasoning: string;
}
export interface ClaimVerification {
    claim: string;
    verdict: Verdict;
    confidence: number;
    severity: Severity;
    evidence: EvidenceDetail;
}
export interface VerificationMetadata {
    model_version: string;
    processing_time_ms: number;
    source_tokens: number;
    claims_extracted: number;
}
export interface VerificationResponse {
    verification_id: string;
    overall_score: number;
    verdict: OverallVerdict;
    claims: ClaimVerification[];
    metadata: VerificationMetadata;
}
export interface VerifyOptions {
    source: string;
    source_type?: SourceType;
    ai_output: string;
    task_type?: TaskType;
    domain?: Domain;
    options?: {
        granularity?: "claim" | "sentence" | "paragraph";
        return_evidence?: boolean;
        severity_threshold?: Severity;
    };
}
export interface HealthResponse {
    status: string;
    version: string;
    pipeline?: string;
    database?: string;
    redis?: string;
}
export interface DocVerifyClientOptions {
    apiKey: string;
    baseUrl?: string;
    timeout?: number;
}
export interface SubmitFeedbackParams {
    verification_id: string;
    claim_index: number;
    corrected_verdict: Verdict;
    notes?: string;
}
export interface FeedbackResponse {
    feedback_id: string;
    status: string;
}
export interface FeedbackItem {
    feedback_id: string;
    verification_id: string;
    claim_index: number;
    corrected_verdict: string;
    notes: string | null;
    status: string;
    created_at: string;
}
export interface FeedbackListResponse {
    feedback: FeedbackItem[];
}
export interface GetFeedbackParams {
    verification_id?: string;
    status?: string;
}
export interface BatchItem {
    id: string;
    text: string;
    task_type?: TaskType;
}
export interface BatchVerifyParams {
    source: string;
    source_type?: SourceType;
    ai_outputs: BatchItem[];
    domain?: Domain;
}
export interface BatchVerificationResponse {
    results: VerificationResponse[];
}
export interface CompareParams {
    source: string;
    source_type?: SourceType;
    ai_outputs: BatchItem[];
    domain?: Domain;
}
export interface ClaimAgreementItem {
    output_id: string;
    claim: string;
    verdict: Verdict;
    confidence: number;
}
export interface ClaimAgreement {
    source_text: string;
    claims: ClaimAgreementItem[];
    agreement: "agree" | "disagree" | "partial";
}
export interface ComparisonSummary {
    total_agreements: number;
    total_disagreements: number;
    total_partial: number;
    agreement_rate: number;
}
export interface CompareResponse {
    results: VerificationResponse[];
    comparison: ClaimAgreement[];
    summary: ComparisonSummary;
}
export interface AdapterTrainingSample {
    premise: string;
    hypothesis: string;
    label: "entailment" | "contradiction" | "neutral";
}
export interface CreateAdapterParams {
    name: string;
    training_data: AdapterTrainingSample[];
    description?: string;
}
export interface AdapterCreateResponse {
    adapter_id: string;
    name: string;
    status: string;
    training_samples: number;
    message: string;
}
export interface AdapterEvalMetrics {
    custom_f1: number | null;
    generic_f1: number | null;
    improvement: string | null;
}
export interface AdapterResponse {
    adapter_id: string;
    name: string;
    status: string;
    training_samples: number;
    eval_metrics: AdapterEvalMetrics | null;
    description: string | null;
    created_at: string;
    trained_at: string | null;
}
export interface AdapterListResponse {
    adapters: AdapterResponse[];
}
export interface AdapterDeleteResponse {
    status: string;
    adapter_id: string;
}
export interface VerifyStreamParams {
    source: string;
    source_type?: SourceType;
    ai_output: string;
    task_type?: TaskType;
    domain?: Domain;
}
export interface SSEEvent {
    event_type: string;
    [key: string]: unknown;
}
export interface VerifyFileParams {
    fileContent: ArrayBuffer | Buffer | Blob;
    fileName: string;
    aiOutput: string;
    task_type?: TaskType;
    domain?: Domain;
}
export interface VerdictCounts {
    ACCURATE: number;
    MINOR_ISSUES: number;
    MAJOR_ISSUES: number;
    UNRELIABLE: number;
}
export interface RecentVerification {
    verification_id: string;
    verdict: OverallVerdict;
    score: number;
    timestamp: string;
}
export interface DashboardStats {
    total_verifications: number;
    verdict_counts: VerdictCounts;
    average_score: number;
    average_processing_time_ms: number;
    recent_verifications: RecentVerification[];
}
export interface DiagnosticsCheck {
    status: string;
    latency_ms?: number;
    models?: string[];
    model_weights_mb?: number;
    free_space_mb?: number;
    rss_mb?: number;
    available_mb?: number;
    available?: boolean;
    device?: string;
}
export interface DiagnosticsVersions {
    api: string;
    python: string;
    torch: string;
    transformers: string;
}
export interface DiagnosticsResponse {
    status: "healthy" | "degraded" | "unhealthy";
    checks: Record<string, DiagnosticsCheck>;
    versions: DiagnosticsVersions;
}
export interface AuditEvent {
    event_id: string;
    action: string;
    api_key_id: string;
    detail: Record<string, unknown>;
    timestamp: string;
}
export interface AuditLogResponse {
    events: AuditEvent[];
    total: number;
    limit: number;
    offset: number;
}
export interface AuditLogParams {
    limit?: number;
    offset?: number;
    action?: string;
    start_date?: string;
    end_date?: string;
}
export interface WebhookSubscription {
    webhook_id: string;
    url: string;
    events: string[];
    status: string;
    created_at: string;
}
export interface WebhookSubscribeParams {
    url: string;
    events: string[];
    secret: string;
}
export interface WebhookListResponse {
    webhooks: WebhookSubscription[];
}
export interface WebhookDeleteResponse {
    webhook_id: string;
    status: string;
}
export interface RotateKeyResponse {
    new_api_key: string;
    new_key_prefix: string;
    old_key_status: string;
    grace_period_hours: number;
}
export interface ScopesResponse {
    api_key_id: string;
    scopes: string[];
}
export interface UpdateScopesParams {
    scopes: string[];
}
export interface CreateTeamParams {
    name: string;
    description?: string;
}
export interface Team {
    team_id: string;
    name: string;
    description: string;
    member_count?: number;
    created_at: string;
}
export interface TeamListResponse {
    teams: Team[];
}
export interface AddMemberParams {
    email: string;
    role: "admin" | "member" | "viewer";
}
export interface TeamMember {
    member_id: string;
    email: string;
    role: string;
    created_at: string;
}
export interface TeamMemberListResponse {
    members: TeamMember[];
}
export interface IpAllowlistResponse {
    api_key_id: string;
    allowed_ips: string[];
    enabled: boolean;
}
export interface SetIpAllowlistParams {
    allowed_ips: string[];
}
export interface ExportParams {
    format?: "json" | "csv";
    start_date?: string;
    end_date?: string;
    action?: string;
}
export interface Template {
    template_id: string;
    name: string;
    domain: string;
    task_type: string;
    options: Record<string, unknown>;
    description: string;
    builtin: boolean;
    api_key_id: string;
    created_at: string;
}
export interface TemplateListResponse {
    templates: Template[];
}
export interface CreateTemplateParams {
    name: string;
    domain?: string;
    task_type?: string;
    options?: Record<string, unknown>;
    description?: string;
}
export interface VerifyWithTemplateParams {
    source: string;
    ai_output: string;
    source_type?: string;
}
export interface RetentionPolicy {
    api_key_id: string;
    audit_retention_days: number | null;
    verification_retention_days: number | null;
    feedback_retention_days: number | null;
    enabled: boolean;
}
export interface SetRetentionParams {
    audit_retention_days?: number;
    verification_retention_days?: number;
    feedback_retention_days?: number;
}
export interface RetentionApplyResponse {
    purged_audit: number;
    purged_verifications: number;
    purged_feedback: number;
}
export interface Namespace {
    namespace_id: string;
    name: string;
    description: string;
    created_at: string;
}
export interface NamespaceListResponse {
    namespaces: Namespace[];
}
export interface CreateNamespaceParams {
    name: string;
    description?: string;
}
export interface ClaimExplanation {
    claim: string;
    verdict: Verdict;
    confidence: number;
    verdict_reason: string;
    evidence_scores: {
        text: string;
        similarity_score: number;
    }[];
    suggested_fix: string | null;
}
export interface ExplanationResponse {
    verification_id: string;
    claims: ClaimExplanation[];
}
export interface JobSubmitParams {
    job_type: "batch" | "compare";
    source: string;
    source_type?: SourceType;
    ai_outputs: {
        id: string;
        text: string;
        task_type?: TaskType;
    }[];
    domain?: Domain;
}
export interface JobResponse {
    job_id: string;
    job_type: string;
    status: "pending" | "running" | "completed" | "failed" | "cancelled";
    created_at: string;
    started_at?: string | null;
    completed_at?: string | null;
    progress?: number | null;
    result?: Record<string, unknown> | null;
    error?: string | null;
    message?: string;
}
export interface JobListResponse {
    jobs: JobResponse[];
}
export interface WebhookDelivery {
    delivery_id: string;
    webhook_id: string;
    event_type: string;
    status: "success" | "failed";
    status_code: number | null;
    attempt: number;
    request_payload: Record<string, unknown>;
    response_body: string | null;
    error: string | null;
    timestamp: string;
    api_key_id: string;
}
export interface WebhookDeliveryListResponse {
    deliveries: WebhookDelivery[];
}
export interface WebhookRetryResponse {
    delivery_id: string;
    webhook_id: string;
    status: string;
    attempt: number;
}
export interface AlertRuleParams {
    name: string;
    metric: "usage_percent" | "usage_count";
    threshold: number;
    comparison?: "gte" | "lte";
}
export interface AlertRule {
    alert_id: string;
    name: string;
    metric: string;
    threshold: number;
    comparison: string;
    status: string;
    created_at: string;
}
export interface AlertListResponse {
    alerts: AlertRule[];
}
export interface AlertEvent {
    event_id: string;
    alert_id: string;
    alert_name: string;
    metric: string;
    current_value: number;
    threshold: number;
    triggered_at: string;
}
export interface AlertHistoryResponse {
    events: AlertEvent[];
}
export interface PolicyCondition {
    field: string;
    operator: string;
    value: string | number;
}
export interface PolicyCreateParams {
    name: string;
    action: "flag" | "reject";
    conditions: PolicyCondition[];
    description?: string;
    enabled?: boolean;
}
export interface PolicyUpdateParams {
    name?: string;
    action?: "flag" | "reject";
    conditions?: PolicyCondition[];
    description?: string;
    enabled?: boolean;
}
export interface Policy {
    policy_id: string;
    name: string;
    action: string;
    conditions: PolicyCondition[];
    description: string;
    enabled: boolean;
    status: string;
    created_at: string;
}
export interface PolicyListResponse {
    policies: Policy[];
}
export interface PolicyViolation {
    policy_id: string;
    policy_name: string;
    action: string;
    conditions_matched: string[];
}
export interface AnalyticsParams {
    start_date?: string;
    end_date?: string;
    group_by?: "day" | "domain" | "verdict";
}
export interface AnalyticsBreakdownItem {
    key: string;
    count: number;
    avg_score: number;
}
export interface AnalyticsResponse {
    period: {
        start: string;
        end: string;
    };
    total_verifications: number;
    breakdown: AnalyticsBreakdownItem[];
    top_verdicts: Record<string, number>;
    avg_processing_time_ms: number;
}
export interface Language {
    code: string;
    name: string;
    status: "enabled" | "beta" | "planned";
    nli_model: string;
}
export interface LanguageListResponse {
    languages: Language[];
}
export interface LanguageDetectResponse {
    language: string;
    confidence: number;
    script: string;
}
export interface LanguageConfig {
    api_key_id: string;
    default_language: string;
    auto_detect: boolean;
    enabled_languages: string[];
}
export interface SetLanguageConfigParams {
    default_language?: string;
    auto_detect?: boolean;
    enabled_languages?: string[];
}
export interface ModelVersionMetrics {
    f1: number | null;
    accuracy: number | null;
    latency_ms: number | null;
}
export interface ModelVersion {
    version_id: string;
    name: string;
    model_path: string;
    status: "active" | "shadow" | "retired";
    metrics: ModelVersionMetrics;
    created_at: string;
    api_key_id: string;
}
export interface ModelVersionListResponse {
    versions: ModelVersion[];
}
export interface CreateModelVersionParams {
    name: string;
    model_path?: string;
    metrics?: ModelVersionMetrics;
}
export interface AbTestResults {
    control_count: number;
    treatment_count: number;
    control_avg_score: number;
    treatment_avg_score: number;
}
export interface AbTest {
    test_id: string;
    name: string;
    control_version: string;
    treatment_version: string;
    traffic_percent: number;
    status: "running" | "completed" | "cancelled";
    results: AbTestResults;
    api_key_id: string;
    created_at: string;
}
export interface AbTestListResponse {
    tests: AbTest[];
}
export interface CreateAbTestParams {
    name: string;
    control_version: string;
    treatment_version: string;
    traffic_percent: number;
}
export interface CacheStats {
    total_entries: number;
    hits: number;
    misses: number;
    hit_rate: number;
    memory_estimate_kb: number;
}
export interface CacheConfig {
    api_key_id: string;
    semantic_cache_enabled: boolean;
    ttl_seconds: number;
    max_entries: number;
}
export interface SetCacheConfigParams {
    semantic_cache_enabled?: boolean;
    ttl_seconds?: number;
    max_entries?: number;
}
export interface WebhookStats {
    total_deliveries: number;
    successful: number;
    failed: number;
    pending_retry: number;
    dead_letter: number;
    success_rate: number;
}
export interface DeadLetterEntry {
    entry_id: string;
    delivery_id: string;
    webhook_id: string;
    event_type: string;
    request_payload: Record<string, unknown>;
    last_error: string;
    attempts: number;
    api_key_id: string;
    created_at: string;
    status: string;
}
export interface DeadLetterListResponse {
    entries: DeadLetterEntry[];
}
export interface DeadLetterReplayResponse {
    retry_id: string;
    status: string;
}
export interface ComplianceCheck {
    enabled: boolean;
    status: "pass" | "warn" | "fail";
    detail: string;
}
export interface ComplianceStatus {
    api_key_id: string;
    status: "compliant" | "partial" | "non_compliant";
    checks: Record<string, ComplianceCheck>;
    last_assessed_at: string;
    recommendations: string[];
}
export interface ComplianceReport {
    api_key_id: string;
    report_type: string;
    generated_at: string;
    summary: {
        checks_passed: number;
        checks_total: number;
        compliance_score: number;
    };
    checks: Record<string, ComplianceCheck>;
}
export interface SecurityConfig {
    api_key_id: string;
    require_https: boolean;
    allowed_origins: string[];
    session_timeout_minutes: number;
}
export interface SetSecurityConfigParams {
    require_https?: boolean;
    allowed_origins?: string[];
    session_timeout_minutes?: number;
}
export interface SecurityHeader {
    name: string;
    value: string;
    purpose: string;
}
export interface SecurityHeadersResponse {
    headers: SecurityHeader[];
}
export interface SearchVerificationsParams {
    q?: string;
    verdict?: string;
    domain?: string;
    date_from?: string;
    date_to?: string;
    min_score?: number;
    max_score?: number;
    namespace?: string;
    limit?: number;
    offset?: number;
}
export interface VerificationSearchResult {
    verification_id: string;
    verdict: string;
    overall_score: number;
    processing_time_ms: number;
    claims_extracted: number;
    api_key_id: string;
    namespace: string;
    timestamp: string;
}
export interface SearchVerificationsResponse {
    results: VerificationSearchResult[];
    total: number;
    limit: number;
    offset: number;
    query: string | null;
}
export interface SearchClaimsParams {
    q?: string;
    verdict?: string;
    confidence_min?: number;
    confidence_max?: number;
    severity?: string;
    limit?: number;
    offset?: number;
}
export interface ClaimSearchResult {
    verification_id: string;
    claim_index: number;
    claim: string;
    verdict: string;
    confidence: number;
    verdict_reason: string;
}
export interface SearchClaimsResponse {
    claims: ClaimSearchResult[];
    total: number;
    limit: number;
    offset: number;
    query: string | null;
}
export interface VerificationTimings {
    document_parsing_ms: number;
    claim_extraction_ms: number;
    evidence_retrieval_ms: number;
    nli_inference_ms: number;
    scoring_ms: number;
    total_ms: number;
}
export interface VerificationProfile {
    verification_id: string;
    timings: VerificationTimings;
    claim_count: number;
    source_length: number;
    domain: string;
}
export interface PercentileStats {
    avg_total_ms: number;
    p50_total_ms: number;
    p95_total_ms: number;
    avg_document_parsing_ms: number;
    avg_claim_extraction_ms: number;
    avg_evidence_retrieval_ms: number;
    avg_nli_inference_ms: number;
    avg_scoring_ms: number;
}
export interface PerformanceAnalyticsResponse {
    total_profiled: number;
    aggregate: PercentileStats;
    by_domain: Record<string, PercentileStats>;
}
export interface PerformanceAnalyticsParams {
    domain?: string;
    date_from?: string;
    date_to?: string;
}
export interface AddClaimTagParams {
    tag: string;
    claim_index?: number;
}
export interface ClaimTag {
    tag_id: string;
    tag: string;
    claim_index: number;
    api_key_id: string;
    created_at: string;
}
export interface ClaimTagListResponse {
    verification_id: string;
    tags: ClaimTag[];
    total: number;
}
export interface AddClaimAnnotationParams {
    claim_index?: number;
    type?: string;
    text: string;
}
export interface ClaimAnnotation {
    annotation_id: string;
    claim_index: number;
    type: string;
    text: string;
    api_key_id: string;
    created_at: string;
}
export interface ClaimAnnotationListResponse {
    verification_id: string;
    annotations: ClaimAnnotation[];
    total: number;
}
export interface CreateSnapshotParams {
    name: string;
    verification_id: string;
    description?: string;
}
export interface SnapshotSummary {
    snapshot_id: string;
    name: string;
    description: string;
    verification_id: string;
    created_at: string;
}
export interface Snapshot {
    snapshot_id: string;
    name: string;
    description: string;
    verification_id: string;
    verification_data: Record<string, unknown>;
    api_key_id: string;
    created_at: string;
}
export interface SnapshotListResponse {
    snapshots: SnapshotSummary[];
    total: number;
    limit: number;
    offset: number;
}
export interface SnapshotDiffParams {
    a: string;
    b: string;
}
export interface ChangedVerdict {
    claim: string;
    verdict_before: string;
    verdict_after: string;
}
export interface SnapshotDiffResponse {
    snapshot_a: string;
    snapshot_b: string;
    added_claims: Record<string, unknown>[];
    removed_claims: Record<string, unknown>[];
    changed_verdicts: ChangedVerdict[];
    score_delta: number;
}
export interface ForecastParams {
    days?: number;
}
export interface ForecastDay {
    date: string;
    predicted_count: number;
}
export interface ForecastResponse {
    forecast_days: number;
    historical_daily_avg: number;
    predicted_total: number;
    predicted_daily: ForecastDay[];
    trend: "increasing" | "decreasing" | "stable";
    confidence: "high" | "medium" | "low";
}
export interface TrendsParams {
    period_days?: number;
}
export interface DailyCount {
    date: string;
    count: number;
}
export interface TrendsResponse {
    period_days: number;
    total_verifications: number;
    daily_counts: DailyCount[];
    growth_rate_percent: number;
    peak_day: string;
    avg_daily: number;
    busiest_day_of_week: string;
}
export interface SetStatusParams {
    status: string;
    comment?: string;
}
export interface WorkflowHistory {
    status: string;
    by: string;
    timestamp: string;
    comment: string | null;
}
export interface StatusResponse {
    verification_id: string;
    status: string | null;
    history: WorkflowHistory[];
}
export interface AddSignOffParams {
    signer_name: string;
    comment?: string;
}
export interface SignOff {
    sign_off_id: string;
    signer_name: string;
    comment: string | null;
    api_key_id: string;
    created_at: string;
}
export interface SignOffListResponse {
    verification_id: string;
    sign_offs: SignOff[];
    total: number;
}
export interface CostEstimateParams {
    source_length: number;
    claim_count?: number;
    domain?: string;
}
export interface CostBreakdown {
    parsing_usd: number;
    nli_usd: number;
    evidence_usd: number;
    scoring_usd: number;
}
export interface CostEstimateResponse {
    estimated_cost_usd: number;
    breakdown: CostBreakdown;
    domain_multiplier: number;
}
export interface CostSummaryResponse {
    total_estimated_usd: number;
    by_domain: Record<string, number>;
    by_day: Record<string, number>;
    avg_per_verification_usd: number;
    total_verifications: number;
}
export interface CreateBudgetParams {
    name: string;
    limit_usd: number;
    period: "daily" | "monthly";
    domain?: string;
}
export interface Budget {
    budget_id: string;
    name: string;
    limit_usd: number;
    period: string;
    domain: string | null;
    api_key_id: string;
    created_at: string;
}
export interface BudgetListResponse {
    budgets: Budget[];
}
export interface ErrorCategories {
    factual_error: number;
    overstatement: number;
    fabrication: number;
    omission: number;
}
export interface QualityAnalyticsResponse {
    total_verifications: number;
    accuracy_rate: number;
    avg_score: number;
    verdict_distribution: Record<string, number>;
    error_categories: ErrorCategories;
}
export interface DomainQuality {
    domain: string;
    total: number;
    accuracy_rate: number;
    avg_score: number;
    common_issues: {
        type: string;
        count: number;
    }[];
}
export interface QualityByDomainResponse {
    domains: DomainQuality[];
}
export interface ClaimAnalyticsResponse {
    total_claims: number;
    avg_confidence_by_verdict: Record<string, number>;
    severity_distribution: Record<string, number>;
    top_contradicted: {
        claim: string;
        count: number;
        avg_confidence: number;
    }[];
}
export interface Recommendation {
    category: string;
    title: string;
    description: string;
    priority: "high" | "medium" | "low";
}
export interface RecommendationsResponse {
    recommendations: Recommendation[];
}
export interface SetBaselineParams {
    accuracy?: number;
    avg_score?: number;
    domain?: string;
}
export interface DriftBaseline {
    accuracy: number;
    avg_score: number;
    domain: string | null;
    set_at: string;
    api_key_id: string;
}
export interface DriftTimeSeriesPoint {
    date: string;
    accuracy: number;
    avg_score: number;
    count: number;
}
export interface DriftAnalysisResponse {
    baseline: DriftBaseline;
    current: {
        accuracy: number;
        avg_score: number;
    };
    drift_detected: boolean;
    drift_magnitude: number;
    trend: "improving" | "stable" | "degrading";
    time_series: DriftTimeSeriesPoint[];
}
export interface Anomaly {
    type: string;
    description: string;
    severity: "high" | "medium";
    detected_at: string;
    metric_value: number;
    expected_range: {
        min: number;
        max: number;
    };
}
export interface AnomaliesResponse {
    anomalies: Anomaly[];
}
export interface HealthComponents {
    accuracy_score: number;
    latency_score: number;
    error_rate_score: number;
    drift_score: number;
}
export interface HealthScoreResponse {
    score: number;
    components: HealthComponents;
    status: "healthy" | "warning" | "critical";
}
export interface ProvenanceStage {
    stage: string;
    timestamp: string;
    detail: string;
}
export interface ProvenanceResponse {
    verification_id: string;
    api_key_id: string;
    created_at: string;
    stages: ProvenanceStage[];
}
export interface GdprExportResponse {
    api_key_id: string;
    exported_at: string;
    data: {
        verifications: Record<string, unknown>[];
        explanations: Record<string, unknown>;
        feedback: Record<string, unknown>[];
        tags: Record<string, unknown>;
        annotations: Record<string, unknown>;
        provenance: Record<string, unknown>;
    };
}
export interface GdprForgetResponse {
    api_key_id: string;
    deleted_at: string;
    stores_cleared: string[];
}
export interface CertificationControl {
    control: string;
    status: "pass" | "warn" | "fail";
    detail: string;
}
export interface Certification {
    name: string;
    status: "compliant" | "partial";
    controls_passed: number;
    controls_total: number;
    controls: CertificationControl[];
}
export interface CertificationsResponse {
    certifications: Certification[];
}
export interface RateLimitConfig {
    api_key_id: string;
    tier: string;
    limits: {
        verify_per_day: number;
        batch_per_day: number;
        burst_per_minute: number;
    };
    custom_overrides: Record<string, number>;
}
export interface SetRateLimitParams {
    verify_per_day?: number;
    batch_per_day?: number;
    burst_per_minute?: number;
}
export interface RateLimitStatus {
    current_usage: number;
    limits: {
        verify_per_day: number;
        batch_per_day: number;
        burst_per_minute: number;
    };
    utilization_percent: number;
    resets_at: string;
    throttled: boolean;
}
export interface ThrottleEvent {
    event_id: string;
    endpoint: string;
    throttled_at: string;
    usage_at_time: number;
    limit_at_time: number;
}
export interface ThrottleHistoryResponse {
    events: ThrottleEvent[];
}
export interface CreateSandboxParams {
    name: string;
    description?: string;
    ttl_hours?: number;
}
export interface Sandbox {
    sandbox_id: string;
    name: string;
    description?: string;
    status: "active" | "expired" | "deleted";
    ttl_hours: number;
    verification_count?: number;
    created_at: string;
    expires_at: string;
}
export interface SandboxListResponse {
    sandboxes: Sandbox[];
}
export interface SandboxResetResponse {
    sandbox_id: string;
    status: string;
    records_cleared: number;
}
export interface CreateExtractionRuleParams {
    name: string;
    pattern: string;
    pattern_type: "regex" | "keyword" | "phrase";
    domain?: string;
    priority?: number;
    description?: string;
    enabled?: boolean;
}
export interface UpdateExtractionRuleParams {
    name?: string;
    pattern?: string;
    pattern_type?: "regex" | "keyword" | "phrase";
    domain?: string;
    priority?: number;
    description?: string;
    enabled?: boolean;
}
export interface ExtractionRule {
    rule_id: string;
    name: string;
    pattern: string;
    pattern_type: "regex" | "keyword" | "phrase";
    domain: string | null;
    priority: number;
    description?: string;
    enabled: boolean;
    created_at: string;
}
export interface ExtractionRuleListResponse {
    rules: ExtractionRule[];
}
export interface TestExtractionRulesParams {
    text: string;
    rule_ids?: string[];
}
export interface RuleMatch {
    rule_id: string;
    rule_name: string;
    matched_text: string;
    position: {
        start: number;
        end: number;
    };
}
export interface TestRulesResponse {
    matches: RuleMatch[];
    total_matches: number;
}
export interface CreateChangelogEntryParams {
    version: string;
    type: "feature" | "fix" | "deprecation" | "breaking";
    title: string;
    description: string;
    breaking?: boolean;
    affected_endpoints?: string[];
}
export interface ChangelogEntry {
    entry_id: string;
    version: string;
    type: "feature" | "fix" | "deprecation" | "breaking";
    title: string;
    description: string;
    breaking: boolean;
    affected_endpoints: string[];
    created_at: string;
}
export interface ChangelogListResponse {
    entries: ChangelogEntry[];
    total: number;
    limit: number;
    offset: number;
}
export interface CreateDeprecationParams {
    endpoint: string;
    message: string;
    sunset_at: string;
    replacement_endpoint?: string;
}
export interface DeprecationNotice {
    notice_id: string;
    endpoint: string;
    message: string;
    sunset_at: string;
    replacement_endpoint: string | null;
    status?: "active" | "acknowledged" | "expired";
    created_at: string;
}
export interface DeprecationListResponse {
    notices: DeprecationNotice[];
}
export interface CreateClassificationLabelParams {
    name: string;
    level: number;
    color?: string;
    description?: string;
    retention_override_days?: number;
}
export interface ClassificationLabel {
    name: string;
    level: number;
    builtin: boolean;
    label_id?: string;
    color?: string;
    description?: string;
}
export interface AssignClassificationParams {
    verification_id: string;
    label: string;
    reason?: string;
    auto_detected?: boolean;
}
export interface Classification {
    verification_id: string;
    label: string;
    level: number;
    reason: string | null;
    auto_detected: boolean;
    assigned_by: string;
    assigned_at: string;
}
export interface ClassificationSummary {
    total_classified: number;
    by_label: Record<string, number>;
    unclassified: number;
    highest_level_seen: number;
}
