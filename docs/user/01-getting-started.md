# 1. Getting started

## Install

Download the file for your system from the latest release on the [Releases page](https://github.com/robertorenesc/api-tester-desktop/releases/latest):

| System | File | How to install |
|---|---|---|
| Windows | `API-Tester-Setup-<version>.exe` | Run the installer and follow the steps. Works on Intel/AMD and ARM PCs |
| Windows, no install | `API-Tester-Portable-<version>.exe` | Run it directly, for example from a USB drive |
| Windows, no install (zip) | `API-Tester-Portable-<version>.zip` | Extract it to a folder and run **API Tester.exe**. Starts faster than the single `.exe`, and works where `.exe` downloads are blocked |
| macOS, Apple Silicon (M1 and later) | `API-Tester-<version>-mac-arm64.dmg` | Open the DMG and drag **API Tester** to **Applications** |
| macOS, Intel | `API-Tester-<version>-mac-x64.dmg` | Same as above |

<!-- Linux installers are disabled for now (see .github/workflows/release.yml). Restore this row to the table when they're back:
| Linux | `.AppImage`, `.deb` or `.rpm` | Make the AppImage executable (`chmod +x`) and run it, or install the package with your package manager |
-->

On Linux, run the app from source for now (see the [README](../../README.md#development)).

Not sure which Mac you have? Apple menu › **About This Mac**: *Chip: Apple M…* means Apple Silicon.

> **The installers aren't code-signed yet**, so the first time you open API Tester your system warns you:
> - **Windows:** on *"Windows protected your PC"*, click **More info**, then **Run anyway**.
> - **macOS:** if it says API Tester can't be opened, go to **System Settings › Privacy & Security**, scroll down and click **Open Anyway**.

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
