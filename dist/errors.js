"use strict";
/**
 * DocVerify SDK error types.
 *
 * All errors extend DocVerifyError for easy catch-all handling.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidationError = exports.RateLimitError = exports.AuthenticationError = exports.DocVerifyError = void 0;
class DocVerifyError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.name = "DocVerifyError";
        this.statusCode = statusCode;
    }
}
exports.DocVerifyError = DocVerifyError;
class AuthenticationError extends DocVerifyError {
    constructor(message = "Invalid or missing API key") {
        super(message, 401);
        this.name = "AuthenticationError";
    }
}
exports.AuthenticationError = AuthenticationError;
class RateLimitError extends DocVerifyError {
    constructor(message = "Rate limit exceeded") {
        super(message, 429);
        this.name = "RateLimitError";
    }
}
exports.RateLimitError = RateLimitError;
class ValidationError extends DocVerifyError {
    constructor(message = "Request validation failed") {
        super(message, 422);
        this.name = "ValidationError";
    }
}
exports.ValidationError = ValidationError;
