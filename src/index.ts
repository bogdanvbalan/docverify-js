/**
 * DocVerify JavaScript/TypeScript SDK.
 *
 * Usage:
 *   import { DocVerifyClient } from "docverify";
 *
 *   const client = new DocVerifyClient({ apiKey: "dv_..." });
 *   const result = await client.verify({
 *     source: "The contract term is 24 months.",
 *     ai_output: "The contract term is 36 months.",
 *   });
 */

export { DocVerifyClient } from "./client";
export {
  AuthenticationError,
  DocVerifyError,
  RateLimitError,
  ValidationError,
} from "./errors";
export type {
  ClaimVerification,
  DocVerifyClientOptions,
  Domain,
  EvidenceDetail,
  HealthResponse,
  OverallVerdict,
  Severity,
  SourceType,
  TaskType,
  Verdict,
  VerificationMetadata,
  VerificationResponse,
  VerifyOptions,
} from "./types";
