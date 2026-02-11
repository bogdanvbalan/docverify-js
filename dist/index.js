"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidationError = exports.RateLimitError = exports.DocVerifyError = exports.AuthenticationError = exports.DocVerifyClient = void 0;
var client_1 = require("./client");
Object.defineProperty(exports, "DocVerifyClient", { enumerable: true, get: function () { return client_1.DocVerifyClient; } });
var errors_1 = require("./errors");
Object.defineProperty(exports, "AuthenticationError", { enumerable: true, get: function () { return errors_1.AuthenticationError; } });
Object.defineProperty(exports, "DocVerifyError", { enumerable: true, get: function () { return errors_1.DocVerifyError; } });
Object.defineProperty(exports, "RateLimitError", { enumerable: true, get: function () { return errors_1.RateLimitError; } });
Object.defineProperty(exports, "ValidationError", { enumerable: true, get: function () { return errors_1.ValidationError; } });
