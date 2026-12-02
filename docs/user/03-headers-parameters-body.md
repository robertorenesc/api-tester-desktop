# 3. Headers, parameters and body

The left pane has three tabs: **Headers**, **Parameters** and **Body**. Headers and parameters are edited in key/value tables:
- Type in the empty last row and a new empty row appears automatically.
- Click the bin icon to remove a row.
- Rows with an empty **Key** are ignored.

## Headers

Use **Headers** for things like authentication tokens, content negotiation or custom headers.

![Adding Authorization and X-Request-Id headers](images/options-headers.png)

> If you send a body and don't set `Content-Type` yourself, API Tester sets it from the body type: `application/json`, `application/x-www-form-urlencoded` or `text/plain`.

## Query parameters

Query parameters are the `?key=value&…` part of a URL. The **Parameters › Query Parameters** table and the URL stay in sync both ways:
- type or paste a URL with a query string, and the table fills in
- edit the table, and the URL is rewritten

![Query parameters synchronised with the URL](images/options-query-parameters.png)

## Path parameters

For URLs with variable segments, write the segment as `:name`, for example `/api/users/:id`. API Tester lists each `:name` under **Parameters › Path Parameters**, where you enter its value:

![The :id path parameter set to 3](images/options-path-parameters.png)

When you click **Send**, `:id` is replaced by its value (here `/api/users/3`). The URL field keeps `:id`, so you can reuse the request with different values. Saved requests remember the values too.

## Body

Open **Body** and choose a type:

| Type | Use it for |
|---|---|
| **None** | Requests without a body (default) |
| **x-www-form-urlencoded** | HTML-style forms: fields entered in a key/value table, sent as `key=value&…` |
| **JSON** | JSON payloads, typed in an editor with syntax highlighting |
| **Text** | Anything else (CSV, XML, plain text…), sent exactly as typed |

The body is sent with every method except **GET** and **HEAD**, which can't have one.

### JSON

![Writing a JSON body](images/options-json-body.png)

The JSON editor highlights syntax and closes brackets for you. **Format** re-indents the JSON; the formatted version is what's sent and saved.

### Form fields

Enter each field in the **Form Data** table. Values are encoded for you (a space becomes `+`).

![Two form fields](images/options-form-body.png)

### Text

![A plain-text body](images/options-text-body.png)

If the API expects a specific type, such as `text/csv`, add a `Content-Type` header; otherwise `text/plain` is sent.

Switching the body type and back keeps what you'd typed, until you send or save. Saved requests remember their body type.

> Have the request as a `curl` command? [Import it](11-importing-curl.md) instead of typing it in.

Next: [Reading responses](04-reading-responses.md).
