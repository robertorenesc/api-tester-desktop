# ADR-0006: Hand-written, strict cURL parser for request import

- **Status:** Accepted
- **Date:** 2026-12-02

## Context

Users want to import a `curl` command (from documentation, a terminal, or a browser's *Copy as cURL*) as a request, as Postman does. Requirements:
- the imported request must match what curl would send: method, URL, headers, body and body type
- a command that can't be reproduced must be **rejected with a reason**, never imported partially
- the renderer bundle is already 1.1 MB ([TD-8](../known-issues.md#technical-debt))

curl has more than 250 options, but commands people paste use a small, stable subset: the URL, `-X`, `-H`, the `-d` family, `--json`, `-G`, `-I`, `-u`, `-A`, `-e`, `-b`, plus output flags that don't affect the request.

## Decision

Write a small, dependency-free parser (`src/services/CurlParser.ts`) that understands the bash quoting subset (`'…'`, `"…"`, `$'…'`, backslash continuations) and an explicit table of supported, ignored and unsupported options. Anything outside those tables, and any shell construct that would need evaluation (`$VAR`, `$(…)`, pipes, redirects), is an error with a user-facing message. The parser is a pure function, unit-tested with Vitest.

## Alternatives considered

| Option | Pros | Cons |
|---|---|---|
| `curlconverter` (npm) | Mature; handles most curl options and several shells | Ships tree-sitter as WASM (several MB); lenient by design (warns and drops unsupported options), which conflicts with "reject, don't import partially"; its output targets code generation, so we'd still map it to `RequestData` |
| A generic shell-word splitter (e.g. `shell-quote`) plus our own option handling | Less tokenizer code to own | Doesn't handle `$'…'` the way Chrome emits it; all the option logic is still ours; one more dependency |
| **Hand-written, strict parser** | No dependency, small; behaviour fully under our control and documented; strictness is easy to guarantee and test | We own the code; new curl options need explicit support |

## Consequences

- Import is predictable: users get either an exact request or a specific explanation (documented in the [User Guide](../../user/11-importing-curl.md)).
- Supporting a new option means a table entry, a case in `build()`, a unit test and a User Guide row.
- Windows `cmd` and PowerShell "Copy as cURL" variants aren't supported; users choose the bash variant.
- Multipart (`-F`) and file uploads (`-T`, `@file`) stay unsupported until the app has a file body type.
