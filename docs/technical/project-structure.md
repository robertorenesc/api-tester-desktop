# Project structure

```
api-tester-desktop/
├── electron/                     Main-process code (Node.js)
│   ├── main.ts                   Window creation, IPC handlers, data-file I/O
│   └── preload.ts                contextBridge → window.electron
├── src/                          Renderer (React) code
│   ├── main.tsx                  Entry point: ThemeProvider → AppDataProvider → App
│   ├── App.tsx                   Layout: Header, CollectionsPanel, RequestTabsManager
│   ├── theme.ts                  MUI theme (compact spacing/typography)
│   ├── electron.d.ts             Types for window.electron
│   ├── components/
│   │   ├── Header.tsx            Draggable app bar
│   │   ├── RequestTabsManager.tsx  Open-request tabs + Import and Variables buttons
│   │   ├── CollectionsPanel/     Sidebar: tree, add/delete collection & request
│   │   ├── RequestPanel/         One request editor (URL bar, options, response)
│   │   │   ├── RequestPanelOptions/   Headers / Parameters / Body tabs
│   │   │   └── RequestPanelResponse/  Body / Headers viewer
│   │   ├── ImportCurlDialog/     Paste a curl command; shows why an invalid one is rejected
│   │   ├── SaveToCollectionDialog/
│   │   ├── VariablesDialog/      Environments and their variables
│   │   └── common/          ErrorBoundary, DataLoadAlert
│   ├── contexts/AppDataContext.tsx   Global persisted state + auto-save
│   ├── hooks/useRequestExecution.ts  Send/retry/cancel state machine
│   ├── services/                 Framework-free logic
│   │   ├── ApiService.ts         fetch wrapper, timeout, error taxonomy
│   │   ├── CurlParser.ts         curl command → RequestData (+ CurlParser.test.ts)
│   │   ├── StorageService.ts     IPC/localStorage persistence, serialised saves
│   │   ├── UrlService.ts         Query/path parameter parsing and building
│   │   └── FormatterService.ts   JSON/HTML/XML pretty-printing, content-type detection
│   ├── types/                    api.ts (HTTP + ApiError), storage.ts (AppData schema)
│   └── utils/                    validation.ts, typeGuards.ts, body.ts (body types, form encoding)
├── e2e/                          Playwright Electron suite (see testing.md)
│   ├── fixtures/                 app.ts (page object + fixtures), mock-server.ts, seed-data.ts
│   └── specs/                    NN-feature.spec.ts, 99-known-issues.spec.ts
├── docs/                         This documentation
├── build/                        Packaging assets (entitlements, icons — see build/README.md)
├── public/                       Static files copied verbatim into dist/
├── index.html                    Renderer HTML shell
├── vite.config.ts                Vite + vite-plugin-electron (main & preload entries)
├── playwright.config.ts          E2E configuration
├── eslint.config.js              Flat ESLint config
├── tsconfig*.json                Project references: app, node (vite config), electron
└── package.json                  Scripts, dependencies, electron-builder config ("build")
```

## Generated directories (never commit)

| Path | Produced by |
|---|---|
| `dist/` | `vite build` (renderer bundle) |
| `dist-electron/` | `vite build` / `vite` via `vite-plugin-electron` |
| `release/` | electron-builder installers |
| `test-results/`, `playwright-report/` | Playwright |

All of these are in `.gitignore`.

## Where new code goes

| You are adding… | Put it in | Notes |
|---|---|---|
| A new screen region or dialog | `src/components/<Feature>/<Feature>.tsx` | One folder per feature; colocate sub-components |
| Logic with no React dependency | `src/services/` (or `src/utils/` for tiny helpers) | Static class or exported singleton |
| Something persisted | `src/types/storage.ts` + `AppDataContext` | Keep the schema backward compatible; see [Data model](data-model-and-persistence.md#schema-evolution) |
| Something needing Node or the OS | `electron/main.ts` + IPC handler + `preload.ts` + `src/electron.d.ts` | Follow [IPC and security](ipc-and-security.md#adding-an-ipc-channel) |
| A user-visible feature | Also: an `e2e/specs/` test and a User Guide page | Required by the [definition of done](coding-standards.md#definition-of-done) |

## Dead code currently in the tree

These files compile but nothing imports them. They're tracked in [Technical debt](known-issues.md#technical-debt).

- `src/components/MainMenu.tsx`: drawer with Collections / Environments / History entries, never rendered
- `src/components/RequestPanel/hooks/useRequestState.ts`, `useUrlSync.ts`: superseded by logic inside `RequestPanel.tsx`
- `ValidationService.validateHeaderName`, `validateParameterName`, `validateEnvironmentName`, `validateJsonBody`: defined, never called
