# 3. Headers, parameters and body

The left pane has three tabs: **Headers**, **Parameters** and **Body**. Headers and parameters are edited in key/value tables:
- Type in the empty last row and a new empty row appears automatically.
- Click the bin icon to remove a row.
- Rows with an empty **Key** are ignored.

## Headers

Use **Headers** for things like authentication tokens, content negotiation or custom headers.

![Adding Authorization and X-Request-Id headers](images/options-headers.png)

> If you send a body and don't set `Content-Type` yourself, API Tester sends `Content-Type: application/json`.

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
| **JSON** | JSON payloads, typed in an editor with syntax highlighting |
| **x-www-form-urlencoded** | ⚠️ Not working yet: the form fields are **not sent**. See [Current limitations](10-troubleshooting-faq.md#current-limitations) |

![Writing a JSON body](images/options-json-body.png)

The JSON editor highlights syntax and closes brackets for you. **Format** re-indents the JSON in the editor.

> ⚠️ **Format** currently only changes what you see. The request is sent, and saved, with the text as you typed it. See [Current limitations](10-troubleshooting-faq.md#current-limitations).

Next: [Reading responses](04-reading-responses.md).
