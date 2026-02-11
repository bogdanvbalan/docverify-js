/**
 * DocVerify SDK error types.
 *
 * All errors extend DocVerifyError for easy catch-all handling.
 */

export class DocVerifyError extends Error {
  public statusCode: number | undefined;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = "DocVerifyError";
    this.statusCode = statusCode;
  }
}

export class AuthenticationError extends DocVerifyError {
  constructor(message: string = "Invalid or missing API key") {
    super(message, 401);
    this.name = "AuthenticationError";
  }
}

export class RateLimitError extends DocVerifyError {
  constructor(message: string = "Rate limit exceeded") {
    super(message, 429);
    this.name = "RateLimitError";
  }
}

export class ValidationError extends DocVerifyError {
  constructor(message: string = "Request validation failed") {
    super(message, 422);
    this.name = "ValidationError";
  }
}
