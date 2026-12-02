# 6. Saving requests

Requests in tabs are **not** kept when you close API Tester. To keep a request, save it into a collection.

**Save** (top right of the request) becomes available once the request has a valid URL.

## Save into a new collection

If you have no collections yet, the dialog offers to create one:

![Save dialog with no collections](images/saving-dialog-empty.png)

1. Click **Create Collection**.
2. Type a name for the new collection.
3. Click **Save**.

![Creating a collection while saving](images/saving-dialog-new-collection.png)

The request is saved under its tab name (for example *Request 1*). [Rename it](07-working-with-tabs.md#rename-a-request) before saving to give it a meaningful name.

## Save into an existing collection

1. Click **Save**.
2. Select a collection from the list. The number of requests it already contains is shown under its name.
3. Click **Save**.

![Choosing a collection](images/saving-dialog-select.png)

To create another collection from this dialog, click the **+** next to *Select Collection*.

## Saving over an existing request

If the collection already contains a request with the same name, API Tester asks before replacing it:

![Override confirmation](images/saving-override.png)

- **Override** replaces the saved request with the current one.
- **Cancel** goes back so you can pick another collection, or close the dialog and rename the request first.

This is also how you **update** a saved request: open it, change it, **Save** into the same collection, and **Override**.

## What is saved

| Saved | Not saved |
|---|---|
| Name, method, URL | The last response |
| Headers | Open tabs |
| Query and path parameters | Unsaved edits in other tabs |
| Body | |

Saving happens automatically in the background about a second after each change. There's no separate "save all".

Next: [Working with tabs](07-working-with-tabs.md).
