# ADR-0005: Playwright Electron E2E tests as the functional test layer and screenshot source

- **Status:** Accepted
- **Date:** 2026-12-02

## Context

The project had no automated tests. The User Guide needs screenshots, and hand-made screenshots go stale silently.

## Decision

- Use **Playwright's `_electron` API** to drive the **production build** in a real Electron process.
- Isolate every test: a temporary data file via `API_TESTER_DATA_FILE`, and a local mock API instead of the internet.
- Locate elements by **role and accessible name**, adding `aria-label`s to the app where they were missing.
- Generate **User Guide screenshots from the same tests** (`DOCS_SCREENSHOTS=1`), so every image shows behaviour a passing test has verified.
- Record known gaps as `test.fail()` tests, so fixing a gap forces the docs to be updated.

## Alternatives considered

| Option | Pros | Cons |
|---|---|---|
| WebdriverIO + wdio-electron-service | Mature Electron support | Heavier setup; weaker auto-waiting |
| Browser-only Playwright against `vite preview` | Faster | Doesn't test IPC, persistence or the real window |
| Manual screenshots | No tooling | Drift; no verification |

## Consequences

- Tests depend on accessible names, so UI text changes require test updates. This is intended.
- The suite runs serially (fixed mock port for stable screenshot URLs); about 1.5 minutes today.
- Unit tests are still needed for services ([TD-1](../known-issues.md#technical-debt)).
