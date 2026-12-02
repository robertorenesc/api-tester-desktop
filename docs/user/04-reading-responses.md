# 4. Reading responses

## Status

The status code and text appear next to the **Response** title, for example **200 OK** or **201 Created**.

## Body

The **Body** tab shows the response in a read-only viewer with line numbers. Content is formatted according to the response's `Content-Type`:

| Content type | Display |
|---|---|
| `application/json` | Indented, syntax-highlighted JSON |
| `text/html` | Indented HTML |
| `application/xml`, `text/xml` | Indented XML |
| anything else | Shown as received |

![An HTML response, formatted](images/responses-html.png)

![An XML response, formatted](images/responses-xml.png)

**Search:** click in the body and press **Ctrl+F** (Windows/Linux) or **⌘F** (macOS) to search the response. Use the **▾** arrows in the left margin to fold sections of long JSON.

## Headers

The **Headers** tab lists every response header:

![Response headers](images/responses-headers.png)

## When something goes wrong

### The URL is invalid

API Tester checks the address before sending. The field turns red and **Send** stays disabled:

![An invalid URL](images/errors-invalid-url.png)

| Message | Meaning |
|---|---|
| *Invalid URL format* | The text isn't a complete URL. Check for `http://` or `https://` at the start |
| *URL must use HTTP or HTTPS protocol* | Other schemes (`ftp://`, `file://`…) aren't supported |

### The server returned an error (4xx or 5xx)

The status shows the code followed by **CLIENT_ERROR** (4xx) or **SERVER_ERROR** (5xx):

![A 404 response](images/errors-client-error.png)

> ⚠️ The body shown is a summary produced by API Tester, not the server's own error message. Showing the server's real error body is on the roadmap. See [Current limitations](10-troubleshooting-faq.md#current-limitations).

### The server couldn't be reached

If the host is down, the address is wrong, or you're offline, the status shows **0 NETWORK_ERROR**:

![A network error](images/errors-network-error.png)

Check the address, your connection, VPN, and whether the server is running.

### Summary of error codes

| Status text | What happened |
|---|---|
| `CLIENT_ERROR` | The server answered with a 4xx status |
| `SERVER_ERROR` | The server answered with a 5xx status |
| `NETWORK_ERROR` | No answer: DNS failure, connection refused, TLS problem, offline |
| `TIMEOUT` (408) | No answer within 30 seconds |
| `PARSE_ERROR` | The server said it sent JSON but the body isn't valid JSON |

Next: [Organising with collections](05-collections.md).
