# 5. Organising with collections

A **collection** is a named group of saved requests, for example one per API or per project. Collections are listed in the panel on the left.

![Two collections, expanded](images/collections-tree.png)

Request methods are colour-coded: **GET** green, **POST** yellow, **PUT** blue, **DELETE** red, and others orange.

## Create a collection

1. Click **Add Collection** at the bottom of the panel.
2. Type a name and press **Enter** (or click **Add**). Press **Esc** to cancel.

![Naming a new collection](images/collections-add.png)

Collection names:
- must be unique (ignoring upper and lower case)
- can contain letters, numbers, spaces, hyphens (`-`) and underscores (`_`)
- can be at most 50 characters

If a name isn't allowed, the message under the field explains why and **Add** stays disabled:

![A name with a forbidden character](images/collections-validation.png)

## Add a request to a collection

1. Click the collection name to **expand** it.
2. Click the **+** next to the collection.
3. Type the request name and press **Enter**.

![Adding a request named "List invoices"](images/collections-add-request.png)

The new request is a blank **GET**. Click it to open it, fill in the details, and **Save** (see [Saving requests](06-saving-requests.md)).

> ⚠️ Expand the collection **first**. If you click **+** on a collapsed collection, the name field is hidden until you expand it.

You can also create requests by saving any open request into a collection. This is usually quicker. See [Saving requests](06-saving-requests.md).

## Open a saved request

Click a request in the panel. It opens in a new tab with its method, URL, headers, parameters and body restored:

![A saved POST request opened from the collection](images/collections-open-request.png)

If the request is already open, API Tester switches to its tab instead of opening a second copy.

## Delete a request or a collection

Click the **bin** icon next to the item. API Tester asks for confirmation. Deleting a collection also deletes every request in it:

![Confirming the deletion of a collection](images/collections-delete-confirmation.png)

Deletion can't be undone (but see [Your data › Backup](09-your-data.md#back-up-and-restore)).

## Collapse the panel

Click **‹** at the top of the panel to give the request editor more room. Click **›** to bring the panel back.

![The collections panel collapsed](images/collections-panel-collapsed.png)

Next: [Saving requests](06-saving-requests.md).
