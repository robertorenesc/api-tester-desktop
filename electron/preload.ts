import { contextBridge, ipcRenderer } from 'electron'

interface StorageResponse<T = unknown> {
    success: boolean
    data?: T
    error?: string
    exists?: boolean
    /** storage:load only: where an unreadable data file was moved to */
    backupPath?: string
    /** storage:load only: saving is disabled for this session */
    writesBlocked?: boolean
}

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electron', {
    // Platform info
    platform: process.platform,

    // Storage API
    storage: {
        load: (): Promise<StorageResponse> => ipcRenderer.invoke('storage:load'),
        save: (data: string): Promise<StorageResponse> => ipcRenderer.invoke('storage:save', data),
        exists: (): Promise<StorageResponse> => ipcRenderer.invoke('storage:exists'),
    },
})
