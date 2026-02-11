/**
 * DocVerify JavaScript SDK tests.
 *
 * Uses vitest with globalThis.fetch mocking (no external HTTP mocking library).
 * Tests cover: auth, verify, batch, compare, health, error mapping.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  DocVerifyClient,
  DocVerifyError,
  AuthenticationError,
  RateLimitError,
  ValidationError,
} from "../src/index";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Build a fake Response that resolves from fetch. */
function mockResponse(
  body: unknown,
  status: number = 200,
  contentType: string = "application/json"
): Response {
  const bodyStr = typeof body === "string" ? body : JSON.stringify(body);
  return new Response(bodyStr, {
    status,
    statusText: status === 200 ? "OK" : "Error",
    headers: { "Content-Type": contentType },
  });
}

/** Standard verification response fixture. */
const VERIFY_RESPONSE = {
  verification_id: "ver_test123",
  overall_score: 0.85,
  verdict: "MINOR_ISSUES",
  claims: [
    {
      claim: "The contract lasts 24 months",
      verdict: "SUPPORTED",
      confidence: 0.94,
      severity: "low",
      evidence: {
        source_text: "The contract term is 24 months.",
        source_location: { page: 1, paragraph: 1 },
        reasoning: "Matches source exactly",
      },
    },
    {
      claim: "The termination requires 90 days notice",
      verdict: "CONTRADICTED",
      confidence: 0.91,
      severity: "critical",
      evidence: {
        source_text: "terminates after 60 days written notice",
        source_location: { page: 3, paragraph: 2 },
        reasoning: "Source specifies 60 days, not 90 days",
      },
    },
  ],
  metadata: {
    model_version: "docverify-nli-v1.0",
    processing_time_ms: 340,
    source_tokens: 4200,
    claims_extracted: 2,
  },
};

const HEALTH_RESPONSE = {
  status: "healthy",
  version: "1.0.0",
  timestamp: "2026-02-11T12:00:00Z",
};

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

let fetchSpy: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchSpy = vi.fn();
  globalThis.fetch = fetchSpy as unknown as typeof fetch;
});

afterEach(() => {
  vi.restoreAllMocks();
});

function makeClient(overrides?: { baseUrl?: string; timeout?: number }): DocVerifyClient {
  return new DocVerifyClient({
    apiKey: "dv_test_abc123",
    baseUrl: overrides?.baseUrl ?? "http://localhost:8000",
    timeout: overrides?.timeout ?? 5000,
  });
}

// ---------------------------------------------------------------------------
// Auth & Construction
// ---------------------------------------------------------------------------

describe("Auth", () => {
  it("rejects API key without dv_ prefix", () => {
    expect(() => new DocVerifyClient({ apiKey: "bad_key" })).toThrow(
      "API key must start with 'dv_'"
    );
  });

  it("accepts valid dv_ prefixed key", () => {
    const client = makeClient();
    expect(client).toBeDefined();
  });

  it("sends Bearer token header", async () => {
    fetchSpy.mockResolvedValueOnce(mockResponse(VERIFY_RESPONSE));
    const client = makeClient();
    await client.verify({
      source: "test",
      ai_output: "test",
    });
    const [, init] = fetchSpy.mock.calls[0];
    expect(init.headers.Authorization).toBe("Bearer dv_test_abc123");
  });

  it("sends User-Agent header", async () => {
    fetchSpy.mockResolvedValueOnce(mockResponse(VERIFY_RESPONSE));
    const client = makeClient();
    await client.verify({
      source: "test",
      ai_output: "test",
    });
    const [, init] = fetchSpy.mock.calls[0];
    expect(init.headers["User-Agent"]).toMatch(/^docverify-js\//);
  });

  it("strips trailing slash from base URL", async () => {
    fetchSpy.mockResolvedValueOnce(mockResponse(VERIFY_RESPONSE));
    const client = new DocVerifyClient({
      apiKey: "dv_test_key",
      baseUrl: "http://localhost:8000/",
    });
    await client.verify({ source: "test", ai_output: "test" });
    const [url] = fetchSpy.mock.calls[0];
    expect(url).toBe("http://localhost:8000/v1/verify");
  });
});

// ---------------------------------------------------------------------------
// Verify
// ---------------------------------------------------------------------------

describe("verify", () => {
  it("returns typed VerificationResponse", async () => {
    fetchSpy.mockResolvedValueOnce(mockResponse(VERIFY_RESPONSE));
    const client = makeClient();
    const result = await client.verify({
      source: "The contract term is 24 months.",
      ai_output: "The contract lasts 24 months. Termination requires 90 days notice.",
      domain: "legal",
    });
    expect(result.verification_id).toBe("ver_test123");
    expect(result.overall_score).toBe(0.85);
    expect(result.verdict).toBe("MINOR_ISSUES");
  });

  it("parses claims array", async () => {
    fetchSpy.mockResolvedValueOnce(mockResponse(VERIFY_RESPONSE));
    const client = makeClient();
    const result = await client.verify({ source: "src", ai_output: "out" });
    expect(result.claims).toHaveLength(2);
    expect(result.claims[0].verdict).toBe("SUPPORTED");
    expect(result.claims[1].verdict).toBe("CONTRADICTED");
  });

  it("includes metadata", async () => {
    fetchSpy.mockResolvedValueOnce(mockResponse(VERIFY_RESPONSE));
    const client = makeClient();
    const result = await client.verify({ source: "src", ai_output: "out" });
    expect(result.metadata.processing_time_ms).toBe(340);
    expect(result.metadata.claims_extracted).toBe(2);
  });

  it("sends correct payload", async () => {
    fetchSpy.mockResolvedValueOnce(mockResponse(VERIFY_RESPONSE));
    const client = makeClient();
    await client.verify({
      source: "My source",
      ai_output: "My output",
      domain: "legal",
      task_type: "summarization",
    });
    const [, init] = fetchSpy.mock.calls[0];
    const body = JSON.parse(init.body);
    expect(body.source).toBe("My source");
    expect(body.ai_output).toBe("My output");
    expect(body.domain).toBe("legal");
    expect(body.task_type).toBe("summarization");
  });

  it("uses default domain and task_type", async () => {
    fetchSpy.mockResolvedValueOnce(mockResponse(VERIFY_RESPONSE));
    const client = makeClient();
    await client.verify({ source: "src", ai_output: "out" });
    const body = JSON.parse(fetchSpy.mock.calls[0][1].body);
    expect(body.domain).toBe("general");
    expect(body.task_type).toBe("extraction");
    expect(body.source_type).toBe("text");
  });
});

// ---------------------------------------------------------------------------
// Batch Verify
// ---------------------------------------------------------------------------

describe("batchVerify", () => {
  it("returns BatchVerificationResponse", async () => {
    const batchResponse = {
      results: [VERIFY_RESPONSE, { ...VERIFY_RESPONSE, verification_id: "ver_test456" }],
    };
    fetchSpy.mockResolvedValueOnce(mockResponse(batchResponse));
    const client = makeClient();
    const result = await client.batchVerify({
      source: "source text",
      ai_outputs: ["out1", "out2"],
    });
    expect(result.results).toHaveLength(2);
    expect(result.results[0].verification_id).toBe("ver_test123");
    expect(result.results[1].verification_id).toBe("ver_test456");
  });
});

// ---------------------------------------------------------------------------
// Compare
// ---------------------------------------------------------------------------

describe("compare", () => {
  it("returns CompareResponse with comparison", async () => {
    const compareResponse = {
      results: [VERIFY_RESPONSE],
      comparison: [
        {
          claim: "termination notice",
          agreements: [{ output_index: 0, verdict: "CONTRADICTED", confidence: 0.91 }],
        },
      ],
      summary: { total_claims: 2, agreement_rate: 0.5 },
    };
    fetchSpy.mockResolvedValueOnce(mockResponse(compareResponse));
    const client = makeClient();
    const result = await client.compare({
      source: "source text",
      ai_outputs: ["out1"],
    });
    expect(result.comparison).toHaveLength(1);
    expect(result.summary.agreement_rate).toBe(0.5);
  });
});

// ---------------------------------------------------------------------------
// Health
// ---------------------------------------------------------------------------

describe("getHealth", () => {
  it("returns HealthResponse", async () => {
    fetchSpy.mockResolvedValueOnce(mockResponse(HEALTH_RESPONSE));
    const client = makeClient();
    const result = await client.getHealth();
    expect(result.status).toBe("healthy");
    expect(result.version).toBe("1.0.0");
  });
});

// ---------------------------------------------------------------------------
// Feedback
// ---------------------------------------------------------------------------

describe("submitFeedback", () => {
  it("sends feedback and returns response", async () => {
    const fbResponse = { feedback_id: "fb_001", status: "accepted" };
    fetchSpy.mockResolvedValueOnce(mockResponse(fbResponse));
    const client = makeClient();
    const result = await client.submitFeedback({
      verification_id: "ver_test123",
      claim_index: 0,
      correct_verdict: "SUPPORTED",
    });
    expect(result.feedback_id).toBe("fb_001");
    const body = JSON.parse(fetchSpy.mock.calls[0][1].body);
    expect(body.verification_id).toBe("ver_test123");
    expect(body.correct_verdict).toBe("SUPPORTED");
  });
});

// ---------------------------------------------------------------------------
// Error Handling
// ---------------------------------------------------------------------------

describe("Error handling", () => {
  it("maps 401 to AuthenticationError", async () => {
    fetchSpy.mockResolvedValueOnce(
      mockResponse({ detail: "Invalid API key" }, 401)
    );
    const client = makeClient();
    await expect(client.verify({ source: "s", ai_output: "o" })).rejects.toThrow(
      AuthenticationError
    );
  });

  it("maps 403 to AuthenticationError", async () => {
    fetchSpy.mockResolvedValueOnce(
      mockResponse({ detail: "Forbidden" }, 403)
    );
    const client = makeClient();
    await expect(client.verify({ source: "s", ai_output: "o" })).rejects.toThrow(
      AuthenticationError
    );
  });

  it("maps 422 to ValidationError", async () => {
    fetchSpy.mockResolvedValueOnce(
      mockResponse({ detail: "Invalid input" }, 422)
    );
    const client = makeClient();
    await expect(client.verify({ source: "s", ai_output: "o" })).rejects.toThrow(
      ValidationError
    );
  });

  it("maps 429 to RateLimitError", async () => {
    fetchSpy.mockResolvedValueOnce(
      mockResponse({ detail: "Rate limit exceeded" }, 429)
    );
    const client = makeClient();
    await expect(client.verify({ source: "s", ai_output: "o" })).rejects.toThrow(
      RateLimitError
    );
  });

  it("maps 500 to DocVerifyError", async () => {
    fetchSpy.mockResolvedValueOnce(
      mockResponse({ detail: "Internal server error" }, 500)
    );
    const client = makeClient();
    await expect(client.verify({ source: "s", ai_output: "o" })).rejects.toThrow(
      DocVerifyError
    );
  });

  it("handles non-JSON error responses", async () => {
    fetchSpy.mockResolvedValueOnce(
      new Response("Bad Gateway", {
        status: 502,
        statusText: "Bad Gateway",
        headers: { "Content-Type": "text/plain" },
      })
    );
    const client = makeClient();
    await expect(client.verify({ source: "s", ai_output: "o" })).rejects.toThrow(
      DocVerifyError
    );
  });

  it("handles network errors", async () => {
    fetchSpy.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    const client = makeClient();
    await expect(client.verify({ source: "s", ai_output: "o" })).rejects.toThrow(
      "Connection failed"
    );
  });

  it("error has statusCode property", async () => {
    fetchSpy.mockResolvedValueOnce(
      mockResponse({ detail: "Not found" }, 404)
    );
    const client = makeClient();
    try {
      await client.verify({ source: "s", ai_output: "o" });
      expect.unreachable("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(DocVerifyError);
      expect((e as DocVerifyError).statusCode).toBe(404);
    }
  });
});

// ---------------------------------------------------------------------------
// Enterprise features (sampling)
// ---------------------------------------------------------------------------

describe("Enterprise features", () => {
  it("listAdapters returns array", async () => {
    fetchSpy.mockResolvedValueOnce(
      mockResponse({ adapters: [{ adapter_id: "a1", name: "legal", status: "ready" }] })
    );
    const client = makeClient();
    const adapters = await client.listAdapters();
    expect(adapters).toHaveLength(1);
    expect(adapters[0].adapter_id).toBe("a1");
  });

  it("getDashboardStats returns stats", async () => {
    const stats = {
      total_verifications: 42,
      verdict_counts: { SUPPORTED: 20, CONTRADICTED: 10 },
      avg_score: 0.78,
      recent: [],
    };
    fetchSpy.mockResolvedValueOnce(mockResponse(stats));
    const client = makeClient();
    const result = await client.getDashboardStats();
    expect(result.total_verifications).toBe(42);
  });

  it("getAuditLogs returns paginated logs", async () => {
    const logs = {
      events: [
        { event_id: "e1", action: "verify", timestamp: "2026-02-11T00:00:00Z" },
      ],
      total: 1,
    };
    fetchSpy.mockResolvedValueOnce(mockResponse(logs));
    const client = makeClient();
    const result = await client.getAuditLogs();
    expect(result.events).toHaveLength(1);
    expect(result.total).toBe(1);
  });

  it("listTeams returns teams", async () => {
    fetchSpy.mockResolvedValueOnce(
      mockResponse({ teams: [{ team_id: "t1", name: "Engineering" }] })
    );
    const client = makeClient();
    const result = await client.listTeams();
    expect(result.teams).toHaveLength(1);
  });

  it("getAnalytics returns breakdown", async () => {
    const analytics = {
      period: { from: "2026-02-01", to: "2026-02-11" },
      total_verifications: 100,
      breakdown: [{ key: "legal", count: 60 }],
      top_verdicts: {},
      avg_processing_time_ms: 250,
    };
    fetchSpy.mockResolvedValueOnce(mockResponse(analytics));
    const client = makeClient();
    const result = await client.getAnalytics({ group_by: "domain" });
    expect(result.total_verifications).toBe(100);
    expect(result.breakdown).toHaveLength(1);
  });
});
