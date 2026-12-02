import { app, BrowserWindow, ipcMain } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs/promises'
import os from 'node:os'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

let mainWindow: BrowserWindow | null = null

// Path to the data file. Defaults to ~/.api-tester; API_TESTER_DATA_FILE overrides it
// (used by the E2E suite so tests never read or write the user's real data).
const CONFIG_FILE = process.env.API_TESTER_DATA_FILE || path.join(os.homedir(), '.api-tester')

// API_TESTER_BACKGROUND=1 runs the app without ever showing or focusing a window (no Dock
// icon on macOS). The E2E suite sets it so tests don't steal focus from the developer.
// Chromium still renders the hidden window, so Playwright can click and take screenshots.
const RUN_IN_BACKGROUND = process.env.API_TESTER_BACKGROUND === '1'

const createWindow = () => {
    // Create the browser window.
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 800,
        minHeight: 600,
        show: !RUN_IN_BACKGROUND,
        webPreferences: {
            preload: path.join(__dirname, 'preload.mjs'),
            nodeIntegration: false,
            contextIsolation: true,
            // A hidden window is otherwise throttled (timers, rendering) by Chromium
            backgroundThrottling: !RUN_IN_BACKGROUND,
        },
        titleBarStyle: 'hidden', // Hide title bar to create custom draggable area
        // Windows/Linux: a hidden title bar also hides minimize/maximize/close unless an
        // overlay is requested. Match the header (theme primary, HEADER_HEIGHT in src/theme.ts).
        ...(process.platform !== 'darwin' && {
            titleBarOverlay: { color: '#636B2F', symbolColor: '#FFFFFF', height: 44 },
        }),
        trafficLightPosition: { x: 14, y: 15 }, // vertically centred in the 44 px header (src/theme.ts HEADER_HEIGHT)
    })

    // Load the app
    if (process.env.VITE_DEV_SERVER_URL) {
        mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
        // Open DevTools in development
        mainWindow.webContents.openDevTools()
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
    }

    mainWindow.on('closed', () => {
        mainWindow = null
    })
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
app.whenReady().then(() => {
    if (RUN_IN_BACKGROUND && process.platform === 'darwin') {
        // 'accessory' apps have no Dock icon and never become the active app
        app.setActivationPolicy('accessory')
    }
    createWindow()

    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow()
        }
    })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit()
    }
})

// File System IPC Handlers
//
// Data-safety rules (see docs/technical/data-model-and-persistence.md):
// - A file that exists but can't be parsed is never overwritten. It's moved aside to
//   `<file>.corrupt-<timestamp>` before the app starts with an empty workspace.
// - If the file can't be read or moved aside, saving is disabled for the session.
// - Writes go to a temp file that is then renamed over the data file, so a crash
//   mid-write can't leave a truncated file.

let writesBlockedReason: string | null = null

const isAppData = (value: unknown): boolean => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
    const data = value as Record<string, unknown>
    return Array.isArray(data.collections) && Array.isArray(data.environments)
}

/** Paths shown to the user: abbreviate the home folder to ~ */
const displayPath = (p: string) => {
    const home = os.homedir()
    return p.startsWith(home + path.sep) ? `~${p.slice(home.length)}` : p
}

const quarantineDataFile = async (): Promise<string> => {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    const backupPath = `${CONFIG_FILE}.corrupt-${stamp}`
    await fs.rename(CONFIG_FILE, backupPath)
    return backupPath
}

ipcMain.handle('storage:load', async () => {
    let raw: string
    try {
        raw = await fs.readFile(CONFIG_FILE, 'utf-8')
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            return { success: false, error: 'File not found' }
        }
        // The file exists but can't be read: don't risk replacing it.
        writesBlockedReason = `${displayPath(CONFIG_FILE)} could not be read (${(error as Error).message})`
        return { success: false, error: writesBlockedReason, writesBlocked: true }
    }

    let parsed: unknown
    let problem: string | null = null
    try {
        parsed = JSON.parse(raw)
        if (!isAppData(parsed)) problem = 'it is not a valid API Tester data file'
    } catch (error) {
        problem = `it contains invalid JSON (${(error as Error).message})`
    }

    if (!problem) return { success: true, data: parsed }

    try {
        const backupPath = await quarantineDataFile()
        return { success: false, error: `The data file was not loaded because ${problem}`, backupPath: displayPath(backupPath) }
    } catch (error) {
        writesBlockedReason = `${displayPath(CONFIG_FILE)} could not be loaded because ${problem}, and it could not be moved aside (${(error as Error).message})`
        return { success: false, error: writesBlockedReason, writesBlocked: true }
    }
})

ipcMain.handle('storage:save', async (_event, data: string) => {
    if (writesBlockedReason) {
        return { success: false, error: `Saving is disabled: ${writesBlockedReason}` }
    }
    const tmpFile = `${CONFIG_FILE}.tmp`
    try {
        await fs.writeFile(tmpFile, data, 'utf-8')
        await fs.rename(tmpFile, CONFIG_FILE)
        return { success: true }
    } catch (error) {
        await fs.rm(tmpFile, { force: true }).catch(() => undefined)
        return { success: false, error: (error as Error).message }
    }
})

ipcMain.handle('storage:exists', async () => {
    try {
        await fs.access(CONFIG_FILE)
        return { success: true, exists: true }
    } catch {
        return { success: true, exists: false }
    }
})
