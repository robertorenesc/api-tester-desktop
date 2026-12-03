# Data model and persistence

## Location

| Context | Storage |
|---|---|
| Desktop app | A single JSON file, `~/.api-tester` by default (note: a **file**, not a folder) |
| Desktop app with `API_TESTER_DATA_FILE` set | The file at that path (used by tests and scratch sessions) |
| Renderer running in a plain browser | `localStorage["api-tester-data"]` |

> Versions before the TypeScript rewrite used a **folder** named `~/.api_tester/` (underscore) containing `environments.json`, `requests.json` and `history.json`. The current app doesn't read that folder, and no migration exists.

## Schema

Defined in `src/types/storage.ts`.

```ts
interface AppData {
  collections: Collection[]
  environments: Environment[]
  activeEnvironment?: string           // name of the environment applied to requests; missing = none
}

interface Collection {
  name: string                         // unique, case-insensitive; acts as the collection's identity
  requests: RequestData[]
}

interface RequestData {
  title: string                        // unique within a collection; acts as the request's identity
  method: string                       // 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS'
  url: string                          // may contain :pathParams and a ?query string
  headers: Record<string, string>
  parameters: Record<string, string>   // query parameters (mirrors the URL's query string)
  pathParameters?: Record<string, string> // values for :placeholders (optional: older files lack it)
  body: string                         // raw body text as sent; form bodies are stored as `a=1&b=2`
  bodyType?: 'none' | 'json' | 'form-urlencoded' | 'text' // optional: older files lack it
}

// When bodyType is missing (files written before it existed), utils/body.ts#resolveBodyType
// infers it: '' → 'none', valid JSON → 'json', anything else → 'text'.

interface Environment {
  name: string                         // unique (the Variables editor rejects duplicates); referenced by activeEnvironment
  variables: Record<string, string>    // used as {{key}} in the URL and parameters
}

// activeEnvironment naming an environment that no longer exists means none is selected.
```

Example file:

```json
{
  "collections": [
    {
      "name": "Users API",
      "requests": [
        {
          "title": "Get user by id",
          "method": "GET",
          "url": "https://api.example.com/users/:id",
          "headers": { "Accept": "application/json" },
          "parameters": {},
          "pathParameters": { "id": "42" },
          "body": ""
        }
      ]
    }
  ],
  "environments": [
    { "name": "Local", "variables": { "baseUrl": "http://localhost:8080" } }
  ]
}
```

### Identity

There are **no IDs** in the persisted model. The UI derives keys from names:
- collection key: `collection.name`
- request key: `` `${collection.name}::${request.title}` ``

This is why collection names must be unique (case-insensitive check in `CollectionsPanel`) and why saving a request with an existing title triggers the override dialog. Renaming would require rewriting keys, which is one reason renaming collections isn't supported yet.

## Write path (auto-save)

```mermaid
sequenceDiagram
    participant C as Component
    participant Ctx as AppDataContext
    participant S as StorageService
    participant M as Main process

    C->>Ctx: addCollection / updateCollection / …
    Ctx->>Ctx: setAppData (immutable update)
    Note over Ctx: useEffect on appData:<br/>debounce 1000 ms
    Ctx->>S: save(appData)
    S->>S: chain onto saveQueue (serialises writes)
    S->>M: ipc storage:save (JSON, 2-space indent)
    M->>M: fs.writeFile(CONFIG_FILE)
```

- **Debounce:** 1 s after the last change. Bursts of edits produce one write.
- **Serialisation:** `StorageService` chains saves on a promise queue, so two writes never interleave.
- **Unmount flush:** `AppDataProvider` queues a final save on unmount.
- **What isn't persisted:** open tabs, drafts in tabs, responses, UI layout. A request survives a restart only if the user **saves it to a collection**.

## Read path (startup)

1. The `AppDataProvider` mount effect calls `storageService.load()`.
2. The main process reads the file, `JSON.parse`s it, and checks it has `collections` and `environments` arrays:
   - success: `{ success: true, data }`
   - missing file: `{ success: false, error: 'File not found' }`
   - **invalid JSON or wrong shape:** the file is renamed to `<file>.corrupt-<timestamp>`, then `{ success: false, error, backupPath }`
   - **unreadable** (for example permissions), or the rename fails: the file is left in place, saving is disabled for the session, and `{ success: false, error, writesBlocked: true }` is returned
3. `StorageService.load` maps a missing file to `defaultAppData` with success. Any other failure is passed on with `defaultAppData`, `backupPath` and `writesBlocked`.
4. The provider starts with the loaded data, or empty plus a `loadIssue` that `DataLoadAlert` shows under the header.
5. The provider sets `hasLoadedRef`. From then on, any state change triggers auto-save.

Writes (`storage:save`) go to `<file>.tmp`, which is then renamed over the data file. A rename is atomic on the same filesystem, so a crash leaves either the old or the new file, never a truncated one.

### Failure modes

| Situation | Behaviour | Risk |
|---|---|---|
| File missing (first run) | Starts empty; the file is created on the first auto-save | None |
| Corrupt JSON or not an API Tester file | File moved to `<file>.corrupt-<timestamp>`; starts empty; alert names the backup | None: the original bytes are preserved. Covered by `08-data-safety` |
| File exists but can't be read | Starts empty; file untouched; saving disabled for the session; error alert | Changes made in that session are lost on quit (the alert says so) |
| Write fails (permissions, disk full) | `saveStatus = 'error'` in context; nothing in the UI shows it | Silent data loss. Tracked as [TD-3](known-issues.md#technical-debt) |
| Crash mid-write | Temp file plus rename: the data file is either the old or the new version | A stray `<file>.tmp` may remain; it's overwritten by the next save |

## Schema evolution

There's no schema version field today. Until one is introduced:
- **Only add optional fields** (as `pathParameters?` was). Never rename or remove fields.
- Readers must tolerate missing optional fields (`initialRequestData.pathParameters || {}`).
- If a breaking change becomes necessary, first add `"schemaVersion": 1` and a migration step in `StorageService.load`, and record the decision in an ADR.

## Sensitive data

The data file is **plain text**. Tokens typed into headers or environment variables are stored unencrypted in the user's home directory. See [IPC and security](ipc-and-security.md#hardening-backlog).
