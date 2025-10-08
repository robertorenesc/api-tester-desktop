import { contextBridge, ipcRenderer } from 'electron'

interface StorageResponse<T = unknown> {
    success: boolean
    data?: T
    error?: string
    exists?: boolean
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
