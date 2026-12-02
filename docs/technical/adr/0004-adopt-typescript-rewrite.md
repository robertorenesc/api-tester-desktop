# ADR-0004: Adopt the TypeScript rewrite as the mainline

- **Status:** Accepted
- **Date:** 2026-12-02

## Context

The repository contained two unrelated histories:
- a JavaScript version (April 2025): React 18, Electron 32 and `electron-store`, with request history, a cookies tab and environment-variable substitution
- a TypeScript rewrite on `origin/main` (October 2025, merged from `feature/refine`): MUI, collections, multi-tab editing, an error boundary, a queued storage layer, and electron-builder configuration

## Decision

Continue on the TypeScript rewrite (`origin/main`), upgraded to current dependencies (Electron 45, React 19.3, MUI 9, Vite 8, ESLint 10, TypeScript 6). Treat the JavaScript version's extra features as backlog, not as code to merge.

## Alternatives considered

| Option | Pros | Cons |
|---|---|---|
| Keep the JS version | Has variable substitution, history and cookies today | Untyped, older stack, fewer UX features, not on the remote |
| Merge both | Feature union | No common ancestor; different data formats and component models |

## Consequences

- Regressions relative to the JS version are recorded as [KI-1](../known-issues.md) (variable substitution), plus missing history and cookies.
- Users of the JS version have data in `~/.api_tester/` that the app doesn't read. A migration may be needed if any such users exist.
