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

export interface ElectronAPI {
    platform: string
    storage: {
        load: () => Promise<StorageResponse>
        save: (data: string) => Promise<StorageResponse>
        exists: () => Promise<StorageResponse>
    }
}

declare global {
    interface Window {
        electron?: ElectronAPI
    }
}
