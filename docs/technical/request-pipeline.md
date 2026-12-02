# Request pipeline

This page traces a request from the URL bar to the response viewer.

## 1. Editing: `RequestPanel`

Each tab owns one `RequestPanel` holding:

| State | Type | Source of truth for |
|---|---|---|
| `method` | `HttpMethod` | Method dropdown |
| `url` | `string` | URL field, including `?query` and `:path` placeholders |
| `queryParams` | `Parameter[]` | Parameters › Query Parameters table |
| `pathParams` | `Parameter[]` | Parameters › Path Parameters table |
| `headers` | `Parameter[]` | Headers table |
| `body` | `string` | Body tab (JSON editor) |

`Parameter = { id, key, value }`. Every table keeps **one trailing empty row**, and typing in it appends a new one (`ParameterTable`).

### URL and parameter synchronisation

```mermaid
flowchart LR
    url[url] -- "effect on url:<br/>UrlService.parseQueryParams" --> qp[queryParams]
    qp -- "handleQueryParamsChange:<br/>UrlService.buildUrlWithParams" --> url
    url -- "effect on url:<br/>UrlService.parsePathParams<br/>(keeps existing values)" --> pp[pathParams]
```

- **URL to query table:** parsed on every URL change. The table is replaced only if the key/value pairs actually differ, which prevents loops.
- **Query table to URL:** editing the table rebuilds the query string with `URLSearchParams`. Clearing every row strips the query string.
- **URL to path table:** `:name` segments (`/:([a-zA-Z_][a-zA-Z0-9_]*)/`) become rows. Values already entered for the same key are kept.
- **Path table to URL:** never. The URL keeps its `:placeholders`; substitution happens only at send time.
- `isLoadingInitialDataRef` suppresses the URL effects for 100 ms while a saved request is loaded into the panel, so loading doesn't clobber saved parameter values.

## 2. Sending: `handleSendRequest`

1. `UrlService.replacePathParams(url, pathParams)` replaces each `:key` with its value. Empty values leave the placeholder in place.
2. Headers with an empty key are dropped and the rest become a `Record<string,string>`.
3. `useRequestExecution.executeRequest(method, finalUrl, headers, body)` runs.

Send is disabled while a request is in flight, when the URL is empty, or when the URL isn't a valid `http:`/`https:` URL.

## 3. Executing: `useRequestExecution` and `ApiService`

`useRequestExecution` manages `isLoading`, `response`, `error`, and optional retries. It's configured with `maxRetries: 0` by default, so there are no retries today. It converts any `ApiError` into a **synthetic `ApiResponse`** so the UI has a single rendering path:

```json
{ "status": 404, "statusText": "CLIENT_ERROR",
  "headers": {},
  "data": { "error": "HTTP 404: Not Found", "code": "CLIENT_ERROR", "statusCode": 404, "retries": 0 } }
```

`ApiService.executeRequest`:
- validates the URL (http/https only)
- sends headers as given. `RequestPanel.handleSendRequest` has already added a `Content-Type` derived from the body type (`utils/body.ts#defaultContentType`: JSON, form or `text/plain`) when the user didn't set one, and passes no body for type **None**
- attaches the body for every method except `GET` and `HEAD` (which `fetch` forbids)
- aborts after **30 s** (`AbortController`)
- parses the body as JSON when `content-type` contains `application/json`, otherwise as text

### Error taxonomy (`ApiErrorCode`)

| Code | Raised when | `status` shown |
|---|---|---|
| `CLIENT_ERROR` | HTTP 4xx, or invalid URL | 4xx (400 for invalid URL) |
| `SERVER_ERROR` | HTTP 5xx | 5xx |
| `TIMEOUT` | No response within 30 s | 408 |
| `NETWORK_ERROR` | `fetch` throws `TypeError` (DNS, refused connection, TLS, CORS) | 0 |
| `PARSE_ERROR` | `application/json` response that isn't valid JSON | HTTP status |
| `UNKNOWN` | Anything else | 0 |

> **Known issue KI-2:** for 4xx and 5xx, the server's own response body and headers are discarded and replaced by the synthetic body above. Users can't see API error payloads. See [Known issues](known-issues.md).

## 4. Rendering: `RequestPanelResponse`

1. `FormatterService.detectContentType(content-type)` returns `json`, `html`, `xml` or `text`.
2. String bodies go through `FormatterService.format`. Object bodies go through `JSON.stringify(…, null, 2)`.
3. CodeMirror shows the result read-only, with the matching language extension, line numbers, folding, and search (`Ctrl/Cmd+F`).
4. The Headers tab lists the response headers as a table.

The HTML and XML formatters are simple tag-based indenters, not full parsers. They put text nodes on their own lines and don't handle `<pre>`, CDATA or inline scripts specially.

## Importing a curl command

`services/CurlParser.ts#parseCurl` turns a command into a `RequestData` (including `bodyType`), or returns `{ ok: false, error }`. It's a pure function, unit-tested in `CurlParser.test.ts`, and deliberately strict: anything it can't reproduce exactly is rejected rather than partially imported ([ADR-0006](adr/0006-hand-written-curl-parser.md)).

```mermaid
flowchart LR
    btn[Import button] --> dlg[ImportCurlDialog]
    paste[Paste in URL field<br/>looksLikeCurl] --> rtm[RequestTabsManager<br/>handlePastedCurl]
    dlg --> parse[parseCurl]
    rtm --> parse
    parse -- ok --> tab[openImportedRequest<br/>always a new tab]
    parse -- error --> err[ImportCurlDialog<br/>shows the reason, keeps the text]
```

1. **Tokenizer:** a bash subset: `'…'`, `"…"` (with `\" \\ \$ \``), `$'…'` ANSI-C strings (Chrome's "Copy as cURL"), backslash escapes and `\`-newline continuations. Unquoted `| ; & < >`, backticks and `$VAR`/`$(…)` are errors.
2. **Options:** a table of supported, ignored (output/transport only) and explicitly unsupported options; anything else is an error. Short options can be combined (`-sSL`) or carry attached values (`-XPOST`).
3. **Request:** method inference follows curl (`-I` HEAD, `-G` GET, data POST, else GET). Without a `Content-Type`, data gets curl's default `application/x-www-form-urlencoded`; the body type is then `json`, `form-urlencoded` or `text` as described in the [User Guide](../user/11-importing-curl.md#what-gets-imported).

To support a new option, add it to the option tables in `CurlParser.ts`, handle it in `build()`, and add a case to `CurlParser.test.ts` (and to the User Guide table).
