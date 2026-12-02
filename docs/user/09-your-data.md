# 9. Your data

## Where it's stored

All your collections, saved requests and environments are kept in **one file** in your home folder:

| System | Location |
|---|---|
| macOS | `/Users/<you>/.api-tester` |
| Windows | `C:\Users\<you>\.api-tester` |
| Linux | `/home/<you>/.api-tester` |

It's a hidden file (the name starts with a dot). On macOS, press **⌘⇧.** in Finder to show hidden files.

Changes are saved automatically about one second after you make them. Nothing is sent anywhere else: API Tester has no cloud service and no account.

## What it looks like

The file is readable JSON:

```json
{
  "collections": [
    {
      "name": "Users API",
      "requests": [
        {
          "title": "List users",
          "method": "GET",
          "url": "https://api.example.com/users",
          "headers": { "Accept": "application/json" },
          "parameters": {},
          "body": ""
        }
      ]
    }
  ],
  "environments": [
    { "name": "Local", "variables": { "baseUrl": "http://localhost:8080" } }
  ]
}
```

## Back up and restore

- **Back up:** with API Tester **closed**, copy `.api-tester` somewhere safe.
- **Restore or move to another computer:** with API Tester **closed**, copy the file back to your home folder, then start the app.

> ⚠️ **Don't edit the file while API Tester is running.** Changes the app saves afterwards will replace your edits.

## If your data can't be loaded

If the file is damaged (for example after a manual edit with a typo), API Tester doesn't delete or overwrite it. It moves the file aside to `.api-tester.corrupt-<date and time>` in the same folder, starts with an empty workspace, and shows a message with the exact location:

![The message shown when the data file can't be loaded](images/data-corrupt-file-alert.png)

On your computer the path starts with `~/` (your home folder); the screenshot was taken with a test data file.

To get your data back:
1. Quit API Tester.
2. Open the `.api-tester.corrupt-…` file in a text editor and fix the mistake (an online JSON validator will point to it).
3. Rename the fixed file to `.api-tester`, replacing the new one, and start the app.

If the message says **changes won't be saved**, API Tester couldn't read the file at all (usually a permissions problem). It left the file untouched and won't save anything until you fix it and restart.

## Privacy and security

- Headers and variables, including tokens and passwords, are stored **unencrypted** in this file.
- Anyone with access to your user account can read it. Don't share it without removing secrets first.

Next: [Troubleshooting and FAQ](10-troubleshooting-faq.md).
