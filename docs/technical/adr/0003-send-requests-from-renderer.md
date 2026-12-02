# ADR-0003: Send HTTP requests from the renderer with `fetch`

- **Status:** Accepted, **revisit before 1.0**
- **Date:** 2025-10-12 (recorded retrospectively 2026-12-02)

## Context

The core feature is sending arbitrary HTTP requests. They can be sent from the renderer (`fetch`) or from the main process (Node `http`/`undici`) over IPC.

## Decision

Use `window.fetch` in the renderer, wrapped by `ApiService` (timeout via `AbortController`, error classification).

## Alternatives considered

| Option | Pros | Cons |
|---|---|---|
| **Renderer `fetch`** (chosen) | No IPC; simple; works in the web fallback | Subject to Chromium rules: CORS in dev (`http://localhost` origin), forbidden headers (`Host`, `Cookie`, `Origin`…), no raw timing or TLS details, no control over redirects or cookies |
| Main-process HTTP client via IPC | Full control of headers, cookies, redirects, proxies, TLS options, timings; no CORS | More IPC surface to secure; request and response must be serialised |

## Consequences

- Verified to work for APIs without CORS headers in the packaged app (`file://` origin).
- Some features expected from a Postman-class tool can't be built on `fetch`: setting `Cookie`/`Host`, cookie jar inspection, response timing breakdown, disabling TLS verification for local certificates.
- **Revisit trigger:** the first of those features to be prioritised. The likely successor is a `http:send` IPC channel backed by `undici`, keeping `ApiService` as the single entry point so the UI is unaffected.
