# Development setup

## Prerequisites

| Tool | Version | Notes |
|---|---|---|
| Node.js | 20.19+ or 22.12+ | Required by Vite 8. Check with `node -v` |
| npm | 10+ | Ships with Node. The lockfile is `package-lock.json`; don't commit a `yarn.lock` |
| Git | any recent | |
| OS | macOS, Windows or Linux | Packaging for macOS must run on macOS (see [Build and release](build-and-release.md)) |

No global packages are needed. The Electron binary is downloaded by `npm install`.

## First run

```bash
git clone git@github.com:robertorenesc/api-tester-desktop.git
cd api-tester-desktop
npm install
npm run dev
```

`npm run dev` starts Vite on `http://localhost:5173`. Through `vite-plugin-electron`, it also compiles `electron/main.ts` and `electron/preload.ts` into `dist-electron/` and launches Electron pointed at the dev server, with DevTools open. Renderer edits hot-reload. Edits to `electron/*` rebuild and restart Electron.

## npm scripts

| Script | What it does | When to use it |
|---|---|---|
| `npm run dev` | Vite dev server + Electron with HMR | Day-to-day development |
| `npm run build` | `tsc -b` type-check, then Vite builds `dist/` (renderer) and `dist-electron/` (main + preload) | Before E2E tests; CI |
| `npm run preview` | Serves `dist/` in a browser | Rarely; checking the web fallback |
| `npm run lint` | ESLint over the whole repo | Before every commit |
| `npm run typecheck:e2e` | Type-checks the Playwright suite | After editing `e2e/` |
| `npm test` | Vitest unit tests (`src/**/*.test.ts`), under a second | While changing pure logic; before every PR |
| `npm run test:e2e` | Build, then run the Playwright Electron suite | Before every PR |
| `npm run test:e2e:docs` | Same as above, and rewrites `docs/user/images/*.png` | When UI changes affect the User Guide |
| `npm run test:e2e:report` | Opens the last HTML report | Investigating CI failures |
| `npm run electron:build[:mac\|:win\|:all]` | Build, then package installers into `release/` | Releases (see [Build and release](build-and-release.md)) |

## Running the production bundle locally

```bash
npm run build
npx electron .
```

`package.json#main` points to `dist-electron/main.js`. When `VITE_DEV_SERVER_URL` isn't set, the main process loads `dist/index.html` from disk. This is exactly what the E2E suite and the packaged app run.

## Environment variables

| Variable | Read by | Purpose |
|---|---|---|
| `VITE_DEV_SERVER_URL` | `electron/main.ts` | Set automatically by `vite-plugin-electron` in dev. When present, the window loads this URL and opens DevTools |
| `API_TESTER_DATA_FILE` | `electron/main.ts` | Absolute path of the data file. Defaults to `~/.api-tester`. Use it to keep a scratch workspace away from your real one: `API_TESTER_DATA_FILE=/tmp/scratch.json npx electron .` |
| `API_TESTER_BACKGROUND` | `electron/main.ts` | `1` keeps the window hidden and unfocused (no Dock icon on macOS). Set by the E2E fixture |
| `E2E_HEADED` | `e2e/fixtures/app.ts` | `1` shows the app window during E2E runs (debugging) |
| `DOCS_SCREENSHOTS` | `e2e/fixtures/app.ts` | `1` makes the E2E suite write User Guide screenshots |
| `MOCK_API_PORT` | `e2e/fixtures/mock-server.ts` | Port of the E2E mock API (default `4010`) |
| `CI` | `playwright.config.ts` | Enables retries, forbids `test.only`, adds the HTML reporter |

## Working on your own data safely

`npm run dev` uses your real `~/.api-tester` file. To experiment without touching it:

```bash
API_TESTER_DATA_FILE="$PWD/.scratch-data.json" npm run dev
```

(`*.local` and the scratch file should stay untracked. Add your own ignore rule if you pick a different name.)

## Recommended editor setup

- VS Code with the **ESLint** extension and *Format on save* off. The project has no Prettier; match the surrounding style (4-space indentation, no semicolons in `src/`).
- Use the workspace TypeScript version (`node_modules/typescript`), not the editor's bundled one.
