# 11. Importing cURL commands

Already have a request as a `curl` command, for example in API documentation, a terminal, or your browser's developer tools? Import it, and API Tester opens it in a **new tab** with the same method, URL, query parameters, headers and body. Your other tabs are left unchanged.

## Import a command

1. Click **Import**, to the left of **Variables**.
2. Paste the command. It can span several lines with `\` at the end of each line.
3. Click **Import**.

![The Import cURL dialog with a POST command](images/curl-import-dialog.png)

The new tab is named after the method and path, for example *POST /api/echo*. Check it, then click **Send**, or **Save** it to a collection.

![The imported request, ready to send](images/curl-imported-request.png)

**Shortcut:** paste a `curl` command straight into the **URL** field. API Tester recognises it and imports it into a new tab instead of pasting the text.

### From your browser

In Chrome, Edge or Firefox developer tools, open the **Network** tab, right-click a request and choose **Copy › Copy as cURL (bash)**, then paste. On Windows, choose the **bash** variant, not *cmd* or *PowerShell*.

## What gets imported

| In the command | In API Tester |
|---|---|
| The URL, with or without `--url` | URL. Its query string fills **Parameters**. Without `http://` or `https://`, `http://` is assumed, as curl does |
| `-X` / `--request` | Method |
| `-H` / `--header 'Name: value'` | **Headers** |
| `-d`, `--data`, `--data-raw`, `--data-binary`, `--data-urlencode`, `--json` | **Body**, see below. With data and no `-X`, the method is **POST** |
| `-G` / `--get` | The data is added to the URL as query parameters, and the method is **GET** |
| `-I` / `--head` | Method **HEAD** |
| `-u user:password` | An `Authorization: Basic …` header |
| `-A`, `-e`, `-b 'name=value'` | `User-Agent`, `Referer` and `Cookie` headers |
| `-s`, `-L`, `-k`, `-v`, `-i`, `--compressed`, `-o`, `--max-time` and similar | Ignored: they only change how curl displays or saves the result |

The body type is chosen to match what curl would send:
- `--json`, or a JSON `Content-Type` with valid JSON: **JSON**.
- `key=value&…` without a `Content-Type`: **x-www-form-urlencoded**. curl sends form data by default, so the `Content-Type: application/x-www-form-urlencoded` header is added as well.
- Anything else: **Text**, sent exactly as written.

## When a command can't be imported

API Tester only imports a command it can reproduce exactly. If something in it isn't supported, **nothing is imported**. Instead, an error explains why, and keeps your text so you can fix it and click **Import** again:

![The error shown for an unsupported -F option](images/curl-import-error.png)

| Error | What to do |
|---|---|
| *The command must start with "curl"* | Paste a single curl command |
| *Unterminated single/double quote* | A quote isn't closed. Check that the whole command was copied |
| *Found an unquoted "&"* | Put the URL in quotes: `curl 'https://…?a=1&b=2'` |
| *Found "\|"* (or `;`, `>`, `<`): *pipes, redirects and multiple commands aren't supported* | Remove everything after the curl command, such as `\| jq .` or `> out.json` |
| *Shell variables and command substitution … aren't supported* | Replace `$TOKEN`, `$(…)` or `` `…` `` with their actual values |
| *Option -F isn't supported (multipart form uploads)*, or *-T* | File and multipart uploads aren't available yet |
| *… @file isn't supported: API Tester can't read local files* | Paste the file's content instead, for example `-d '{"a":1}'` |
| *Unknown or unsupported option* | Remove that option if it isn't needed |
| *Method "X" isn't supported* | Use one of GET, POST, PUT, PATCH, DELETE, HEAD or OPTIONS |
| *A GET request with a body can't be sent* | Add `-G` to send the data as query parameters, or use `-X POST` |
| *Found N URLs* | Import one request at a time |

Next: back to the [User Guide contents](README.md).
