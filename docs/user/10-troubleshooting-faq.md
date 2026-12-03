# 10. Troubleshooting and FAQ

## Troubleshooting

**Send is greyed out.**
The URL is empty, isn't a valid `http://` or `https://` address, or a request is already in progress. Check the message under the URL field.

**I get `0 NETWORK_ERROR`.**
The server couldn't be reached. Check the address and port, that the server is running, your internet connection, and any VPN or proxy. For `https://` addresses with self-signed certificates, the connection is refused; this isn't configurable yet.

**I get `408 TIMEOUT`.**
The server didn't answer within 30 seconds.

**My saved collections disappeared and a "saved data couldn't be loaded" message appeared.**
Your data file was damaged, usually by a manual edit. Your data isn't lost: it was moved to the file named in the message. See [If your data can't be loaded](09-your-data.md#if-your-data-cant-be-loaded).

**The Save button is greyed out.**
Saving requires a valid URL.

**"This isn't a valid cURL command".**
The message under it says what to change. See [When a command can't be imported](11-importing-curl.md#when-a-command-cant-be-imported).

**Clicking + on a collection does nothing.**
Expand the collection first (click its name), then click **+**.

## FAQ

**Does API Tester send my data anywhere?**
No. The only network traffic is the requests you send yourself.

**Can I import from Postman or export my collections?**
You can import single requests as `curl` commands (in Postman: **Code › cURL**). See [Importing cURL commands](11-importing-curl.md). Importing or exporting whole collections isn't available yet; your data is a plain JSON file you can copy (see [Your data](09-your-data.md)).

**Is there a request history?**
Not yet. Save requests you want to keep into a collection.

**Can I rename a collection?**
Not yet. Create a new collection, save the requests into it, then delete the old one.

**Is there a dark theme?**
Not yet.

## Current limitations

These are known gaps. Each is tracked and covered by an automated test, so the guide will be updated as soon as it's fixed.

| Limitation | Workaround |
|---|---|
| Environment variables (`{{name}}`) work in the URL and parameters, but not yet in headers or the body | Type those values directly into the header or body |
| For 4xx/5xx responses, the server's own error body and headers aren't shown | Use the status code; check server logs for details |
| **+** on a collapsed collection shows nothing | Expand the collection first |
| No request history, cookies view, or response time and size | — |

## Getting help

Report problems to the API Tester maintainers. Include:
- your operating system and the app version
- the steps to reproduce
- a screenshot, with tokens hidden
