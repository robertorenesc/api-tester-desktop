interface StorageResponse<T = unknown> {
    success: boolean
    data?: T
    error?: string
    exists?: boolean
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
