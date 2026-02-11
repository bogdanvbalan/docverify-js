"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocVerifyClient = void 0;
const errors_1 = require("./errors");
const DEFAULT_BASE_URL = "https://api.docverify.dev";
const DEFAULT_TIMEOUT = 120000; // 120 seconds in ms
class DocVerifyClient {
    constructor(options) {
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
    async verify(options) {
        const payload = {
            source: options.source,
            source_type: options.source_type || "text",
            ai_output: options.ai_output,
            task_type: options.task_type || "extraction",
            domain: options.domain || "general",
            options: options.options || {},
        };
        return this.request("POST", "/v1/verify", payload);
    }
    /**
     * Verify AI output against a file via multipart upload.
     * Sends the file directly to /v1/verify/file (no base64 encoding needed).
     */
    async verifyFile(fileContent, fileName, aiOutput, options) {
        const ext = fileName.split(".").pop()?.toLowerCase();
        if (!ext || !["pdf", "docx", "doc", "txt"].includes(ext)) {
            throw new errors_1.DocVerifyError(`Unsupported file type: .${ext}. Use .pdf, .docx, or .txt`);
        }
        const formData = new FormData();
        // Convert to Blob for FormData
        let blob;
        if (typeof Blob !== "undefined" && fileContent instanceof Blob) {
            blob = fileContent;
        }
        else if (typeof Buffer !== "undefined" && fileContent instanceof Buffer) {
            blob = new Blob([new Uint8Array(fileContent)]);
        }
        else {
            blob = new Blob([fileContent]);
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
                return (await response.json());
            }
            let detail;
            try {
                const errorData = await response.json();
                detail = errorData.detail || JSON.stringify(errorData);
            }
            catch {
                detail = await response.text();
            }
            if (response.status === 401 || response.status === 403) {
                throw new errors_1.AuthenticationError(detail);
            }
            if (response.status === 422 || response.status === 413) {
                throw new errors_1.ValidationError(detail);
            }
            if (response.status === 429) {
                throw new errors_1.RateLimitError(detail);
            }
            throw new errors_1.DocVerifyError(detail, response.status);
        }
        catch (error) {
            if (error instanceof errors_1.DocVerifyError)
                throw error;
            if (error.name === "AbortError") {
                throw new errors_1.DocVerifyError("Request timed out");
            }
            throw new errors_1.DocVerifyError(`Connection failed: ${error.message}`);
        }
        finally {
            clearTimeout(timeoutId);
        }
    }
    /**
     * Stream verification results via Server-Sent Events.
     * Returns an async generator that yields SSE event objects.
     */
    async *verifyStream(options) {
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
                let detail;
                try {
                    const errorData = await response.json();
                    detail = errorData.detail || JSON.stringify(errorData);
                }
                catch {
                    detail = await response.text();
                }
                if (response.status === 401 || response.status === 403) {
                    throw new errors_1.AuthenticationError(detail);
                }
                if (response.status === 429) {
                    throw new errors_1.RateLimitError(detail);
                }
                throw new errors_1.DocVerifyError(detail, response.status);
            }
            const reader = response.body?.getReader();
            if (!reader) {
                throw new errors_1.DocVerifyError("No response body for streaming");
            }
            const decoder = new TextDecoder();
            let buffer = "";
            let currentEventType = "status";
            while (true) {
                const { done, value } = await reader.read();
                if (done)
                    break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() || "";
                for (const line of lines) {
                    const trimmed = line.trim();
                    if (!trimmed)
                        continue;
                    if (trimmed.startsWith("event:")) {
                        currentEventType = trimmed.slice(6).trim();
                    }
                    else if (trimmed.startsWith("data:")) {
                        const dataStr = trimmed.slice(5).trim();
                        try {
                            const data = JSON.parse(dataStr);
                            yield { event_type: currentEventType, ...data };
                        }
                        catch {
                            yield { event_type: currentEventType, raw: dataStr };
                        }
                    }
                }
            }
        }
        catch (error) {
            if (error instanceof errors_1.DocVerifyError)
                throw error;
            if (error.name === "AbortError") {
                throw new errors_1.DocVerifyError("Request timed out");
            }
            throw new errors_1.DocVerifyError(`Connection failed: ${error.message}`);
        }
        finally {
            clearTimeout(timeoutId);
        }
    }
    /**
     * Submit verdict correction feedback.
     */
    async submitFeedback(params) {
        return this.request("POST", "/v1/feedback", params);
    }
    /**
     * Get feedback items for the authenticated API key.
     */
    async getFeedback(params) {
        const searchParams = new URLSearchParams();
        if (params?.verification_id)
            searchParams.set("verification_id", params.verification_id);
        if (params?.status)
            searchParams.set("status", params.status);
        const query = searchParams.toString();
        const path = query ? `/v1/feedback?${query}` : "/v1/feedback";
        const response = await this.request("GET", path);
        return response.feedback;
    }
    /**
     * Verify multiple AI outputs against a single source document.
     */
    async batchVerify(params) {
        return this.request("POST", "/v1/verify/batch", params);
    }
    /**
     * Compare multiple AI outputs against a single source document.
     * Runs batch verification then cross-compares claims across outputs.
     */
    async compare(params) {
        return this.request("POST", "/v1/verify/compare", params);
    }
    /**
     * Create a custom LoRA adapter from labeled NLI data.
     */
    async createAdapter(params) {
        return this.request("POST", "/v1/adapters", params);
    }
    /**
     * List custom adapters for the authenticated API key.
     */
    async listAdapters() {
        const response = await this.request("GET", "/v1/adapters");
        return response.adapters;
    }
    /**
     * Delete a custom adapter.
     */
    async deleteAdapter(adapterId) {
        return this.request("DELETE", `/v1/adapters/${adapterId}`);
    }
    /**
     * Get dashboard statistics for the authenticated API key.
     */
    async getDashboardStats() {
        return this.request("GET", "/v1/dashboard/stats");
    }
    /**
     * Get comprehensive system diagnostics.
     */
    async getDiagnostics() {
        return this.request("GET", "/v1/diagnostics");
    }
    /**
     * Get audit log entries for the authenticated API key.
     */
    async getAuditLogs(params) {
        const searchParams = new URLSearchParams();
        if (params?.limit !== undefined)
            searchParams.set("limit", String(params.limit));
        if (params?.offset !== undefined)
            searchParams.set("offset", String(params.offset));
        if (params?.action)
            searchParams.set("action", params.action);
        if (params?.start_date)
            searchParams.set("start_date", params.start_date);
        if (params?.end_date)
            searchParams.set("end_date", params.end_date);
        const query = searchParams.toString();
        const path = query ? `/v1/audit/logs?${query}` : "/v1/audit/logs";
        return this.request("GET", path);
    }
    /**
     * Download a PDF verification report.
     * Returns the PDF as an ArrayBuffer.
     */
    async getReport(verificationId) {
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
            let detail;
            try {
                const errorData = await response.json();
                detail = errorData.detail || JSON.stringify(errorData);
            }
            catch {
                detail = await response.text();
            }
            if (response.status === 401 || response.status === 403) {
                throw new errors_1.AuthenticationError(detail);
            }
            if (response.status === 404) {
                throw new errors_1.DocVerifyError(detail, 404);
            }
            throw new errors_1.DocVerifyError(detail, response.status);
        }
        catch (error) {
            if (error instanceof errors_1.DocVerifyError)
                throw error;
            if (error.name === "AbortError") {
                throw new errors_1.DocVerifyError("Request timed out");
            }
            throw new errors_1.DocVerifyError(`Connection failed: ${error.message}`);
        }
        finally {
            clearTimeout(timeoutId);
        }
    }
    /**
     * Subscribe a webhook URL for event notifications.
     */
    async subscribeWebhook(params) {
        return this.request("POST", "/v1/webhooks/subscribe", params);
    }
    /**
     * List active webhook subscriptions.
     */
    async listWebhooks() {
        return this.request("GET", "/v1/webhooks");
    }
    /**
     * Delete a webhook subscription.
     */
    async deleteWebhook(webhookId) {
        return this.request("DELETE", `/v1/webhooks/${webhookId}`);
    }
    // ------------------------------------------------------------------
    // Sprint 13: Key management, teams, IP allowlist, export, analytics
    // ------------------------------------------------------------------
    /**
     * Rotate the current API key.
     */
    async rotateKey() {
        return this.request("POST", "/v1/keys/rotate");
    }
    /**
     * Get the current scopes for the authenticated API key.
     */
    async getScopes() {
        return this.request("GET", "/v1/keys/scopes");
    }
    /**
     * Update scopes for the authenticated API key.
     */
    async updateScopes(params) {
        return this.request("PUT", "/v1/keys/scopes", params);
    }
    /**
     * Create a new team.
     */
    async createTeam(params) {
        return this.request("POST", "/v1/teams", params);
    }
    /**
     * List teams the current API key belongs to.
     */
    async listTeams() {
        return this.request("GET", "/v1/teams");
    }
    /**
     * Get team details.
     */
    async getTeam(teamId) {
        return this.request("GET", `/v1/teams/${teamId}`);
    }
    /**
     * Add a member to a team.
     */
    async addTeamMember(teamId, params) {
        return this.request("POST", `/v1/teams/${teamId}/members`, params);
    }
    /**
     * List members of a team.
     */
    async listTeamMembers(teamId) {
        return this.request("GET", `/v1/teams/${teamId}/members`);
    }
    /**
     * Remove a member from a team.
     */
    async removeTeamMember(teamId, memberId) {
        return this.request("DELETE", `/v1/teams/${teamId}/members/${memberId}`);
    }
    /**
     * Get the current IP allowlist.
     */
    async getIpAllowlist() {
        return this.request("GET", "/v1/keys/ip-allowlist");
    }
    /**
     * Set the IP allowlist.
     */
    async setIpAllowlist(params) {
        return this.request("PUT", "/v1/keys/ip-allowlist", params);
    }
    /**
     * Clear the IP allowlist (disable enforcement).
     */
    async clearIpAllowlist() {
        return this.request("DELETE", "/v1/keys/ip-allowlist");
    }
    /**
     * Export audit logs as JSON or CSV.
     * Returns JSON object for format="json", or raw response for "csv".
     */
    async exportAudit(params) {
        const searchParams = new URLSearchParams();
        if (params?.format)
            searchParams.set("format", params.format);
        if (params?.start_date)
            searchParams.set("start_date", params.start_date);
        if (params?.end_date)
            searchParams.set("end_date", params.end_date);
        if (params?.action)
            searchParams.set("action", params.action);
        const query = searchParams.toString();
        const path = query ? `/v1/export/audit?${query}` : "/v1/export/audit";
        return this.request("GET", path);
    }
    /**
     * Export verification history as JSON or CSV.
     */
    async exportVerifications(params) {
        const searchParams = new URLSearchParams();
        if (params?.format)
            searchParams.set("format", params.format);
        if (params?.start_date)
            searchParams.set("start_date", params.start_date);
        if (params?.end_date)
            searchParams.set("end_date", params.end_date);
        const query = searchParams.toString();
        const path = query ? `/v1/export/verifications?${query}` : "/v1/export/verifications";
        return this.request("GET", path);
    }
    /**
     * Get usage analytics.
     */
    async getAnalytics(params) {
        const searchParams = new URLSearchParams();
        if (params?.start_date)
            searchParams.set("start_date", params.start_date);
        if (params?.end_date)
            searchParams.set("end_date", params.end_date);
        if (params?.group_by)
            searchParams.set("group_by", params.group_by);
        const query = searchParams.toString();
        const path = query ? `/v1/analytics?${query}` : "/v1/analytics";
        return this.request("GET", path);
    }
    // ------------------------------------------------------------------
    // Sprint 14: Templates, retention, namespaces
    // ------------------------------------------------------------------
    /**
     * List all verification templates (built-in + custom).
     */
    async listTemplates() {
        return this.request("GET", "/v1/templates");
    }
    /**
     * Create a custom verification template.
     */
    async createTemplate(params) {
        return this.request("POST", "/v1/templates", params);
    }
    /**
     * Get a template by ID.
     */
    async getTemplate(templateId) {
        return this.request("GET", `/v1/templates/${templateId}`);
    }
    /**
     * Delete a custom template.
     */
    async deleteTemplate(templateId) {
        return this.request("DELETE", `/v1/templates/${templateId}`);
    }
    /**
     * Verify AI output using a template's preset configuration.
     */
    async verifyWithTemplate(templateId, params) {
        return this.request("POST", `/v1/verify/template/${templateId}`, params);
    }
    /**
     * Get the current data retention policy.
     */
    async getRetention() {
        return this.request("GET", "/v1/retention");
    }
    /**
     * Set data retention policy.
     */
    async setRetention(params) {
        return this.request("PUT", "/v1/retention", params);
    }
    /**
     * Manually trigger retention cleanup.
     */
    async applyRetention() {
        return this.request("POST", "/v1/retention/apply");
    }
    /**
     * Remove retention policy (disable auto-cleanup).
     */
    async clearRetention() {
        return this.request("DELETE", "/v1/retention");
    }
    /**
     * List all namespaces for the authenticated API key.
     */
    async listNamespaces() {
        return this.request("GET", "/v1/namespaces");
    }
    /**
     * Create a new namespace.
     */
    async createNamespace(params) {
        return this.request("POST", "/v1/namespaces", params);
    }
    /**
     * Delete a namespace.
     */
    async deleteNamespace(namespaceId) {
        return this.request("DELETE", `/v1/namespaces/${namespaceId}`);
    }
    // ------------------------------------------------------------------
    // Sprint 15: Explanations, jobs, alerts, policies, webhook deliveries
    // ------------------------------------------------------------------
    /**
     * Get detailed explanations for a verification result.
     */
    async getExplanation(verificationId) {
        return this.request("GET", `/v1/verify/${verificationId}/explain`);
    }
    /**
     * Submit an async verification job.
     */
    async submitJob(params) {
        return this.request("POST", "/v1/jobs", params);
    }
    /**
     * Get job detail and results when completed.
     */
    async getJob(jobId) {
        return this.request("GET", `/v1/jobs/${jobId}`);
    }
    /**
     * List jobs for the authenticated API key.
     */
    async listJobs() {
        return this.request("GET", "/v1/jobs");
    }
    /**
     * Cancel a pending job.
     */
    async cancelJob(jobId) {
        return this.request("DELETE", `/v1/jobs/${jobId}`);
    }
    /**
     * Get delivery attempts for a webhook subscription.
     */
    async getWebhookDeliveries(webhookId) {
        return this.request("GET", `/v1/webhooks/${webhookId}/deliveries`);
    }
    /**
     * Retry a failed webhook delivery.
     */
    async retryWebhookDelivery(webhookId, deliveryId) {
        return this.request("POST", `/v1/webhooks/${webhookId}/deliveries/${deliveryId}/retry`);
    }
    /**
     * Create a usage alert rule.
     */
    async createAlert(params) {
        return this.request("POST", "/v1/alerts", params);
    }
    /**
     * List active alert rules.
     */
    async listAlerts() {
        return this.request("GET", "/v1/alerts");
    }
    /**
     * Delete an alert rule.
     */
    async deleteAlert(alertId) {
        return this.request("DELETE", `/v1/alerts/${alertId}`);
    }
    /**
     * List triggered alert events.
     */
    async getAlertHistory() {
        return this.request("GET", "/v1/alerts/history");
    }
    /**
     * Create a verification policy.
     */
    async createPolicy(params) {
        return this.request("POST", "/v1/policies", params);
    }
    /**
     * List policies for the authenticated API key.
     */
    async listPolicies() {
        return this.request("GET", "/v1/policies");
    }
    /**
     * Get policy detail.
     */
    async getPolicy(policyId) {
        return this.request("GET", `/v1/policies/${policyId}`);
    }
    /**
     * Update a policy.
     */
    async updatePolicy(policyId, params) {
        return this.request("PUT", `/v1/policies/${policyId}`, params);
    }
    /**
     * Delete a policy.
     */
    async deletePolicy(policyId) {
        return this.request("DELETE", `/v1/policies/${policyId}`);
    }
    // ------------------------------------------------------------------
    // Sprint 16: Languages, model versions, cache, webhooks DLQ, compliance
    // ------------------------------------------------------------------
    /**
     * List supported languages with status.
     */
    async listLanguages() {
        return this.request("GET", "/v1/languages");
    }
    /**
     * Detect language from text.
     */
    async detectLanguage(text) {
        const params = new URLSearchParams({ text });
        return this.request("GET", `/v1/languages/detect?${params}`);
    }
    /**
     * Get language preferences.
     */
    async getLanguageConfig() {
        return this.request("GET", "/v1/languages/config");
    }
    /**
     * Set language preferences.
     */
    async setLanguageConfig(params) {
        return this.request("PUT", "/v1/languages/config", params);
    }
    /**
     * List registered model versions.
     */
    async listModelVersions() {
        return this.request("GET", "/v1/models/versions");
    }
    /**
     * Register a new model version.
     */
    async createModelVersion(params) {
        return this.request("POST", "/v1/models/versions", params);
    }
    /**
     * Get model version detail.
     */
    async getModelVersion(versionId) {
        return this.request("GET", `/v1/models/versions/${versionId}`);
    }
    /**
     * Retire a model version.
     */
    async retireModelVersion(versionId) {
        return this.request("DELETE", `/v1/models/versions/${versionId}`);
    }
    /**
     * Create an A/B test between two model versions.
     */
    async createAbTest(params) {
        return this.request("POST", "/v1/models/ab-tests", params);
    }
    /**
     * List A/B tests.
     */
    async listAbTests() {
        return this.request("GET", "/v1/models/ab-tests");
    }
    /**
     * Get A/B test detail with results.
     */
    async getAbTest(testId) {
        return this.request("GET", `/v1/models/ab-tests/${testId}`);
    }
    /**
     * Cancel an A/B test.
     */
    async cancelAbTest(testId) {
        return this.request("DELETE", `/v1/models/ab-tests/${testId}`);
    }
    /**
     * Get semantic cache statistics.
     */
    async getCacheStats() {
        return this.request("GET", "/v1/cache/stats");
    }
    /**
     * Clear semantic cache.
     */
    async clearCache() {
        return this.request("DELETE", "/v1/cache");
    }
    /**
     * Get cache settings.
     */
    async getCacheConfig() {
        return this.request("GET", "/v1/cache/config");
    }
    /**
     * Update cache settings.
     */
    async setCacheConfig(params) {
        return this.request("PUT", "/v1/cache/config", params);
    }
    /**
     * Get delivery statistics for a webhook.
     */
    async getWebhookStats(webhookId) {
        return this.request("GET", `/v1/webhooks/${webhookId}/stats`);
    }
    /**
     * List dead letter queue entries for a webhook.
     */
    async listDeadLetter(webhookId) {
        return this.request("GET", `/v1/webhooks/${webhookId}/dead-letter`);
    }
    /**
     * Re-enqueue a dead letter entry for retry.
     */
    async replayDeadLetter(webhookId, entryId) {
        return this.request("POST", `/v1/webhooks/${webhookId}/dead-letter/${entryId}/replay`);
    }
    /**
     * Dismiss a dead letter entry.
     */
    async dismissDeadLetter(webhookId, entryId) {
        return this.request("DELETE", `/v1/webhooks/${webhookId}/dead-letter/${entryId}`);
    }
    /**
     * Get comprehensive compliance posture.
     */
    async getComplianceStatus() {
        return this.request("GET", "/v1/compliance/status");
    }
    /**
     * Get full compliance report.
     */
    async getComplianceReport() {
        return this.request("GET", "/v1/compliance/report");
    }
    /**
     * List security headers applied to all API responses.
     */
    async getSecurityHeaders() {
        return this.request("GET", "/v1/security/headers");
    }
    /**
     * Get security settings.
     */
    async getSecurityConfig() {
        return this.request("GET", "/v1/security/config");
    }
    /**
     * Update security settings.
     */
    async setSecurityConfig(params) {
        return this.request("PUT", "/v1/security/config", params);
    }
    // ------------------------------------------------------------------
    // Sprint 17: Search
    // ------------------------------------------------------------------
    /**
     * Search verification history with filters.
     */
    async searchVerifications(params) {
        const query = params ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
        return this.request("GET", `/v1/search/verifications${query}`);
    }
    /**
     * Search individual claims across verifications.
     */
    async searchClaims(params) {
        const query = params ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
        return this.request("GET", `/v1/search/claims${query}`);
    }
    // ------------------------------------------------------------------
    // Sprint 17: Profiling
    // ------------------------------------------------------------------
    /**
     * Get timing breakdown for a verification.
     */
    async getVerificationProfile(verificationId) {
        return this.request("GET", `/v1/verify/${verificationId}/profile`);
    }
    /**
     * Get aggregate performance statistics.
     */
    async getPerformanceAnalytics(params) {
        const query = params ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
        return this.request("GET", `/v1/analytics/performance${query}`);
    }
    // ------------------------------------------------------------------
    // Sprint 17: Claim metadata
    // ------------------------------------------------------------------
    /**
     * Add a tag to a claim.
     */
    async addClaimTag(verificationId, params) {
        return this.request("POST", `/v1/claims/${verificationId}/tags`, params);
    }
    /**
     * List tags for a verification.
     */
    async listClaimTags(verificationId) {
        return this.request("GET", `/v1/claims/${verificationId}/tags`);
    }
    /**
     * Delete a claim tag.
     */
    async deleteClaimTag(verificationId, tagId) {
        return this.request("DELETE", `/v1/claims/${verificationId}/tags/${tagId}`);
    }
    /**
     * Add an annotation to a claim.
     */
    async addClaimAnnotation(verificationId, params) {
        return this.request("POST", `/v1/claims/${verificationId}/annotations`, params);
    }
    /**
     * List annotations for a verification.
     */
    async listClaimAnnotations(verificationId) {
        return this.request("GET", `/v1/claims/${verificationId}/annotations`);
    }
    /**
     * Delete a claim annotation.
     */
    async deleteClaimAnnotation(verificationId, annotationId) {
        return this.request("DELETE", `/v1/claims/${verificationId}/annotations/${annotationId}`);
    }
    // ------------------------------------------------------------------
    // Sprint 17: Snapshots
    // ------------------------------------------------------------------
    /**
     * Create a snapshot from a verification result.
     */
    async createSnapshot(params) {
        return this.request("POST", "/v1/snapshots", params);
    }
    /**
     * List snapshots.
     */
    async listSnapshots(params) {
        const query = params ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
        return this.request("GET", `/v1/snapshots${query}`);
    }
    /**
     * Get snapshot detail with full verification data.
     */
    async getSnapshot(snapshotId) {
        return this.request("GET", `/v1/snapshots/${snapshotId}`);
    }
    /**
     * Delete a snapshot.
     */
    async deleteSnapshot(snapshotId) {
        return this.request("DELETE", `/v1/snapshots/${snapshotId}`);
    }
    /**
     * Compare two snapshots.
     */
    async diffSnapshots(params) {
        return this.request("GET", `/v1/snapshots/diff?a=${params.a}&b=${params.b}`);
    }
    // ------------------------------------------------------------------
    // Sprint 17: Forecasting
    // ------------------------------------------------------------------
    /**
     * Predict future usage.
     */
    async getUsageForecast(params) {
        const query = params?.days ? `?days=${params.days}` : "";
        return this.request("GET", `/v1/analytics/forecast${query}`);
    }
    /**
     * Analyze usage patterns.
     */
    async getUsageTrends(params) {
        const query = params?.period_days ? `?period_days=${params.period_days}` : "";
        return this.request("GET", `/v1/analytics/trends${query}`);
    }
    // ------------------------------------------------------------------
    // Sprint 18: Workflows, costs, quality, drift, provenance
    // ------------------------------------------------------------------
    /**
     * Transition verification workflow status.
     */
    async setVerificationStatus(verificationId, params) {
        return this.request("POST", `/v1/verifications/${verificationId}/status`, params);
    }
    /**
     * Get current workflow status and history.
     */
    async getVerificationStatus(verificationId) {
        return this.request("GET", `/v1/verifications/${verificationId}/status`);
    }
    /**
     * Add a sign-off to a verification.
     */
    async addSignOff(verificationId, params) {
        return this.request("POST", `/v1/verifications/${verificationId}/sign-off`, params);
    }
    /**
     * List sign-offs for a verification.
     */
    async listSignOffs(verificationId) {
        return this.request("GET", `/v1/verifications/${verificationId}/sign-offs`);
    }
    /**
     * Estimate cost for a verification.
     */
    async estimateCost(params) {
        return this.request("POST", "/v1/costs/estimate", params);
    }
    /**
     * Get spending summary.
     */
    async getCostSummary() {
        return this.request("GET", "/v1/costs/summary");
    }
    /**
     * Create a budget.
     */
    async createBudget(params) {
        return this.request("POST", "/v1/budgets", params);
    }
    /**
     * List budgets.
     */
    async listBudgets() {
        return this.request("GET", "/v1/budgets");
    }
    /**
     * Delete a budget.
     */
    async deleteBudget(budgetId) {
        return this.request("DELETE", `/v1/budgets/${budgetId}`);
    }
    /**
     * Get overall quality statistics.
     */
    async getQualityAnalytics() {
        return this.request("GET", "/v1/analytics/quality");
    }
    /**
     * Get per-domain quality breakdown.
     */
    async getQualityByDomain() {
        return this.request("GET", "/v1/analytics/quality/by-domain");
    }
    /**
     * Get claim-level quality analytics.
     */
    async getQualityClaims() {
        return this.request("GET", "/v1/analytics/quality/claims");
    }
    /**
     * Get heuristic improvement recommendations.
     */
    async getRecommendations() {
        return this.request("GET", "/v1/analytics/recommendations");
    }
    /**
     * Set drift detection baseline.
     */
    async setDriftBaseline(params) {
        return this.request("POST", "/v1/monitoring/baseline", params);
    }
    /**
     * Get drift analysis against stored baseline.
     */
    async getDriftAnalysis(params) {
        const query = params ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
        return this.request("GET", `/v1/monitoring/drift${query}`);
    }
    /**
     * Get anomaly detection results.
     */
    async getAnomalies() {
        return this.request("GET", "/v1/monitoring/anomalies");
    }
    /**
     * Get composite model health score (0-100).
     */
    async getHealthScore() {
        return this.request("GET", "/v1/monitoring/health-score");
    }
    /**
     * Get data lineage for a verification.
     */
    async getProvenance(verificationId) {
        return this.request("GET", `/v1/provenance/${verificationId}`);
    }
    /**
     * Export all data for the authenticated API key (GDPR).
     */
    async gdprExport() {
        return this.request("GET", "/v1/compliance/gdpr/export");
    }
    /**
     * Right to be forgotten — clear all data.
     */
    async gdprForget() {
        return this.request("DELETE", "/v1/compliance/gdpr/forget");
    }
    /**
     * Get compliance certification self-assessments.
     */
    async getCertifications() {
        return this.request("GET", "/v1/compliance/certifications");
    }
    // ------------------------------------------------------------------
    // Sprint 19: Rate limits, sandboxes, extraction rules, changelog, classification
    // ------------------------------------------------------------------
    /**
     * View effective rate limits for caller.
     */
    async getRateLimits() {
        return this.request("GET", "/v1/rate-limits");
    }
    /**
     * Set custom rate limit overrides.
     */
    async setRateLimits(params) {
        return this.request("PUT", "/v1/rate-limits", params);
    }
    /**
     * Reset rate limits to tier defaults.
     */
    async resetRateLimits() {
        return this.request("DELETE", "/v1/rate-limits");
    }
    /**
     * Get real-time rate limit usage status.
     */
    async getRateLimitStatus() {
        return this.request("GET", "/v1/rate-limits/status");
    }
    /**
     * Create a sandbox environment.
     */
    async createSandbox(params) {
        return this.request("POST", "/v1/sandboxes", params);
    }
    /**
     * List sandbox environments.
     */
    async listSandboxes() {
        return this.request("GET", "/v1/sandboxes");
    }
    /**
     * Get sandbox detail.
     */
    async getSandbox(sandboxId) {
        return this.request("GET", `/v1/sandboxes/${sandboxId}`);
    }
    /**
     * Reset sandbox data.
     */
    async resetSandbox(sandboxId) {
        return this.request("POST", `/v1/sandboxes/${sandboxId}/reset`);
    }
    /**
     * Delete a sandbox.
     */
    async deleteSandbox(sandboxId) {
        return this.request("DELETE", `/v1/sandboxes/${sandboxId}`);
    }
    /**
     * Create a custom extraction rule.
     */
    async createExtractionRule(params) {
        return this.request("POST", "/v1/extraction-rules", params);
    }
    /**
     * List extraction rules.
     */
    async listExtractionRules(params) {
        const query = params ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
        return this.request("GET", `/v1/extraction-rules${query}`);
    }
    /**
     * Update an extraction rule.
     */
    async updateExtractionRule(ruleId, params) {
        return this.request("PUT", `/v1/extraction-rules/${ruleId}`, params);
    }
    /**
     * Delete an extraction rule.
     */
    async deleteExtractionRule(ruleId) {
        return this.request("DELETE", `/v1/extraction-rules/${ruleId}`);
    }
    /**
     * Test extraction rules against text.
     */
    async testExtractionRules(params) {
        return this.request("POST", "/v1/extraction-rules/test", params);
    }
    /**
     * List changelog entries.
     */
    async getChangelog(params) {
        const query = params ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
        return this.request("GET", `/v1/changelog${query}`);
    }
    /**
     * Create a changelog entry (admin).
     */
    async createChangelogEntry(params) {
        return this.request("POST", "/v1/changelog", params);
    }
    /**
     * List deprecation notices.
     */
    async listDeprecations(params) {
        const query = params ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString() : "";
        return this.request("GET", `/v1/deprecations${query}`);
    }
    /**
     * Create a deprecation notice (admin).
     */
    async createDeprecation(params) {
        return this.request("POST", "/v1/deprecations", params);
    }
    /**
     * Acknowledge a deprecation notice.
     */
    async acknowledgeDeprecation(noticeId) {
        return this.request("POST", `/v1/deprecations/${noticeId}/acknowledge`);
    }
    /**
     * List all classification labels (builtin + custom).
     */
    async listClassificationLabels() {
        return this.request("GET", "/v1/classifications/labels");
    }
    /**
     * Create a custom classification label.
     */
    async createClassificationLabel(params) {
        return this.request("POST", "/v1/classifications/labels", params);
    }
    /**
     * Assign a classification label to a verification.
     */
    async assignClassification(params) {
        return this.request("POST", "/v1/classifications/assign", params);
    }
    /**
     * Get classification for a verification.
     */
    async getClassification(verificationId) {
        return this.request("GET", `/v1/classifications/${verificationId}`);
    }
    /**
     * Get classification summary counts.
     */
    async getClassificationSummary() {
        return this.request("GET", "/v1/classifications/summary");
    }
    /**
     * Check API health status.
     */
    async getHealth() {
        return this.request("GET", "/health");
    }
    async request(method, path, body) {
        const url = `${this.baseUrl}${path}`;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);
        try {
            const init = {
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
                return (await response.json());
            }
            // Map HTTP errors to SDK exceptions
            let detail;
            try {
                const errorData = await response.json();
                detail = errorData.detail || JSON.stringify(errorData);
            }
            catch {
                detail = await response.text();
            }
            if (response.status === 401 || response.status === 403) {
                throw new errors_1.AuthenticationError(detail);
            }
            if (response.status === 422) {
                throw new errors_1.ValidationError(detail);
            }
            if (response.status === 429) {
                throw new errors_1.RateLimitError(detail);
            }
            throw new errors_1.DocVerifyError(detail, response.status);
        }
        catch (error) {
            if (error instanceof errors_1.DocVerifyError)
                throw error;
            if (error.name === "AbortError") {
                throw new errors_1.DocVerifyError("Request timed out");
            }
            throw new errors_1.DocVerifyError(`Connection failed: ${error.message}`);
        }
        finally {
            clearTimeout(timeoutId);
        }
    }
}
exports.DocVerifyClient = DocVerifyClient;
