# Testing

## Strategy

| Level | Tooling | Status | Scope |
|---|---|---|---|
| Static analysis | `tsc -b` (strict), ESLint | ✅ in place | Every file |
| Unit | Vitest (`npm test`) | 🟡 started (TD-1) | `CurlParser` is covered; the other pure services in `src/services/` and `src/utils/` are next |
| End-to-end / functional | Playwright `_electron` | ✅ in place | User-visible behaviour of the packaged app |

Unit tests live next to the code as `src/**/*.test.ts` and run in Node with `npm test` (under a second; config in `vitest.config.ts`, separate from the Electron build). Use them for pure logic with many cases, such as parsers and validators.

The E2E suite is the primary safety net today. It drives the **production bundle** (`dist/` + `dist-electron/`) in a real Electron process, the same code path users run.

## Running the suite

```bash
npm run test:e2e            # build + run all specs (~1.5 min)
npx playwright test 04-     # run one spec file (after a build)
npx playwright test -g "path parameters"   # run tests by title
npx playwright test --debug # step through with the inspector
E2E_HEADED=1 npx playwright test 04-   # show the app window while tests run
npm run test:e2e:report     # open the HTML report (CI generates one)
```

Remember to `npm run build` after changing `src/` or `electron/` before running `npx playwright test` directly. The suite tests what's in `dist/`.

## Architecture of the suite

```
e2e/
├── fixtures/
│   ├── app.ts          Playwright fixtures + ApiTesterApp page object
│   ├── mock-server.ts  Deterministic local HTTP API (port 4010)
│   └── seed-data.ts    demoWorkspace: realistic collections & environments
├── specs/
│   ├── 01-app-launch.spec.ts
│   ├── 02-sending-requests.spec.ts
│   ├── 03-responses-and-errors.spec.ts
│   ├── 04-collections.spec.ts
│   ├── 05-saving-requests.spec.ts
│   ├── 06-tabs.spec.ts
│   ├── 07-environments.spec.ts
│   ├── 08-data-safety.spec.ts
│   ├── 09-curl-import.spec.ts
│   └── 99-known-issues.spec.ts
└── tsconfig.json
```

### Isolation guarantees

- **Never touches real user data.** Each test gets a fresh temp directory and passes `API_TESTER_DATA_FILE=<tmp>/data.json` to Electron. The directory is deleted afterwards. The data file is attached to the report when a test fails.
- **No internet.** All requests target the local mock server (`MOCK_URL`, default `http://localhost:4010`). It starts once per worker.
- **Fresh app per test.** Every test launches its own Electron instance, so there's no shared UI state.
- **Runs in the background.** The fixture sets `API_TESTER_BACKGROUND=1`, so the app never shows or focuses its window and, on macOS, has no Dock icon. You can keep working while the suite runs. Chromium still renders the hidden window, so clicks and screenshots behave the same (verified: regenerated screenshots are byte-identical apart from timestamps). Set `E2E_HEADED=1` to watch the window when debugging.
- **No animations.** The fixture injects CSS that disables transitions and animations. MUI's `Collapse` slides sidebar rows for about 300 ms, and a click dispatched mid-slide can land on the wrong row. This was a real source of flakiness.
- **Serial execution** (`workers: 1`) because the mock server uses a fixed port. The fixed port keeps URLs in screenshots stable.

### Fixtures

| Fixture | Type | Use |
|---|---|---|
| `app` | `ApiTesterApp` | Launched app + page object. `app.page` is the Playwright `Page` |
| `seed` | option, `AppData \| string \| undefined` | Initial data-file contents: `test.use({ seed: demoWorkspace })`. A string is written verbatim (corrupt-file tests). Default `undefined` simulates a first launch |
| `mockServer` | worker, auto | Starts and stops the mock API |

### Page object: `ApiTesterApp`

Locators use **roles and accessible names**, not CSS classes or test IDs. That keeps tests readable and doubles as an accessibility check. If you rename a button or remove an `aria-label`, tests fail on purpose.

| Member | Purpose |
|---|---|
| `sidebar`, `requestTabs`, `requestOptions`, `response` | Scoped regions (`nav "Collections"`, `tablist "Open requests"`, `region "Request options"`, `region "Response"`) |
| `setUrl`, `setMethod`, `send()` | `send()` waits for the network request to finish **and** the response region to stop being `aria-busy` |
| `openOptionsTab`, `openResponseTab`, `fillKeyValueTable`, `setJsonBody` | Request editing |
| `responseText()`, `responseJson()` | Read the CodeMirror viewer. `responseJson` retries until it holds JSON other than the placeholder |
| `collection(name)`, `savedRequest(method, title)`, `addCollection`, `addRequestToCollection` | Sidebar |
| `readData()`, `expectSaved(predicate)` | Assert on the data file. `expectSaved` polls, to absorb the 1 s auto-save debounce |
| `restart()` | Close and relaunch on the same data file (persistence tests) |
| `docShot(name, locator?)` | Capture a User Guide screenshot (no-op unless `DOCS_SCREENSHOTS=1`) |

### Mock API routes

| Route | Response |
|---|---|
| `GET /api/users` | Three users |
| `GET /api/users/:id` | One user, or 404 `{ "error": "User not found" }` |
| `POST /api/users` | 201, echoes the body with `id: 4` |
| `ANY /api/echo` | Echoes `method`, `path`, `query`, `headers`, `body` (ideal for asserting what was sent) |
| `GET /api/slow` | 200 after 1.5 s (loading state) |
| `GET /api/error` | 500 |
| `GET /html`, `/xml`, `/text` | Content-type samples |

## Writing a new test

```ts
import { test, expect } from '../fixtures/app'
import { MOCK_URL } from '../fixtures/mock-server'

test('custom headers are sent with the request', async ({ app }) => {
    await app.setUrl(`${MOCK_URL}/api/echo`)
    await app.openOptionsTab('Headers')
    await app.fillKeyValueTable(app.requestOptions, { 'X-Request-Id': 'e2e-123' })

    await app.send()

    const echo = await app.responseJson<{ headers: Record<string, string> }>()
    expect(echo.headers['x-request-id']).toBe('e2e-123')
})
```

Guidelines:
- **Assert outcomes the user cares about.** Prefer `/api/echo` (what the server received) and `expectSaved` (what was persisted) over checking internal state.
- **Use web-first assertions** (`await expect(locator).toHaveText(…)`), which retry. Never use `waitForTimeout` in a test. The exceptions are `docShot`, which settles animations, and asserting that something did **not** happen (for example, no save after the 1 s debounce in `08-data-safety`).
- **One behaviour per test**, named as a sentence that describes it.
- New user-visible behaviour needs a test **and**, if it appears in the User Guide, a `docShot`.
- Type into CodeMirror with `page.keyboard.insertText`, which bypasses bracket auto-closing (see `setJsonBody`).

## Known-issue tests (`99-known-issues.spec.ts`)

Each verified product gap has a test describing the **desired** behaviour, marked `test.fail()`:
- While the gap exists, the test fails as expected and the suite stays green (the list reporter shows ✘ but counts it as passed).
- When someone fixes the gap, the test passes and Playwright reports **"expected to fail, but passed"**. Remove the `test.fail()` line, move the test into the relevant feature spec, and delete the entry from [Known issues](known-issues.md).

When adding one, make sure it fails **for the stated reason**: check the error message, not just the outcome.

## Regenerating User Guide screenshots

```bash
npm run test:e2e:docs
```

This runs the whole suite with `DOCS_SCREENSHOTS=1`. Each `app.docShot('<name>')` call writes `docs/user/images/<name>.png`:
- window at 1400×860, `--force-device-scale-factor=1` (identical output on Retina and non-Retina machines)
- mouse parked on the title bar, caret hidden, animations disabled
- element screenshots (`docShot(name, locator)`) for dialogs and the sidebar

Review the image diff in the PR like any other change. Ordinary `npm run test:e2e` runs never modify the images.

## Continuous integration

`.github/workflows/ci.yml` runs on every pull request and on `main`:
- **checks** job: `npm run lint`, `npm run typecheck:e2e`, `npm run build`, `npm test`
- **e2e** job: the full suite on `ubuntu-latest`, under `xvfb-run` (Electron needs a display even with its window hidden), with `CI=true` (2 retries, HTML report, `test.only` forbidden). Ubuntu 24.04 blocks the user namespaces Chromium's sandbox needs, so the job first runs `sysctl kernel.apparmor_restrict_unprivileged_userns=0`.

When the e2e job fails, download the **playwright-report** artifact from the run and open it with `npx playwright show-report <folder>`; traces are included for failed tests.

Packaging on all three OSes is checked by the Release workflow on PRs that touch packaging, and every merge to `main` that changes the app is released automatically once CI passes (see [Build and release](build-and-release.md#continuous-integration-and-releases-github-actions)).
