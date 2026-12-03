# 8. Environments and variables

An **environment** is a named set of variables, for example *Local*, *Staging* and *Production*, each with its own `baseUrl` and `token`.

Write `{{baseUrl}}` in a request, choose an environment, and the request is sent with that environment's value. Switch environment and the same request goes to another server.

> ⚠️ **Current limitation:** variables work in the **URL** and in **query and path parameter values**. In headers and the body, `{{name}}` is still sent as written. See [Current limitations](10-troubleshooting-faq.md#current-limitations).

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

Click an environment on the left to see and edit its variables. Click the **bin** next to an environment to delete it. The last remaining environment can't be deleted. Each environment needs a different name.

![Two environments, Staging selected](images/environments-multiple.png)

Remember to click **Save**. Nothing is stored until you do.

## Use variables in a request

1. Choose the environment in the drop-down to the right of **Variables**. It starts as *No environment*. Your choice is remembered when you restart the app.
2. Write variables as `{{name}}` in the URL, for example `{{baseUrl}}/api/users?token={{token}}`. You can also type them as values in the **Query Parameters** and **Path Parameters** tables.
3. Under the URL, **Sends to …** shows the address the request will actually use.
4. Click **Send**.

![Environment "Local" selected, with the resolved URL under the URL field](images/environments-selected.png)

The request keeps the `{{variables}}`, not their values, so a saved request works with every environment.

If a variable isn't defined, the URL turns red and **Send** is disabled:

- **Select an environment to use {{baseUrl}}**: no environment is chosen. Pick one from the drop-down.
- **Not defined in "Local": {{userId}}**: the chosen environment has no such variable. Add it in **Variables**, or check the spelling (names are case-sensitive).

![A variable the "Local" environment doesn't define](images/environments-unknown-variable.png)

You can still **Save** such a request, to use it later with an environment that defines the variable.

> 🔒 Variable values are stored as plain text in your data file. Avoid storing production secrets, or protect the file (see [Your data](09-your-data.md)).

Next: [Your data](09-your-data.md).
