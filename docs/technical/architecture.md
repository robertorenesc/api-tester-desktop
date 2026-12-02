# Architecture

This page describes how API Tester is put together at runtime. Design rationale is in the [ADRs](adr/README.md).

## 1. System context

```mermaid
flowchart LR
    user([Developer / QA engineer])
    app[API Tester<br/>desktop app]
    apis[(Any HTTP/HTTPS API<br/>local or remote)]
    file[(~/.api-tester<br/>JSON data file)]

    user -- composes and sends requests --> app
    app -- HTTP requests --> apis
    apis -- responses --> app
    app -- reads / writes --> file
```

API Tester has **no backend service and no account system**. Everything runs on the user's machine. The only outbound traffic is the requests the user sends.

## 2. Process model

API Tester is a standard two-process Electron application.

```mermaid
flowchart TB
    subgraph Main["Main process (Node.js) — electron/main.ts"]
        win[BrowserWindow<br/>1400×900, hidden title bar]
        ipc[IPC handlers<br/>storage:load / save / exists]
        fs[(node:fs/promises)]
        ipc --> fs
    end

    subgraph Preload["Preload — electron/preload.ts"]
        bridge["contextBridge → window.electron<br/>{ platform, storage }"]
    end

    subgraph Renderer["Renderer (Chromium) — src/"]
        react[React 19 + MUI app]
        svc[Services<br/>ApiService · StorageService<br/>UrlService · FormatterService]
        fetch[window.fetch]
        react --> svc
        svc --> fetch
    end

    Renderer -- "ipcRenderer.invoke('storage:*')" --> bridge
    bridge --> ipc
    fetch -- HTTP --> ext[(Target API)]
```

| Process | Responsibility | Node access |
|---|---|---|
| **Main** (`electron/main.ts`) | Window lifecycle; owns the data file; exposes three IPC handlers | Full |
| **Preload** (`electron/preload.ts`) | Publishes a minimal, typed API on `window.electron` through `contextBridge` | Limited (isolated world) |
| **Renderer** (`src/`) | All UI and all business logic, **including sending HTTP requests with `fetch`** | None (`nodeIntegration: false`, `contextIsolation: true`) |

HTTP requests are issued from the renderer, not proxied through the main process. The consequences of this choice are recorded in [ADR-0003](adr/0003-send-requests-from-renderer.md).

## 3. Renderer architecture

### 3.1 Layers

```mermaid
flowchart TB
    subgraph UI["Presentation — src/components"]
        App --> Header
        App --> CollectionsPanel
        App --> RequestTabsManager
        RequestTabsManager --> RequestPanel
        RequestTabsManager --> VariablesDialog
        RequestPanel --> RequestPanelHeader & RequestPanelURL & RequestPanelOptions & RequestPanelResponse
        RequestPanel --> SaveToCollectionDialog
    end
    subgraph State["State — src/contexts, src/hooks"]
        AppDataContext
        useRequestExecution
    end
    subgraph Services["Services — src/services, src/utils"]
        ApiService
        StorageService
        UrlService
        FormatterService
        ValidationService
    end

    CollectionsPanel & SaveToCollectionDialog & VariablesDialog --> AppDataContext
    RequestPanel --> useRequestExecution --> ApiService
    RequestPanel --> UrlService
    RequestPanelResponse --> FormatterService
    CollectionsPanel --> ValidationService
    AppDataContext --> StorageService
```

**Rules of the layering**
- Components never call `window.electron` directly. Persistence goes through `AppDataContext`, which uses `StorageService`.
- Components never call `fetch` directly. Requests go through `useRequestExecution`, which uses `ApiService`.
- Services are framework-free TypeScript: static classes or singletons with no React imports. This keeps them unit-testable.

### 3.2 State ownership

| State | Owner | Lifetime | Persisted |
|---|---|---|---|
| Collections, environments | `AppDataContext` (`AppDataProvider`) | Whole session | Yes, auto-saved to the data file |
| Open tabs, active tab | `RequestTabsManager` | Session | No |
| A tab's method, URL, headers, params, body | That tab's `RequestPanel` (local `useState`) | While the tab is open | Only when the user saves it to a collection |
| Last response, loading flag | `useRequestExecution` (one per `RequestPanel`) | While the tab is open | No |
| Sidebar collapsed, folders expanded | `CollectionsPanel` / `CollectionTree` | Session | No |

Every open tab keeps its `RequestPanel` **mounted**; inactive tabs are hidden with `display: none`. A tab therefore keeps its draft state across tab switches without lifting that state into `RequestTabsManager`.

> **Pitfall (fixed 2026-12).** An earlier version lifted each tab's state into `RequestTabsManager` (`currentState`) and fed it back down as `initialRequestData`. That created a render loop that kept resetting the parameter tables, so pasting a URL never populated query or path parameters. `initialRequestData` must stay the **saved request the tab was opened from**, never the live draft.

### 3.3 Key flows

**Send a request**

```mermaid
sequenceDiagram
    actor U as User
    participant P as RequestPanel
    participant H as useRequestExecution
    participant A as ApiService
    participant T as Target API
    participant R as RequestPanelResponse

    U->>P: click Send
    P->>P: replace :pathParams, collect headers
    P->>H: executeRequest(method, url, headers, body)
    H->>A: executeRequest(...)
    A->>T: fetch (30 s timeout via AbortController)
    T-->>A: HTTP response
    A-->>H: ApiResponse or throws ApiError
    H-->>P: response state (error mapped to a synthetic ApiResponse)
    P->>R: response
    R->>R: detect content type, pretty-print, render
```

**Save a request to a collection.** `RequestPanel`, then `SaveToCollectionDialog`, then `AppDataContext.updateCollection` or `addCollection`. The state change triggers a debounced auto-save (1 s), which calls `StorageService.save`, then IPC `storage:save`, which writes a temp file and renames it over the data file. See [Data model and persistence](data-model-and-persistence.md).

**Application start.** The main process creates the window and loads `dist/index.html`, or the Vite dev server URL in development. `AppDataProvider` mounts and calls `StorageService.load()`, which uses IPC `storage:load` to read the data file. If the file is missing, the app starts empty. If it exists but can't be loaded, it's moved aside (never overwritten) and `DataLoadAlert` tells the user.

## 4. Cross-cutting concerns

| Concern | Approach |
|---|---|
| Error containment | `ErrorBoundary` wraps the whole app, and separately the collections panel and the tab area, so one failing area doesn't blank the window |
| Validation | `ValidationService` (collection names) and URL checks in `RequestPanelURL` / `UrlService` |
| Accessibility | Regions and icon buttons carry accessible names (`aria-label`). The E2E suite relies on them, so removing one breaks tests by design |
| Theming | One light MUI theme in `src/theme.ts` (compact spacing and typography) |
| Web fallback | `StorageService` falls back to `localStorage` when `window.electron` is absent, so the renderer can run in a plain browser (`npm run dev` without Electron) |
