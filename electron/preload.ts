import { contextBridge, ipcRenderer } from 'electron'

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electron', {
    // Example: Send message to main process
    send: (channel: string, data: unknown) => {
        // Whitelist channels
        const validChannels = ['toMain']
        if (validChannels.includes(channel)) {
            ipcRenderer.send(channel, data)
        }
    },
    // Example: Receive message from main process
    receive: (channel: string, func: (...args: unknown[]) => void) => {
        const validChannels = ['fromMain']
        if (validChannels.includes(channel)) {
            // Deliberately strip event as it includes `sender`
            ipcRenderer.on(channel, (_event, ...args) => func(...args))
        }
    },
    // Add platform info
    platform: process.platform,
})

// You can add more APIs here as needed for your application
