# Known issues and technical debt

## Known issues (product gaps)

Each entry is **verified by an executable test** in `e2e/specs/99-known-issues.spec.ts`. The test describes the desired behaviour and is marked `test.fail()` (see [Testing](testing.md#known-issue-tests-99-known-issuesspects)). User-facing wording for the same gaps is in the [User Guide FAQ](../user/10-troubleshooting-faq.md#current-limitations).

| ID | Issue | Impact | Root cause | Suggested fix |
|---|---|---|---|---|
| **KI-1** | Environment variables are never applied. `{{baseUrl}}/users` is rejected as an invalid URL, and placeholders in headers and body are sent literally | Environments are effectively storage-only | No "active environment" concept and no substitution step | Add an active-environment selector; substitute `{{name}}` in URL, headers, params and body in `RequestPanel.handleSendRequest` *before* URL validation |
| **KI-2** | For HTTP 4xx and 5xx, the server's response body and headers aren't shown; a synthetic `{ error, code, statusCode }` is shown instead | Users can't read API error messages, which is a core debugging need | `ApiService` throws `ApiError` on `!response.ok` and discards the parsed body | Return a normal `ApiResponse` for any HTTP status; reserve `ApiError` for transport failures (network, timeout, parse) |
| **KI-3** | The *x-www-form-urlencoded* body type doesn't send anything | Form posts are impossible | The form table in `RequestBody` is local state and never calls `onChange` | Serialise with `URLSearchParams` into `body` and set `Content-Type: application/x-www-form-urlencoded` |
| **KI-4** | **Format** in the JSON body editor only changes the editor text; the request sends and saves the original text | Saved requests keep messy JSON | `handleFormatJson` updates `jsonContent` but doesn't call `onChange` | Call `onChange(formatted)` |
| **KI-5** | Clicking **+** on a *collapsed* collection does nothing visible | Users think the button is broken | The new-request input lives inside the `Collapse` that's unmounted when collapsed | Expand the folder when **+** is clicked |

Also missing compared with the previous JavaScript version of the app (not bugs, but features not yet ported):
- **Request history.** `MainMenu.tsx` has a "History" item, but the menu is never rendered and no history is recorded.
- **Response cookies tab.**
- **Response time and size** indicators.

## Fixed in this iteration

| Issue | Fix |
|---|---|
| Pasting or typing a URL didn't populate the Query or Path parameter tables (path parameters appeared only with slow typing) | Removed the tab-state feedback loop (`RequestTabsManager.currentState` passed back down as `initialRequestData`). Covered by `02-sending-requests › query parameters stay in sync with the URL` and `› path parameters are detected…` |
| **TD-2 (data loss):** a data file that failed to parse was silently replaced by an empty workspace about 1 s after launch, and writes weren't atomic | The main process moves an unparseable file (invalid JSON or wrong shape) to `<file>.corrupt-<timestamp>` before the app starts empty; an unreadable file is left in place and saving is disabled for the session; writes go to `<file>.tmp` and are renamed over the data file. The user sees an alert naming the backup. Covered by `08-data-safety` |
| **TD-7:** no CI pipeline | GitHub Actions: `ci.yml` (lint, types, build, unit and E2E tests on every PR) and `release.yml` (installers for macOS, Windows and Linux, published as a GitHub Release on version tags) |
| `useRequestExecution.executeRequest` was recreated on every render (unstable `mergedOptions` dependency) | Depend on primitive options; recurse through an inner function |

## Technical debt

| ID | Item | Risk | Notes |
|---|---|---|---|
| **TD-1** | No unit tests | Medium | Start with `UrlService`, `FormatterService`, `ValidationService` and `ApiService` (mock `fetch`). Suggested runner: Vitest (shares the Vite config) |
| **TD-3** | Save errors are tracked in `AppDataContext.saveStatus` but never shown | Medium | Add a snackbar or status indicator |
| **TD-4** | 7 × `react-hooks/set-state-in-effect` (props mirrored into state) | Medium | Same family as the param-sync bug. Refactor to derived state or keyed remounts, then make the rule an error again |
| **TD-5** | Electron hardening: no CSP, `sandbox` not explicit, no navigation or window-open guards | Medium | See [IPC and security › Hardening backlog](ipc-and-security.md#hardening-backlog) |
| **TD-6** | Secrets (tokens in headers and variables) stored in plain text | Medium | `safeStorage` for values marked secret |
| **TD-8** | Single 1.1 MB renderer chunk | Low | Lazy-load CodeMirror languages and dialogs |
| **TD-9** | Dead code: `MainMenu.tsx`, `useRequestState.ts`, `useUrlSync.ts`, four unused `ValidationService` methods; HTTP method colours hard-coded outside the theme | Low | Delete or wire up |
| **TD-10** | No schema version in the data file | Low (until the first breaking change) | Add `schemaVersion` with a migration hook |
| **TD-11** | `typescript` pinned to 6.0 | Low | Unpin when `typescript-eslint` supports TS 7 |
| **TD-12** | No app icons in `build/` | Low | Required before the first public release |
| **TD-13** | Collection and request names act as identities (no IDs), which blocks renaming | Low | Introduce stable IDs together with `schemaVersion` |
