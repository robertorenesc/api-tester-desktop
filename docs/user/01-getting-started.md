# 1. Getting started

## Install

API Tester is distributed as an installer for your operating system:

| System | File | How to install |
|---|---|---|
| macOS | `API Tester-<version>.dmg` | Open the DMG and drag **API Tester** to **Applications** |
| Windows | `API Tester Setup <version>.exe` | Run the installer and follow the steps. A portable `.exe` that needs no installation is also available |
| Linux | `.AppImage`, `.deb` or `.rpm` | Make the AppImage executable and run it, or install the package with your package manager |

> Pre-release builds may be unsigned. On macOS, if you see *"cannot be opened because the developer cannot be verified"*, right-click the app, choose **Open**, then **Open** again.

## First launch

The first time you open API Tester, the workspace is empty:

![API Tester on first launch](images/getting-started-first-launch.png)

You don't need an account and there's nothing to configure. You can start sending requests straight away.

## A tour of the window

![The main window with a request and its response](images/getting-started-main-window.png)

| Area | What it's for |
|---|---|
| **Collections** (left) | Your saved requests, grouped into collections. Click a request to open it. **Add Collection** at the bottom creates a new one. The **‹** arrow collapses the panel |
| **Tabs** (top) | Each open request has its own tab. **+** opens a blank request |
| **Variables** (top right) | Opens the environments and variables editor |
| **Request name and Save** | Click the name to rename the request. **Save** stores it in a collection |
| **Method, URL and Send** | Choose the HTTP method, type the address, and send |
| **Headers / Parameters / Body** (left pane) | Customise the request |
| **Response** (right pane) | The status, body and headers that came back |

## Your first request in 30 seconds

1. Click the **URL** field and type an address, for example `https://api.github.com/zen`.
2. Click **Send**.
3. The response appears on the right.

Next: [Sending requests](02-sending-requests.md).
