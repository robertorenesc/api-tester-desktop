import { app, BrowserWindow, ipcMain } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs/promises'
import os from 'node:os'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

let mainWindow: BrowserWindow | null = null

// Path to the config file in user's home directory
const CONFIG_FILE = path.join(os.homedir(), '.api-tester')

const createWindow = () => {
    // Create the browser window.
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.mjs'),
            nodeIntegration: false,
            contextIsolation: true,
        },
        titleBarStyle: 'hidden', // Hide title bar to create custom draggable area
        trafficLightPosition: { x: 15, y: 15 }, // Position traffic lights for macOS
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
ipcMain.handle('storage:load', async () => {
    try {
        const data = await fs.readFile(CONFIG_FILE, 'utf-8')
        return { success: true, data: JSON.parse(data) }
    } catch (error) {
        // File doesn't exist or can't be read
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            return { success: false, error: 'File not found' }
        }
        return { success: false, error: (error as Error).message }
    }
})

ipcMain.handle('storage:save', async (_event, data: string) => {
    try {
        await fs.writeFile(CONFIG_FILE, data, 'utf-8')
        return { success: true }
    } catch (error) {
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
