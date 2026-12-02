# 7. Working with tabs

Each tab holds one request with its own method, URL, headers, parameters, body and last response. Switching tabs doesn't lose anything.

![Two requests open in tabs](images/tabs-multiple.png)

| To… | Do this |
|---|---|
| Open a blank request | Click **+** to the right of the tabs |
| Open a saved request | Click it in the Collections panel (see [Collections](05-collections.md#open-a-saved-request)) |
| Open a `curl` command | Click **Import**, or paste it into the URL field (see [Importing cURL commands](11-importing-curl.md)) |
| Switch requests | Click a tab |
| Close a request | Click the **×** on its tab. The last remaining tab can't be closed |

> Tabs aren't remembered when you quit API Tester. [Save](06-saving-requests.md) anything you want to keep.

## Rename a request

1. Click the request name above the Method box.
2. Type the new name.
3. Press **Enter** to confirm, or **Esc** to cancel.

![Renaming a request](images/tabs-rename.png)

The tab label updates immediately. The name is used when you [save](06-saving-requests.md) the request.

> Renaming an open saved request and saving it creates a **new** saved request with the new name. The original stays in the collection until you delete it.

Next: [Environments and variables](08-environments-and-variables.md).
