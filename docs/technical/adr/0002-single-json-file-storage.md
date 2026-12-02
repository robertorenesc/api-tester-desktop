# ADR-0002: Persist all user data in a single JSON file in the home directory

- **Status:** Accepted
- **Date:** 2025-10-12 (recorded retrospectively 2026-12-02)

## Context

Users need collections and environments to survive restarts, and to be easy to back up, inspect or move between machines. The data set is small (tens to hundreds of requests).

## Decision

Store the whole `AppData` object as pretty-printed JSON in one file, `~/.api-tester`. The main process owns the file. The renderer reads and writes the whole document through three IPC calls, auto-saving with a 1 s debounce and a serialised save queue.

## Alternatives considered

| Option | Pros | Cons |
|---|---|---|
| `electron-store` (used by the previous JS version) | Atomic writes, schema support | Extra dependency; data hidden under app-data folders |
| SQLite | Queries, transactions, scales | Native module rebuilds per Electron version; opaque to users |
| One file per collection | Git-friendly, partial writes | More IPC surface; cross-file consistency |

## Consequences

- Simple to reason about, back up and diff.
- Every save rewrites the entire file; fine at the current scale.
- Writes must be atomic and a file that fails to load must never be overwritten. Both are implemented in `electron/main.ts` (temp file plus rename; unparseable files moved to `<file>.corrupt-<timestamp>`).
- Schema changes need care, since there's no version field yet ([TD-10](../known-issues.md#technical-debt)).
