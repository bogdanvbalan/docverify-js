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

import {
  AuthenticationError,
  DocVerifyError,
  RateLimitError,
  ValidationError,
} from "./errors";
import type {
  AbTest,
  AbTestListResponse,
  AdapterCreateResponse,
  AdapterDeleteResponse,
  AdapterListResponse,
  AdapterResponse,
  AddClaimAnnotationParams,
  AddClaimTagParams,
  AddMemberParams,
  AlertHistoryResponse,
  AlertListResponse,
  AlertRule,
  AlertRuleParams,
  AnalyticsParams,
  AnalyticsResponse,
  AuditLogParams,
  AuditLogResponse,
  BatchVerificationResponse,
  BatchVerifyParams,
  CacheConfig,
  CacheStats,
  ClaimAnnotationListResponse,
  ClaimTagListResponse,
  CompareParams,
  CompareResponse,
  ComplianceReport,
  ComplianceStatus,
  CreateAbTestParams,
  CreateAdapterParams,
  CreateModelVersionParams,
  CreateNamespaceParams,
  CreateSnapshotParams,
  CreateTeamParams,
  CreateTemplateParams,
  DashboardStats,
  DeadLetterListResponse,
  DeadLetterReplayResponse,
  DiagnosticsResponse,
  DocVerifyClientOptions,
  ExplanationResponse,
  ExportParams,
  FeedbackItem,
  FeedbackResponse,
  ForecastParams,
  ForecastResponse,
  GetFeedbackParams,
  HealthResponse,
  IpAllowlistResponse,
  JobListResponse,
  JobResponse,
  JobSubmitParams,
  Language,
  LanguageConfig,
  LanguageDetectResponse,
  LanguageListResponse,
  ModelVersion,
  ModelVersionListResponse,
  Namespace,
  NamespaceListResponse,
  PerformanceAnalyticsParams,
  PerformanceAnalyticsResponse,
  Policy,
  PolicyCreateParams,
  PolicyListResponse,
  PolicyUpdateParams,
  RetentionApplyResponse,
  RetentionPolicy,
  RotateKeyResponse,
  ScopesResponse,
  SearchClaimsParams,
  SearchClaimsResponse,
  SearchVerificationsParams,
  SearchVerificationsResponse,
  SecurityConfig,
  SecurityHeadersResponse,
  SetCacheConfigParams,
  SetIpAllowlistParams,
  SetLanguageConfigParams,
  SetRetentionParams,
  SetSecurityConfigParams,
  SnapshotDiffParams,
  SnapshotDiffResponse,
  SnapshotListResponse,
  SnapshotSummary,
  SSEEvent,
  SubmitFeedbackParams,
  Team,
  TeamListResponse,
  Template,
  TemplateListResponse,
  TeamMember,
  TeamMemberListResponse,
  TrendsParams,
  TrendsResponse,
  UpdateScopesParams,
  VerificationProfile,
  VerificationResponse,
  VerifyOptions,
  VerifyStreamParams,
  VerifyWithTemplateParams,
  WebhookDeleteResponse,
  WebhookDeliveryListResponse,
  WebhookListResponse,
  WebhookRetryResponse,
  WebhookStats,
  WebhookSubscribeParams,
  SetStatusParams,
  StatusResponse,
  AddSignOffParams,
  SignOff,
  SignOffListResponse,
  CostEstimateParams,
  CostEstimateResponse,
  CostSummaryResponse,
  CreateBudgetParams,
  Budget,
  BudgetListResponse,
  QualityAnalyticsResponse,
  QualityByDomainResponse,
  ClaimAnalyticsResponse,
  RecommendationsResponse,
  SetBaselineParams,
  DriftBaseline,
  DriftAnalysisResponse,
  AnomaliesResponse,
  HealthScoreResponse,
  ProvenanceResponse,
  GdprExportResponse,
  GdprForgetResponse,
  CertificationsResponse,
  RateLimitConfig,
  SetRateLimitParams,
  RateLimitStatus,
  CreateSandboxParams,
  Sandbox,
  SandboxListResponse,
  SandboxResetResponse,
  CreateExtractionRuleParams,
  UpdateExtractionRuleParams,
  ExtractionRule,
  ExtractionRuleListResponse,
  TestExtractionRulesParams,
  TestRulesResponse,
  CreateChangelogEntryParams,
  ChangelogEntry,
  ChangelogListResponse,
  CreateDeprecationParams,
  DeprecationNotice,
  DeprecationListResponse,
  CreateClassificationLabelParams,
  ClassificationLabel,
  AssignClassificationParams,
  Classification,
  ClassificationSummary,
} from "./types";

const DEFAULT_BASE_URL = "https://api.docverify.dev";
const DEFAULT_TIMEOUT = 120_000; // 120 seconds in ms

export class DocVerifyClient {
  private apiKey: string;
  private baseUrl: string;
  private timeout: number;

  constructor(options: DocVerifyClientOptions) {
    if (!options.apiKey.startsWith("dv_")) {
      throw new Error("API key must start with 'dv_'");
    }
    this.apiKey = options.apiKey;
    this.baseUrl = (options.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, "");
    this.timeout = options.timeout || DEFAULT_TIMEOUT;
  }

  /**
   * Verify AI-generated output against a source document.
   */
  async verify(options: VerifyOptions): Promise<VerificationResponse> {
    const payload = {
      source: options.source,
      source_type: options.source_type || "text",
      ai_output: options.ai_output,
      task_type: options.task_type || "extraction",
      domain: options.domain || "general",
      options: options.options || {},
    };
    return this.request<VerificationResponse>("POST", "/v1/verify", payload);
  }

  /**
   * Verify AI output against a file via multipart upload.
   * Sends the file directly to /v1/verify/file (no base64 encoding needed).
   */
  async verifyFile(
    fileContent: ArrayBuffer | Buffer | Blob,
    fileName: string,
    aiOutput: string,
    options?: {
      task_type?: "extraction" | "summary" | "analysis";
      domain?: "legal" | "financial" | "medical" | "general";
    }
  ): Promise<VerificationResponse> {
    const ext = fileName.split(".").pop()?.toLowerCase();
    if (!ext || !["pdf", "docx", "doc", "txt"].includes(ext)) {
      throw new DocVerifyError(`Unsupported file type: .${ext}. Use .pdf, .docx, or .txt`);
    }

    const formData = new FormData();

    // Convert to Blob for FormData
    let blob: Blob;
    if (typeof Blob !== "undefined" && fileContent instanceof Blob) {
      blob = fileContent;
    } else if (typeof Buffer !== "undefined" && fileContent instanceof Buffer) {
      blob = new Blob([new Uint8Array(fileContent)]);
    } else {
      blob = new Blob([fileContent as ArrayBuffer]);
    }

    formData.append("file", blob, fileName);
    formData.append("ai_output", aiOutput);
    formData.append("task_type", options?.task_type || "extraction");
    formData.append("domain", options?.domain || "general");

    const url = `${this.baseUrl}/v1/verify/file`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "User-Agent": "docverify-js/1.0.0",
        },
        body: formData,
        signal: controller.signal,
      });

      if (response.ok) {
        return (await response.json()) as VerificationResponse;
      }

      let detail: string;
      try {
        const errorData = await response.json();
        detail = errorData.detail || JSON.stringify(errorData);
      } catch {
        detail = await response.text();
      }

      if (response.status === 401 || response.status === 403) {
        throw new AuthenticationError(detail);
      }
      if (response.status === 422 || response.status === 413) {
        throw new ValidationError(detail);
      }
      if (response.status === 429) {
        throw new RateLimitError(detail);
      }

      throw new DocVerifyError(detail, response.status);
    } catch (error) {
      if (error instanceof DocVerifyError) throw error;
      if ((error as Error).name === "AbortError") {
        throw new DocVerifyError("Request timed out");
      }
      throw new DocVerifyError(`Connection failed: ${(error as Error).message}`);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Stream verification results via Server-Sent Events.
   * Returns an async generator that yields SSE event objects.
   */
  async *verifyStream(
    options: VerifyStreamParams
  ): AsyncGenerator<SSEEvent, void, unknown> {
    const payload = {
      source: options.source,
      source_type: options.source_type || "text",
      ai_output: options.ai_output,
      task_type: options.task_type || "extraction",
      domain: options.domain || "general",
    };

    const url = `${this.baseUrl}/v1/verify/stream`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
          "User-Agent": "docverify-js/1.0.0",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok) {
        let detail: string;
        try {
          const errorData = await response.json();
          detail = errorData.detail || JSON.stringify(errorData);
        } catch {
          detail = await response.text();
        }
        if (response.status === 401 || response.status === 403) {
          throw new AuthenticationError(detail);
        }
        if (response.status === 429) {
          throw new RateLimitError(detail);
        }
        throw new DocVerifyError(detail, response.status);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new DocVerifyError("No response body for streaming");
      }

      const decoder = new TextDecoder();
      let buffer = "";
      let currentEventType = "status";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;

          if (trimmed.startsWith("event:")) {
            currentEventType = trimmed.slice(6).trim();
          } else if (trimmed.startsWith("data:")) {
            const dataStr = trimmed.slice(5).trim();
            try {
              const data = JSON.parse(dataStr);
              yield { event_type: currentEventType, ...data } as SSEEvent;
            } catch {
              yield { event_type: currentEventType, raw: dataStr } as SSEEvent;
            }
          }
        }
      }
    } catch (error) {
      if (error instanceof DocVerifyError) throw error;
      if ((error as Error).name === "AbortError") {
        throw new DocVerifyError("Request timed out");
      }
      throw new DocVerifyError(`Connection failed: ${(error as Error).message}`);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Submit verdict correction feedback.
   */
  async submitFeedback(params: SubmitFeedbackParams): Promise<FeedbackResponse> {
    return this.request<FeedbackResponse>("POST", "/v1/feedback", params);
  }

  /**
   * Get feedback items for the authenticated API key.
   */
  async getFeedback(params?: GetFeedbackParams): Promise<FeedbackItem[]> {
    const searchParams = new URLSearchParams();
    if (params?.verification_id) searchParams.set("verification_id", params.verification_id);
    if (params?.status) searchParams.set("status", params.status);
    const query = searchParams.toString();
    const path = query ? `/v1/feedback?${query}` : "/v1/feedback";
    const response = await this.request<{ feedback: FeedbackItem[] }>("GET", path);
    return response.feedback;
  }

  /**
   * Verify multiple AI outputs against a single source document.
   */
  async batchVerify(params: BatchVerifyParams): Promise<BatchVerificationResponse> {
    return this.request<BatchVerificationResponse>("POST", "/v1/verify/batch", params);
  }

  /**
   * Compare multiple AI outputs against a single source document.
   * Runs batch verification then cross-compares claims across outputs.
   */
  async compare(params: CompareParams): Promise<CompareResponse> {
    return this.request<CompareResponse>("POST", "/v1/verify/compare", params);
  }

  /**
   * Create a custom LoRA adapter from labeled NLI data.
   */
  async createAdapter(params: CreateAdapterParams): Promise<AdapterCreateResponse> {
    return this.request<AdapterCreateResponse>("POST", "/v1/adapters", params);
  }

  /**
   * List custom adapters for the authenticated API key.
   */
  async listAdapters(): Promise<AdapterResponse[]> {
    const response = await this.request<AdapterListResponse>("GET", "/v1/adapters");
    return response.adapters;
  }

  /**
   * Delete a custom adapter.
   */
  async deleteAdapter(adapterId: string): Promise<AdapterDeleteResponse> {
    return this.request<AdapterDeleteResponse>("DELETE", `/v1/adapters/${adapterId}`);
  }

  /**
   * Get dashboard statistics for the authenticated API key.
   */
  async getDashboardStats(): Promise<DashboardStats> {
    return this.request<DashboardStats>("GET", "/v1/dashboard/stats");
  }

  /**
   * Get comprehensive system diagnostics.
   */
  async getDiagnostics(): Promise<DiagnosticsResponse> {
    return this.request<DiagnosticsResponse>("GET", "/v1/diagnostics");
  }

  /**
   * Get audit log entries for the authenticated API key.
   */
  async getAuditLogs(params?: AuditLogParams): Promise<AuditLogResponse> {
    const searchParams = new URLSearchParams();
    if (params?.limit !== undefined) searchParams.set("limit", String(params.limit));
    if (params?.offset !== undefined) searchParams.set("offset", String(params.offset));
    if (params?.action) searchParams.set("action", params.action);
    if (params?.start_date) searchParams.set("start_date", params.start_date);
    if (params?.end_date) searchParams.set("end_date", params.end_date);
    const query = searchParams.toString();
    const path = query ? `/v1/audit/logs?${query}` : "/v1/audit/logs";
    return this.request<AuditLogResponse>("GET", path);
  }

  /**
   * Download a PDF verification report.
   * Returns the PDF as an ArrayBuffer.
   */
  async getReport(verificationId: string): Promise<ArrayBuffer> {
    const url = `${this.baseUrl}/v1/reports/${verificationId}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "User-Agent": "docverify-js/1.0.0",
        },
        signal: controller.signal,
      });

      if (response.ok) {
        return await response.arrayBuffer();
      }

      let detail: string;
      try {
        const errorData = await response.json();
        detail = errorData.detail || JSON.stringify(errorData);
      } catch {
        detail = await response.text();
      }

      if (response.status === 401 || response.status === 403) {
        throw new AuthenticationError(detail);
      }
      if (response.status === 404) {
        throw new DocVerifyError(detail, 404);
      }
      throw new DocVerifyError(detail, response.status);
    } catch (error) {
      if (error instanceof DocVerifyError) throw error;
      if ((error as Error).name === "AbortError") {
        throw new DocVerifyError("Request timed out");
      }
      throw new DocVerifyError(`Connection failed: ${(error as Error).message}`);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Subscribe a webhook URL for event notifications.
   */
  async subscribeWebhook(params: WebhookSubscribeParams): Promise<{ webhook_id: string; url: string; events: string[]; status: string }> {
    return this.request("POST", "/v1/webhooks/subscribe", params);
  }

  /**
   * List active webhook subscriptions.
   */
  async listWebhooks(): Promise<WebhookListResponse> {
    return this.request<WebhookListResponse>("GET", "/v1/webhooks");
  }

  /**
   * Delete a webhook subscription.
   */
  async deleteWebhook(webhookId: string): Promise<WebhookDeleteResponse> {
    return this.request<WebhookDeleteResponse>("DELETE", `/v1/webhooks/${webhookId}`);
  }

  // ------------------------------------------------------------------
  // Sprint 13: Key management, teams, IP allowlist, export, analytics
  // ------------------------------------------------------------------

  /**
   * Rotate the current API key.
   */
  async rotateKey(): Promise<RotateKeyResponse> {
    return this.request<RotateKeyResponse>("POST", "/v1/keys/rotate");
  }

  /**
   * Get the current scopes for the authenticated API key.
   */
  async getScopes(): Promise<ScopesResponse> {
    return this.request<ScopesResponse>("GET", "/v1/keys/scopes");
  }

  /**
   * Update scopes for the authenticated API key.
   */
  async updateScopes(params: UpdateScopesParams): Promise<ScopesResponse> {
    return this.request<ScopesResponse>("PUT", "/v1/keys/scopes", params);
  }

  /**
   * Create a new team.
   */
  async createTeam(params: CreateTeamParams): Promise<Team> {
    return this.request<Team>("POST", "/v1/teams", params);
  }

  /**
   * List teams the current API key belongs to.
   */
  async listTeams(): Promise<TeamListResponse> {
    return this.request<TeamListResponse>("GET", "/v1/teams");
  }

  /**
   * Get team details.
   */
  async getTeam(teamId: string): Promise<Team> {
    return this.request<Team>("GET", `/v1/teams/${teamId}`);
  }

  /**
   * Add a member to a team.
   */
  async addTeamMember(teamId: string, params: AddMemberParams): Promise<TeamMember> {
    return this.request<TeamMember>("POST", `/v1/teams/${teamId}/members`, params);
  }

  /**
   * List members of a team.
   */
  async listTeamMembers(teamId: string): Promise<TeamMemberListResponse> {
    return this.request<TeamMemberListResponse>("GET", `/v1/teams/${teamId}/members`);
  }

  /**
   * Remove a member from a team.
   */
  async removeTeamMember(teamId: string, memberId: string): Promise<{ status: string }> {
    return this.request<{ status: string }>("DELETE", `/v1/teams/${teamId}/members/${memberId}`);
  }

  /**
   * Get the current IP allowlist.
   */
  async getIpAllowlist(): Promise<IpAllowlistResponse> {
    return this.request<IpAllowlistResponse>("GET", "/v1/keys/ip-allowlist");
  }

  /**
   * Set the IP allowlist.
   */
  async setIpAllowlist(params: SetIpAllowlistParams): Promise<IpAllowlistResponse> {
    return this.request<IpAllowlistResponse>("PUT", "/v1/keys/ip-allowlist", params);
  }

  /**
   * Clear the IP allowlist (disable enforcement).
   */
  async clearIpAllowlist(): Promise<{ api_key_id: string; status: string }> {
    return this.request<{ api_key_id: string; status: string }>("DELETE", "/v1/keys/ip-allowlist");
  }

  /**
   * Export audit logs as JSON or CSV.
   * Returns JSON object for format="json", or raw response for "csv".
   */
  async exportAudit(params?: ExportParams): Promise<{ events: unknown[] }> {
    const searchParams = new URLSearchParams();
    if (params?.format) searchParams.set("format", params.format);
    if (params?.start_date) searchParams.set("start_date", params.start_date);
    if (params?.end_date) searchParams.set("end_date", params.end_date);
    if (params?.action) searchParams.set("action", params.action);
    const query = searchParams.toString();
    const path = query ? `/v1/export/audit?${query}` : "/v1/export/audit";
    return this.request<{ events: unknown[] }>("GET", path);
  }

  /**
   * Export verification history as JSON or CSV.
   */
  async exportVerifications(params?: ExportParams): Promise<{ verifications: unknown[] }> {
    const searchParams = new URLSearchParams();
    if (params?.format) searchParams.set("format", params.format);
    if (params?.start_date) searchParams.set("start_date", params.start_date);
    if (params?.end_date) searchParams.set("end_date", params.end_date);
    const query = searchParams.toString();
    const path = query ? `/v1/export/verifications?${query}` : "/v1/export/verifications";
    return this.request<{ verifications: unknown[] }>("GET", path);
  }

  /**
   * Get usage analytics.
   */
  async getAnalytics(params?: AnalyticsParams): Promise<AnalyticsResponse> {
    const searchParams = new URLSearchParams();
    if (params?.start_date) searchParams.set("start_date", params.start_date);
    if (params?.end_date) searchParams.set("end_date", params.end_date);
    if (params?.group_by) searchParams.set("group_by", params.group_by);
    const query = searchParams.toString();
    const path = query ? `/v1/analytics?${query}` : "/v1/analytics";
    return this.request<AnalyticsResponse>("GET", path);
  }

  // ------------------------------------------------------------------
  // Sprint 14: Templates, retention, namespaces
  // ------------------------------------------------------------------

  /**
   * List all verification templates (built-in + custom).
   */
  async listTemplates(): Promise<TemplateListResponse> {
    return this.request<TemplateListResponse>("GET", "/v1/templates");
  }

  /**
   * Create a custom verification template.
   */
  async createTemplate(params: CreateTemplateParams): Promise<Template> {
    return this.request<Template>("POST", "/v1/templates", params);
  }

  /**
   * Get a template by ID.
   */
  async getTemplate(templateId: string): Promise<Template> {
    return this.request<Template>("GET", `/v1/templates/${templateId}`);
  }

  /**
   * Delete a custom template.
   */
  async deleteTemplate(templateId: string): Promise<{ status: string; template_id: string }> {
    return this.request<{ status: string; template_id: string }>("DELETE", `/v1/templates/${templateId}`);
  }

  /**
   * Verify AI output using a template's preset configuration.
   */
  async verifyWithTemplate(templateId: string, params: VerifyWithTemplateParams): Promise<VerificationResponse> {
    return this.request<VerificationResponse>("POST", `/v1/verify/template/${templateId}`, params);
  }

  /**
   * Get the current data retention policy.
   */
  async getRetention(): Promise<RetentionPolicy> {
    return this.request<RetentionPolicy>("GET", "/v1/retention");
  }

  /**
   * Set data retention policy.
   */
  async setRetention(params: SetRetentionParams): Promise<RetentionPolicy> {
    return this.request<RetentionPolicy>("PUT", "/v1/retention", params);
  }

  /**
   * Manually trigger retention cleanup.
   */
  async applyRetention(): Promise<RetentionApplyResponse> {
    return this.request<RetentionApplyResponse>("POST", "/v1/retention/apply");
  }

  /**
   * Remove retention policy (disable auto-cleanup).
   */
  async clearRetention(): Promise<{ status: string }> {
    return this.request<{ status: string }>("DELETE", "/v1/retention");
  }

  /**
   * List all namespaces for the authenticated API key.
   */
  async listNamespaces(): Promise<NamespaceListResponse> {
    return this.request<NamespaceListResponse>("GET", "/v1/namespaces");
  }

  /**
   * Create a new namespace.
   */
  async createNamespace(params: CreateNamespaceParams): Promise<Namespace> {
    return this.request<Namespace>("POST", "/v1/namespaces", params);
  }

  /**
   * Delete a namespace.
   */
  async deleteNamespace(namespaceId: string): Promise<{ status: string; namespace_id: string }> {
    return this.request<{ status: string; namespace_id: string }>("DELETE", `/v1/namespaces/${namespaceId}`);
  }

  // ------------------------------------------------------------------
  // Sprint 15: Explanations, jobs, alerts, policies, webhook deliveries
  // ------------------------------------------------------------------

  /**
   * Get detailed explanations for a verification result.
   */
  async getExplanation(verificationId: string): Promise<ExplanationResponse> {
    return this.request<ExplanationResponse>("GET", `/v1/verify/${verificationId}/explain`);
  }

  /**
   * Submit an async verification job.
   */
  async submitJob(params: JobSubmitParams): Promise<JobResponse> {
    return this.request<JobResponse>("POST", "/v1/jobs", params);
  }

  /**
   * Get job detail and results when completed.
   */
  async getJob(jobId: string): Promise<JobResponse> {
    return this.request<JobResponse>("GET", `/v1/jobs/${jobId}`);
  }

  /**
   * List jobs for the authenticated API key.
   */
  async listJobs(): Promise<JobListResponse> {
    return this.request<JobListResponse>("GET", "/v1/jobs");
  }

  /**
   * Cancel a pending job.
   */
  async cancelJob(jobId: string): Promise<{ job_id: string; status: string }> {
    return this.request<{ job_id: string; status: string }>("DELETE", `/v1/jobs/${jobId}`);
  }

  /**
   * Get delivery attempts for a webhook subscription.
   */
  async getWebhookDeliveries(webhookId: string): Promise<WebhookDeliveryListResponse> {
    return this.request<WebhookDeliveryListResponse>("GET", `/v1/webhooks/${webhookId}/deliveries`);
  }

  /**
   * Retry a failed webhook delivery.
   */
  async retryWebhookDelivery(webhookId: string, deliveryId: string): Promise<WebhookRetryResponse> {
    return this.request<WebhookRetryResponse>("POST", `/v1/webhooks/${webhookId}/deliveries/${deliveryId}/retry`);
  }

  /**
   * Create a usage alert rule.
   */
  async createAlert(params: AlertRuleParams): Promise<AlertRule> {
    return this.request<AlertRule>("POST", "/v1/alerts", params);
  }

  /**
   * List active alert rules.
   */
  async listAlerts(): Promise<AlertListResponse> {
    return this.request<AlertListResponse>("GET", "/v1/alerts");
  }

  /**
   * Delete an alert rule.
   */
  async deleteAlert(alertId: string): Promise<{ alert_id: string; status: string }> {
    return this.request<{ alert_id: string; status: string }>("DELETE", `/v1/alerts/${alertId}`);
  }

  /**
   * List triggered alert events.
   */
  async getAlertHistory(): Promise<AlertHistoryResponse> {
    return this.request<AlertHistoryResponse>("GET", "/v1/alerts/history");
  }

  /**
   * Create a verification policy.
   */
  async createPolicy(params: PolicyCreateParams): Promise<Policy> {
    return this.request<Policy>("POST", "/v1/policies", params);
  }

  /**
   * List policies for the authenticated API key.
   */
  async listPolicies(): Promise<PolicyListResponse> {
    return this.request<PolicyListResponse>("GET", "/v1/policies");
  }

  /**
   * Get policy detail.
   */
  async getPolicy(policyId: string): Promise<Policy> {
    return this.request<Policy>("GET", `/v1/policies/${policyId}`);
  }

  /**
   * Update a policy.
   */
  async updatePolicy(policyId: string, params: PolicyUpdateParams): Promise<Policy> {
    return this.request<Policy>("PUT", `/v1/policies/${policyId}`, params);
  }

  /**
   * Delete a policy.
   */
  async deletePolicy(policyId: string): Promise<{ policy_id: string; status: string }> {
    return this.request<{ policy_id: string; status: string }>("DELETE", `/v1/policies/${policyId}`);
  }

  // ------------------------------------------------------------------
  // Sprint 16: Languages, model versions, cache, webhooks DLQ, compliance
  // ------------------------------------------------------------------

  /**
   * List supported languages with status.
   */
  async listLanguages(): Promise<LanguageListResponse> {
    return this.request<LanguageListResponse>("GET", "/v1/languages");
  }

  /**
   * Detect language from text.
   */
  async detectLanguage(text: string): Promise<LanguageDetectResponse> {
    const params = new URLSearchParams({ text });
    return this.request<LanguageDetectResponse>("GET", `/v1/languages/detect?${params}`);
  }

  /**
   * Get language preferences.
   */
  async getLanguageConfig(): Promise<LanguageConfig> {
    return this.request<LanguageConfig>("GET", "/v1/languages/config");
  }

  /**
   * Set language preferences.
   */
  async setLanguageConfig(params: SetLanguageConfigParams): Promise<LanguageConfig> {
    return this.request<LanguageConfig>("PUT", "/v1/languages/config", params);
  }

  /**
   * List registered model versions.
   */
  async listModelVersions(): Promise<ModelVersionListResponse> {
    return this.request<ModelVersionListResponse>("GET", "/v1/models/versions");
  }

  /**
   * Register a new model version.
   */
  async createModelVersion(params: CreateModelVersionParams): Promise<ModelVersion> {
    return this.request<ModelVersion>("POST", "/v1/models/versions", params);
  }

  /**
   * Get model version detail.
   */
  async getModelVersion(versionId: string): Promise<ModelVersion> {
    return this.request<ModelVersion>("GET", `/v1/models/versions/${versionId}`);
  }

  /**
   * Retire a model version.
   */
  async retireModelVersion(versionId: string): Promise<{ version_id: string; status: string }> {
    return this.request<{ version_id: string; status: string }>("DELETE", `/v1/models/versions/${versionId}`);
  }

  /**
   * Create an A/B test between two model versions.
   */
  async createAbTest(params: CreateAbTestParams): Promise<AbTest> {
    return this.request<AbTest>("POST", "/v1/models/ab-tests", params);
  }

  /**
   * List A/B tests.
   */
  async listAbTests(): Promise<AbTestListResponse> {
    return this.request<AbTestListResponse>("GET", "/v1/models/ab-tests");
  }

  /**
   * Get A/B test detail with results.
   */
  async getAbTest(testId: string): Promise<AbTest> {
    return this.request<AbTest>("GET", `/v1/models/ab-tests/${testId}`);
  }

  /**
   * Cancel an A/B test.
   */
  async cancelAbTest(testId: string): Promise<{ test_id: string; status: string }> {
    return this.request<{ test_id: string; status: string }>("DELETE", `/v1/models/ab-tests/${testId}`);
  }

  /**
   * Get semantic cache statistics.
   */
  async getCacheStats(): Promise<CacheStats> {
    return this.request<CacheStats>("GET", "/v1/cache/stats");
  }

  /**
   * Clear semantic cache.
   */
  async clearCache(): Promise<{ cleared_entries: number }> {
    return this.request<{ cleared_entries: number }>("DELETE", "/v1/cache");
  }

  /**
   * Get cache settings.
   */
  async getCacheConfig(): Promise<CacheConfig> {
    return this.request<CacheConfig>("GET", "/v1/cache/config");
  }

  /**
   * Update cache settings.
   */
  async setCacheConfig(params: SetCacheConfigParams): Promise<CacheConfig> {
    return this.request<CacheConfig>("PUT", "/v1/cache/config", params);
  }

  /**
   * Get delivery statistics for a webhook.
   */
  async getWebhookStats(webhookId: string): Promise<WebhookStats> {
    return this.request<WebhookStats>("GET", `/v1/webhooks/${webhookId}/stats`);
  }

  /**
   * List dead letter queue entries for a webhook.
   */
  async listDeadLetter(webhookId: string): Promise<DeadLetterListResponse> {
    return this.request<DeadLetterListResponse>("GET", `/v1/webhooks/${webhookId}/dead-letter`);
  }

  /**
   * Re-enqueue a dead letter entry for retry.
   */
  async replayDeadLetter(webhookId: string, entryId: string): Promise<DeadLetterReplayResponse> {
    return this.request<DeadLetterReplayResponse>("POST", `/v1/webhooks/${webhookId}/dead-letter/${entryId}/replay`);
  }

  /**
   * Dismiss a dead letter entry.
   */
  async dismissDeadLetter(webhookId: string, entryId: string): Promise<{ entry_id: string; status: string }> {
    return this.request<{ entry_id: string; status: string }>("DELETE", `/v1/webhooks/${webhookId}/dead-letter/${entryId}`);
  }

  /**
   * Get comprehensive compliance posture.
   */
  async getComplianceStatus(): Promise<ComplianceStatus> {
    return this.request<ComplianceStatus>("GET", "/v1/compliance/status");
  }

  /**
   * Get full compliance report.
   */
  async getComplianceReport(): Promise<ComplianceReport> {
    return this.request<ComplianceReport>("GET", "/v1/compliance/report");
  }

  /**
   * List security headers applied to all API responses.
   */
  async getSecurityHeaders(): Promise<SecurityHeadersResponse> {
    return this.request<SecurityHeadersResponse>("GET", "/v1/security/headers");
  }

  /**
   * Get security settings.
   */
  async getSecurityConfig(): Promise<SecurityConfig> {
    return this.request<SecurityConfig>("GET", "/v1/security/config");
  }

  /**
   * Update security settings.
   */
  async setSecurityConfig(params: SetSecurityConfigParams): Promise<SecurityConfig> {
    return this.request<SecurityConfig>("PUT", "/v1/security/config", params);
  }

  // ------------------------------------------------------------------
  // Sprint 17: Search
  // ------------------------------------------------------------------

  /**
   * Search verification history with filters.
   */
  async searchVerifications(params?: SearchVerificationsParams): Promise<SearchVerificationsResponse> {
    const query = params ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
    return this.request<SearchVerificationsResponse>("GET", `/v1/search/verifications${query}`);
  }

  /**
   * Search individual claims across verifications.
   */
  async searchClaims(params?: SearchClaimsParams): Promise<SearchClaimsResponse> {
    const query = params ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
    return this.request<SearchClaimsResponse>("GET", `/v1/search/claims${query}`);
  }

  // ------------------------------------------------------------------
  // Sprint 17: Profiling
  // ------------------------------------------------------------------

  /**
   * Get timing breakdown for a verification.
   */
  async getVerificationProfile(verificationId: string): Promise<VerificationProfile> {
    return this.request<VerificationProfile>("GET", `/v1/verify/${verificationId}/profile`);
  }

  /**
   * Get aggregate performance statistics.
   */
  async getPerformanceAnalytics(params?: PerformanceAnalyticsParams): Promise<PerformanceAnalyticsResponse> {
    const query = params ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
    return this.request<PerformanceAnalyticsResponse>("GET", `/v1/analytics/performance${query}`);
  }

  // ------------------------------------------------------------------
  // Sprint 17: Claim metadata
  // ------------------------------------------------------------------

  /**
   * Add a tag to a claim.
   */
  async addClaimTag(verificationId: string, params: AddClaimTagParams): Promise<{ tag_id: string; tag: string; claim_index: number }> {
    return this.request("POST", `/v1/claims/${verificationId}/tags`, params);
  }

  /**
   * List tags for a verification.
   */
  async listClaimTags(verificationId: string): Promise<ClaimTagListResponse> {
    return this.request<ClaimTagListResponse>("GET", `/v1/claims/${verificationId}/tags`);
  }

  /**
   * Delete a claim tag.
   */
  async deleteClaimTag(verificationId: string, tagId: string): Promise<{ tag_id: string; deleted: boolean }> {
    return this.request("DELETE", `/v1/claims/${verificationId}/tags/${tagId}`);
  }

  /**
   * Add an annotation to a claim.
   */
  async addClaimAnnotation(verificationId: string, params: AddClaimAnnotationParams): Promise<{ annotation_id: string; type: string; text: string }> {
    return this.request("POST", `/v1/claims/${verificationId}/annotations`, params);
  }

  /**
   * List annotations for a verification.
   */
  async listClaimAnnotations(verificationId: string): Promise<ClaimAnnotationListResponse> {
    return this.request<ClaimAnnotationListResponse>("GET", `/v1/claims/${verificationId}/annotations`);
  }

  /**
   * Delete a claim annotation.
   */
  async deleteClaimAnnotation(verificationId: string, annotationId: string): Promise<{ annotation_id: string; deleted: boolean }> {
    return this.request("DELETE", `/v1/claims/${verificationId}/annotations/${annotationId}`);
  }

  // ------------------------------------------------------------------
  // Sprint 17: Snapshots
  // ------------------------------------------------------------------

  /**
   * Create a snapshot from a verification result.
   */
  async createSnapshot(params: CreateSnapshotParams): Promise<SnapshotSummary> {
    return this.request<SnapshotSummary>("POST", "/v1/snapshots", params);
  }

  /**
   * List snapshots.
   */
  async listSnapshots(params?: { limit?: number; offset?: number }): Promise<SnapshotListResponse> {
    const query = params ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
    return this.request<SnapshotListResponse>("GET", `/v1/snapshots${query}`);
  }

  /**
   * Get snapshot detail with full verification data.
   */
  async getSnapshot(snapshotId: string): Promise<Record<string, unknown>> {
    return this.request("GET", `/v1/snapshots/${snapshotId}`);
  }

  /**
   * Delete a snapshot.
   */
  async deleteSnapshot(snapshotId: string): Promise<{ snapshot_id: string; deleted: boolean }> {
    return this.request("DELETE", `/v1/snapshots/${snapshotId}`);
  }

  /**
   * Compare two snapshots.
   */
  async diffSnapshots(params: SnapshotDiffParams): Promise<SnapshotDiffResponse> {
    return this.request<SnapshotDiffResponse>("GET", `/v1/snapshots/diff?a=${params.a}&b=${params.b}`);
  }

  // ------------------------------------------------------------------
  // Sprint 17: Forecasting
  // ------------------------------------------------------------------

  /**
   * Predict future usage.
   */
  async getUsageForecast(params?: ForecastParams): Promise<ForecastResponse> {
    const query = params?.days ? `?days=${params.days}` : "";
    return this.request<ForecastResponse>("GET", `/v1/analytics/forecast${query}`);
  }

  /**
   * Analyze usage patterns.
   */
  async getUsageTrends(params?: TrendsParams): Promise<TrendsResponse> {
    const query = params?.period_days ? `?period_days=${params.period_days}` : "";
    return this.request<TrendsResponse>("GET", `/v1/analytics/trends${query}`);
  }

  // ------------------------------------------------------------------
  // Sprint 18: Workflows, costs, quality, drift, provenance
  // ------------------------------------------------------------------

  /**
   * Transition verification workflow status.
   */
  async setVerificationStatus(verificationId: string, params: SetStatusParams): Promise<StatusResponse> {
    return this.request<StatusResponse>("POST", `/v1/verifications/${verificationId}/status`, params);
  }

  /**
   * Get current workflow status and history.
   */
  async getVerificationStatus(verificationId: string): Promise<StatusResponse> {
    return this.request<StatusResponse>("GET", `/v1/verifications/${verificationId}/status`);
  }

  /**
   * Add a sign-off to a verification.
   */
  async addSignOff(verificationId: string, params: AddSignOffParams): Promise<SignOff> {
    return this.request<SignOff>("POST", `/v1/verifications/${verificationId}/sign-off`, params);
  }

  /**
   * List sign-offs for a verification.
   */
  async listSignOffs(verificationId: string): Promise<SignOffListResponse> {
    return this.request<SignOffListResponse>("GET", `/v1/verifications/${verificationId}/sign-offs`);
  }

  /**
   * Estimate cost for a verification.
   */
  async estimateCost(params: CostEstimateParams): Promise<CostEstimateResponse> {
    return this.request<CostEstimateResponse>("POST", "/v1/costs/estimate", params);
  }

  /**
   * Get spending summary.
   */
  async getCostSummary(): Promise<CostSummaryResponse> {
    return this.request<CostSummaryResponse>("GET", "/v1/costs/summary");
  }

  /**
   * Create a budget.
   */
  async createBudget(params: CreateBudgetParams): Promise<Budget> {
    return this.request<Budget>("POST", "/v1/budgets", params);
  }

  /**
   * List budgets.
   */
  async listBudgets(): Promise<BudgetListResponse> {
    return this.request<BudgetListResponse>("GET", "/v1/budgets");
  }

  /**
   * Delete a budget.
   */
  async deleteBudget(budgetId: string): Promise<{ budget_id: string; status: string }> {
    return this.request<{ budget_id: string; status: string }>("DELETE", `/v1/budgets/${budgetId}`);
  }

  /**
   * Get overall quality statistics.
   */
  async getQualityAnalytics(): Promise<QualityAnalyticsResponse> {
    return this.request<QualityAnalyticsResponse>("GET", "/v1/analytics/quality");
  }

  /**
   * Get per-domain quality breakdown.
   */
  async getQualityByDomain(): Promise<QualityByDomainResponse> {
    return this.request<QualityByDomainResponse>("GET", "/v1/analytics/quality/by-domain");
  }

  /**
   * Get claim-level quality analytics.
   */
  async getQualityClaims(): Promise<ClaimAnalyticsResponse> {
    return this.request<ClaimAnalyticsResponse>("GET", "/v1/analytics/quality/claims");
  }

  /**
   * Get heuristic improvement recommendations.
   */
  async getRecommendations(): Promise<RecommendationsResponse> {
    return this.request<RecommendationsResponse>("GET", "/v1/analytics/recommendations");
  }

  /**
   * Set drift detection baseline.
   */
  async setDriftBaseline(params: SetBaselineParams): Promise<DriftBaseline> {
    return this.request<DriftBaseline>("POST", "/v1/monitoring/baseline", params);
  }

  /**
   * Get drift analysis against stored baseline.
   */
  async getDriftAnalysis(params?: { domain?: string; window_days?: number }): Promise<DriftAnalysisResponse> {
    const query = params ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
    return this.request<DriftAnalysisResponse>("GET", `/v1/monitoring/drift${query}`);
  }

  /**
   * Get anomaly detection results.
   */
  async getAnomalies(): Promise<AnomaliesResponse> {
    return this.request<AnomaliesResponse>("GET", "/v1/monitoring/anomalies");
  }

  /**
   * Get composite model health score (0-100).
   */
  async getHealthScore(): Promise<HealthScoreResponse> {
    return this.request<HealthScoreResponse>("GET", "/v1/monitoring/health-score");
  }

  /**
   * Get data lineage for a verification.
   */
  async getProvenance(verificationId: string): Promise<ProvenanceResponse> {
    return this.request<ProvenanceResponse>("GET", `/v1/provenance/${verificationId}`);
  }

  /**
   * Export all data for the authenticated API key (GDPR).
   */
  async gdprExport(): Promise<GdprExportResponse> {
    return this.request<GdprExportResponse>("GET", "/v1/compliance/gdpr/export");
  }

  /**
   * Right to be forgotten — clear all data.
   */
  async gdprForget(): Promise<GdprForgetResponse> {
    return this.request<GdprForgetResponse>("DELETE", "/v1/compliance/gdpr/forget");
  }

  /**
   * Get compliance certification self-assessments.
   */
  async getCertifications(): Promise<CertificationsResponse> {
    return this.request<CertificationsResponse>("GET", "/v1/compliance/certifications");
  }

  // ------------------------------------------------------------------
  // Sprint 19: Rate limits, sandboxes, extraction rules, changelog, classification
  // ------------------------------------------------------------------

  /**
   * View effective rate limits for caller.
   */
  async getRateLimits(): Promise<RateLimitConfig> {
    return this.request<RateLimitConfig>("GET", "/v1/rate-limits");
  }

  /**
   * Set custom rate limit overrides.
   */
  async setRateLimits(params: SetRateLimitParams): Promise<RateLimitConfig> {
    return this.request<RateLimitConfig>("PUT", "/v1/rate-limits", params);
  }

  /**
   * Reset rate limits to tier defaults.
   */
  async resetRateLimits(): Promise<{ status: string }> {
    return this.request<{ status: string }>("DELETE", "/v1/rate-limits");
  }

  /**
   * Get real-time rate limit usage status.
   */
  async getRateLimitStatus(): Promise<RateLimitStatus> {
    return this.request<RateLimitStatus>("GET", "/v1/rate-limits/status");
  }

  /**
   * Create a sandbox environment.
   */
  async createSandbox(params: CreateSandboxParams): Promise<Sandbox> {
    return this.request<Sandbox>("POST", "/v1/sandboxes", params);
  }

  /**
   * List sandbox environments.
   */
  async listSandboxes(): Promise<SandboxListResponse> {
    return this.request<SandboxListResponse>("GET", "/v1/sandboxes");
  }

  /**
   * Get sandbox detail.
   */
  async getSandbox(sandboxId: string): Promise<Sandbox> {
    return this.request<Sandbox>("GET", `/v1/sandboxes/${sandboxId}`);
  }

  /**
   * Reset sandbox data.
   */
  async resetSandbox(sandboxId: string): Promise<SandboxResetResponse> {
    return this.request<SandboxResetResponse>("POST", `/v1/sandboxes/${sandboxId}/reset`);
  }

  /**
   * Delete a sandbox.
   */
  async deleteSandbox(sandboxId: string): Promise<{ status: string }> {
    return this.request<{ status: string }>("DELETE", `/v1/sandboxes/${sandboxId}`);
  }

  /**
   * Create a custom extraction rule.
   */
  async createExtractionRule(params: CreateExtractionRuleParams): Promise<ExtractionRule> {
    return this.request<ExtractionRule>("POST", "/v1/extraction-rules", params);
  }

  /**
   * List extraction rules.
   */
  async listExtractionRules(params?: { domain?: string; enabled?: boolean }): Promise<ExtractionRuleListResponse> {
    const query = params ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
    return this.request<ExtractionRuleListResponse>("GET", `/v1/extraction-rules${query}`);
  }

  /**
   * Update an extraction rule.
   */
  async updateExtractionRule(ruleId: string, params: UpdateExtractionRuleParams): Promise<ExtractionRule> {
    return this.request<ExtractionRule>("PUT", `/v1/extraction-rules/${ruleId}`, params);
  }

  /**
   * Delete an extraction rule.
   */
  async deleteExtractionRule(ruleId: string): Promise<{ status: string }> {
    return this.request<{ status: string }>("DELETE", `/v1/extraction-rules/${ruleId}`);
  }

  /**
   * Test extraction rules against text.
   */
  async testExtractionRules(params: TestExtractionRulesParams): Promise<TestRulesResponse> {
    return this.request<TestRulesResponse>("POST", "/v1/extraction-rules/test", params);
  }

  /**
   * List changelog entries.
   */
  async getChangelog(params?: { version?: string; type?: string; limit?: number; offset?: number }): Promise<ChangelogListResponse> {
    const query = params ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
    return this.request<ChangelogListResponse>("GET", `/v1/changelog${query}`);
  }

  /**
   * Create a changelog entry (admin).
   */
  async createChangelogEntry(params: CreateChangelogEntryParams): Promise<ChangelogEntry> {
    return this.request<ChangelogEntry>("POST", "/v1/changelog", params);
  }

  /**
   * List deprecation notices.
   */
  async listDeprecations(params?: { status?: string }): Promise<DeprecationListResponse> {
    const query = params ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
    return this.request<DeprecationListResponse>("GET", `/v1/deprecations${query}`);
  }

  /**
   * Create a deprecation notice (admin).
   */
  async createDeprecation(params: CreateDeprecationParams): Promise<DeprecationNotice> {
    return this.request<DeprecationNotice>("POST", "/v1/deprecations", params);
  }

  /**
   * Acknowledge a deprecation notice.
   */
  async acknowledgeDeprecation(noticeId: string): Promise<{ notice_id: string; acknowledged: boolean; acknowledged_at: string }> {
    return this.request<{ notice_id: string; acknowledged: boolean; acknowledged_at: string }>("POST", `/v1/deprecations/${noticeId}/acknowledge`);
  }

  /**
   * List all classification labels (builtin + custom).
   */
  async listClassificationLabels(): Promise<{ labels: ClassificationLabel[] }> {
    return this.request<{ labels: ClassificationLabel[] }>("GET", "/v1/classifications/labels");
  }

  /**
   * Create a custom classification label.
   */
  async createClassificationLabel(params: CreateClassificationLabelParams): Promise<ClassificationLabel> {
    return this.request<ClassificationLabel>("POST", "/v1/classifications/labels", params);
  }

  /**
   * Assign a classification label to a verification.
   */
  async assignClassification(params: AssignClassificationParams): Promise<Classification> {
    return this.request<Classification>("POST", "/v1/classifications/assign", params);
  }

  /**
   * Get classification for a verification.
   */
  async getClassification(verificationId: string): Promise<Classification> {
    return this.request<Classification>("GET", `/v1/classifications/${verificationId}`);
  }

  /**
   * Get classification summary counts.
   */
  async getClassificationSummary(): Promise<ClassificationSummary> {
    return this.request<ClassificationSummary>("GET", "/v1/classifications/summary");
  }

  /**
   * Check API health status.
   */
  async getHealth(): Promise<HealthResponse> {
    return this.request<HealthResponse>("GET", "/health");
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const init: RequestInit = {
        method,
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
          "User-Agent": "docverify-js/1.0.0",
        },
        signal: controller.signal,
      };
      if (body) {
        init.body = JSON.stringify(body);
      }

      const response = await fetch(url, init);

      if (response.ok) {
        return (await response.json()) as T;
      }

      // Map HTTP errors to SDK exceptions
      let detail: string;
      try {
        const errorData = await response.json();
        detail = errorData.detail || JSON.stringify(errorData);
      } catch {
        detail = await response.text();
      }

      if (response.status === 401 || response.status === 403) {
        throw new AuthenticationError(detail);
      }
      if (response.status === 422) {
        throw new ValidationError(detail);
      }
      if (response.status === 429) {
        throw new RateLimitError(detail);
      }

      throw new DocVerifyError(detail, response.status);
    } catch (error) {
      if (error instanceof DocVerifyError) throw error;
      if ((error as Error).name === "AbortError") {
        throw new DocVerifyError("Request timed out");
      }
      throw new DocVerifyError(`Connection failed: ${(error as Error).message}`);
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
