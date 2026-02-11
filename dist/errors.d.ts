/**
 * DocVerify SDK error types.
 *
 * All errors extend DocVerifyError for easy catch-all handling.
 */
export declare class DocVerifyError extends Error {
    statusCode: number | undefined;
    constructor(message: string, statusCode?: number);
}
export declare class AuthenticationError extends DocVerifyError {
    constructor(message?: string);
}
export declare class RateLimitError extends DocVerifyError {
    constructor(message?: string);
}
export declare class ValidationError extends DocVerifyError {
    constructor(message?: string);
}
