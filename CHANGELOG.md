# Changelog

## 1.0.0 (2026-02-11)

### Added
- Initial release
- `DocVerifyClient` with full API coverage (~148 methods)
- Core verification: `verify()`, `verifyFile()`, `verifyStream()`
- Batch operations: `batchVerify()`, `compare()`
- Enterprise features: teams, policies, alerts, workflows
- Full TypeScript types for all request/response objects
- Error classes: `AuthenticationError`, `RateLimitError`, `ValidationError`
- Native `fetch` with `AbortController` timeout
