# IPC and security

## Security baseline

| Control | Setting | Where |
|---|---|---|
| Context isolation | `contextIsolation: true` | `electron/main.ts` |
| Node in renderer | `nodeIntegration: false` | `electron/main.ts` |
| Exposed surface | Three storage functions + `platform` string, via `contextBridge` | `electron/preload.ts` |
| Remote content | None. The renderer loads only `dist/index.html` (or the local Vite server in dev) | `electron/main.ts` |
| File system access | Main process only, one fixed file path | `electron/main.ts` |
| macOS hardened runtime | Enabled for packaged builds; entitlements in `build/entitlements.mac.plist` | `package.json#build.mac` |

The renderer can't name an arbitrary path: IPC handlers take **no path argument**. This is the most important property to preserve.

## IPC contract

Exposed as `window.electron` (types in `src/electron.d.ts`):

```ts
window.electron = {
  platform: NodeJS.Platform,
  storage: {
    load():   Promise<{ success: boolean; data?: unknown; error?: string }>,
    save(json: string): Promise<{ success: boolean; error?: string }>,
    exists(): Promise<{ success: boolean; exists?: boolean }>,
  }
}
```

| Channel | Direction | Payload | Main-process behaviour |
|---|---|---|---|
| `storage:load` | renderer → main (invoke) | none | `readFile` + `JSON.parse` + shape check. An unparseable file is moved to `<file>.corrupt-<timestamp>` (`backupPath` returned); an unreadable one sets `writesBlocked` |
| `storage:save` | renderer → main (invoke) | serialised `AppData` string | `writeFile` to `<file>.tmp`, then `rename` (atomic). Refused when `writesBlocked` |
| `storage:exists` | renderer → main (invoke) | none | `fs.access` |

Handlers **never throw** across IPC. They always resolve to a result object, so the renderer doesn't need try/catch around `invoke` for expected failures.

## Adding an IPC channel

1. Add the handler in `electron/main.ts` using `ipcMain.handle('<area>:<verb>', …)`. Keep the `area:verb` naming.
2. **Validate every argument** in the handler. The renderer is untrusted. Never accept file paths, shell commands or URLs to open without an allow-list.
3. Return a `{ success, data?, error? }` object; don't throw.
4. Expose it in `electron/preload.ts` as a narrowly typed function. Never expose `ipcRenderer` itself.
5. Add the type to `src/electron.d.ts`.
6. Call it only from a service in `src/services/`, never from a component.
7. Add an E2E test that exercises it through the UI.

## Outbound HTTP

Requests are sent with `window.fetch` from the renderer ([ADR-0003](adr/0003-send-requests-from-renderer.md)):
- **Production** (`file://` origin): verified to reach servers that send no CORS headers.
- **Development** (`http://localhost:5173` origin): standard browser CORS rules may apply, so some APIs can fail in `npm run dev` but work in the built app. See [Troubleshooting](troubleshooting.md#a-request-works-in-the-built-app-but-fails-in-npm-run-dev).
- Some headers are forbidden to `fetch` and are silently dropped or overridden by Chromium (for example `Host`, `Content-Length`, `Cookie`, `Origin`). A main-process HTTP client would remove this limitation.

## Hardening backlog

Ordered by priority. Each item has a matching entry in [Technical debt](known-issues.md#technical-debt).

1. **Content Security Policy:** `index.html` has no CSP. Add `default-src 'self'; connect-src *; style-src 'self' 'unsafe-inline'` (Emotion needs inline styles) (TD-5).
2. **Explicit `sandbox: true`** in `webPreferences`, after confirming the preload bundle format is compatible (TD-5).
3. **Navigation and window-open guards:** `will-navigate` and `setWindowOpenHandler` that deny everything (TD-5).
4. **Secrets at rest:** store variable values flagged as secret via `safeStorage` instead of plain JSON (TD-6).

## Reporting a vulnerability

Report it privately to the maintainer (see the repository owner on GitHub) rather than in a public issue. Include steps to reproduce and the app version.
