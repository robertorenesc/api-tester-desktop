# Known issues and technical debt

## Known issues (product gaps)

Each entry is **verified by an executable test** in `e2e/specs/99-known-issues.spec.ts`. The test describes the desired behaviour and is marked `test.fail()` (see [Testing](testing.md#known-issue-tests-99-known-issuesspects)). User-facing wording for the same gaps is in the [User Guide FAQ](../user/10-troubleshooting-faq.md#current-limitations).

| ID | Issue | Impact | Root cause | Suggested fix |
|---|---|---|---|---|
| **KI-1** | Environment variables are applied to the URL and parameters only: `{{name}}` in headers and body is sent literally | Tokens can't come from the environment (`Authorization: Bearer {{token}}`) | The substitution step in `RequestPanel.handleSendRequest` only covers the URL so far | Run `substituteVariables` on header values and the body too, and report unknown variables there the same way |
| **KI-2** | For HTTP 4xx and 5xx, the server's response body and headers aren't shown; a synthetic `{ error, code, statusCode }` is shown instead | Users can't read API error messages, which is a core debugging need | `ApiService` throws `ApiError` on `!response.ok` and discards the parsed body | Return a normal `ApiResponse` for any HTTP status; reserve `ApiError` for transport failures (network, timeout, parse) |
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
| **TD-7:** no CI pipeline | GitHub Actions: `ci.yml` (lint, types, build, unit and E2E tests on every PR) and `release.yml` (installers for macOS and Windows; Linux packaging is disabled, published as a GitHub Release on version tags) |
| **KI-3:** the *x-www-form-urlencoded* body type sent nothing (the form table was local state) | `RequestPanel` owns `body` and the new `bodyType`; `RequestBody` is controlled and serialises form rows with `URLSearchParams` on every edit. The `Content-Type` defaults from the body type. Covered by `02-sending-requests › x-www-form-urlencoded body is sent…` |
| **KI-4:** **Format** only changed the editor text | Format now calls `onChange`. Covered by `05-saving-requests › "Format" updates the JSON body…` |
| Non-JSON bodies of saved requests were shown as "None" and lost on the next edit; bodies were dropped for `DELETE` and `OPTIONS` | New **Text** body type, `bodyType` persisted (inferred for older files); `ApiService` sends a body for every method but GET and HEAD |
| **KI-1 (part):** environment variables were never applied, and `{{baseUrl}}/users` was rejected as an invalid URL | Environment selector next to **Variables** (`activeEnvironment` saved in the data file); `{{name}}` substituted in the URL and query/path parameter values before validation and sending, with "Sends to …" or the unknown variable shown under the URL; duplicate environment names rejected. Covered by `07-environments › using variables in requests`. Headers and body remain (KI-1) |
| `useRequestExecution.executeRequest` was recreated on every render (unstable `mergedOptions` dependency) | Depend on primitive options; recurse through an inner function |

## Technical debt

| ID | Item | Risk | Notes |
|---|---|---|---|
| **TD-1** | Few unit tests: only `CurlParser` is covered (Vitest, `npm test`) | Medium | Add `UrlService`, `FormatterService`, `ValidationService`, `utils/body` and `ApiService` (mock `fetch`) |
| **TD-3** | Save errors are tracked in `AppDataContext.saveStatus` but never shown | Medium | Add a snackbar or status indicator |
| **TD-4** | 6 × `react-hooks/set-state-in-effect` (props mirrored into state) | Medium | Same family as the param-sync bug. Refactor to derived state or keyed remounts, then make the rule an error again |
| **TD-5** | Electron hardening: no CSP, `sandbox` not explicit, no navigation or window-open guards | Medium | See [IPC and security › Hardening backlog](ipc-and-security.md#hardening-backlog) |
| **TD-6** | Secrets (tokens in headers and variables) stored in plain text | Medium | `safeStorage` for values marked secret |
| **TD-8** | Single 1.1 MB renderer chunk | Low | Lazy-load CodeMirror languages and dialogs |
| **TD-9** | Dead code: `MainMenu.tsx`, `useRequestState.ts`, `useUrlSync.ts`, four unused `ValidationService` methods; HTTP method colours hard-coded outside the theme | Low | Delete or wire up |
| **TD-10** | No schema version in the data file | Low (until the first breaking change) | Add `schemaVersion` with a migration hook |
| **TD-11** | `typescript` pinned to 6.0 | Low | Unpin when `typescript-eslint` supports TS 7 |
| **TD-12** | No app icons in `build/` | Low | Required before the first public release |
| **TD-13** | Collection and request names act as identities (no IDs), which blocks renaming. `RequestTabsManager.openRequest` also matches open tabs by title, so a saved request named like an open tab (e.g. "Request 1") only switches to that tab | Low | Introduce stable IDs together with `schemaVersion` |
