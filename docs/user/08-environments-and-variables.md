# 8. Environments and variables

An **environment** is a named set of variables, for example *Local*, *Staging* and *Production*, each with its own `baseUrl` and `token`.

> ⚠️ **Current limitation:** you can create environments and variables, and they're saved, but they **aren't applied to requests yet**. Writing `{{baseUrl}}` in a URL, header or body doesn't substitute the value. For now, use environments as a reference list of values to copy from. Substitution is the top item on the roadmap. See [Current limitations](10-troubleshooting-faq.md#current-limitations).

## Open the editor

Click **Variables** at the top right of the window.

![The environments editor, empty](images/environments-empty.png)

## Create an environment

1. Click **Add Environment**.
2. Type a name and press **Enter** (or click **Add**).
3. In the **Variables** table on the right, enter each variable's **Key** and **Value**. A new empty row appears as you type.
4. Click **Save**.

![The "Local" environment with two variables](images/environments-variables.png)

**Cancel** or the **×** close the editor and discard all changes made since you opened it.

## Switch between and delete environments

Click an environment on the left to see and edit its variables. Click the **bin** next to an environment to delete it. The last remaining environment can't be deleted.

![Two environments, Staging selected](images/environments-multiple.png)

Remember to click **Save**. Nothing is stored until you do.

> 🔒 Variable values are stored as plain text in your data file. Avoid storing production secrets, or protect the file (see [Your data](09-your-data.md)).

Next: [Your data](09-your-data.md).
