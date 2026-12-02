# 2. Sending requests

## Enter the URL

Type or paste the full address, including `http://` or `https://`, into the **URL** field. **Send** becomes available as soon as the address is valid.

![A URL entered, ready to send](images/sending-url-entered.png)

> Pasting a whole `curl` command into the URL field imports it into a new tab. See [Importing cURL commands](11-importing-curl.md).

If the address isn't valid, the field turns red and explains why. See [Reading responses › Errors](04-reading-responses.md#when-something-goes-wrong).

## Choose the method

Click the **Method** box and pick one of **GET, POST, PUT, PATCH, DELETE, HEAD** or **OPTIONS**. New requests start as **GET**.

![The method selector open](images/sending-method-selector.png)

## Send

Click **Send**. While the request is in flight, the button shows **Sending…** and the response pane shows a spinner:

![A request in progress](images/sending-loading.png)

Requests time out after **30 seconds**.

When the response arrives, the status appears next to **Response** and the body is shown, formatted:

![A GET request and its JSON response](images/sending-get-response.png)

## Example: create a resource with POST

1. Set the method to **POST**.
2. Enter the URL, for example `http://localhost:4010/api/users`.
3. Open the **Body** tab, choose **JSON**, and type the body (see [Body](03-headers-parameters-body.md#body)).
4. Click **Send**.

![A POST request returning 201 Created](images/sending-post-response.png)

A request body is only sent for **POST**, **PUT** and **PATCH**.

## Tips

- Pasting a URL that contains a query string (`?page=2&limit=10`) fills in the **Parameters** tab automatically. See [Query parameters](03-headers-parameters-body.md#query-parameters).
- To reuse a request later, save it. See [Saving requests](06-saving-requests.md).

Next: [Headers, parameters and body](03-headers-parameters-body.md).
