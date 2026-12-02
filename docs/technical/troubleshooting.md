# Troubleshooting (developers)

## `npm install` fails with `ERESOLVE … peer typescript`

`typescript-eslint` 8 supports TypeScript up to 6.0. Keep `"typescript": "~6.0.0"`. Don't use `--force` or `--legacy-peer-deps` to get past it.

## `npm run dev` opens a blank window

- Check the DevTools console (it opens automatically in dev).
- Make sure nothing else is using port **5173**. Vite would pick another port, but Electron is given the URL Vite reports, so stale processes are the usual culprit. Run `lsof -i :5173` and kill leftovers.
- Delete `dist-electron/` and restart. A stale main or preload build can mismatch.

## `npx electron .` shows a blank window

You haven't built. Run `npm run build` first. `main.js` loads `dist/index.html`.

## A request works in the built app but fails in `npm run dev`

In dev, the page origin is `http://localhost:5173`, so Chromium applies CORS to `fetch`. The built app loads from `file://` and isn't affected in the same way. Test against the built app (`npm run build && npx electron .`), or have the API send CORS headers. A permanent fix is to move HTTP into the main process ([ADR-0003](adr/0003-send-requests-from-renderer.md)).

## E2E: `Error: listen EADDRINUSE :::4010`

Another process (often an aborted test run) holds the mock-server port. Run `lsof -i :4010` and kill it, or run with `MOCK_API_PORT=4011`. Don't do the latter when regenerating screenshots, because URLs in the images would change.

## E2E: tests fail right after changing `src/`

The suite runs the **built** bundle. Use `npm run test:e2e`, which builds first, or run `npm run build` before `npx playwright test`.

## E2E: "expected to fail, but passed"

Good news: a known issue was fixed. Follow [Testing › Known-issue tests](testing.md#known-issue-tests-99-known-issuesspects).

## E2E on Linux CI: `Missing X server or $DISPLAY`

Run under a virtual display: `xvfb-run -a npm run test:e2e`.

## The app starts empty with a "saved data couldn't be loaded" alert

The data file failed to parse (for example after a manual edit) and was moved to `~/.api-tester.corrupt-<timestamp>`; the alert shows the exact path. Nothing was lost. To recover: quit the app, locate the error with `python3 -m json.tool ~/.api-tester.corrupt-<timestamp>`, fix it, and copy the file back to `~/.api-tester`.

If the alert says changes won't be saved, the file couldn't be read at all (usually permissions: check `ls -l ~/.api-tester`). It was left untouched.

## Lint shows 6 `set-state-in-effect` warnings

Expected; they're tracked as [TD-4](known-issues.md#technical-debt). Lint must show **0 errors**.
