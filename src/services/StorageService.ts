import { defaultAppData, type AppData } from "../types/storage"

export interface StorageResult<T> {
    success: boolean
    data?: T
    error?: Error
}

/**
 * Storage service for persisting application data
 * Works with both Electron (file system) and web (localStorage)
 * Implements a save queue to prevent race conditions
 */
class StorageService {
    private readonly STORAGE_KEY = 'api-tester-data'
    private saveQueue: Promise<StorageResult<void>> = Promise.resolve({ success: true })
    private pendingSaves = 0

    /**
     * Load application data from storage
     */
    async load(): Promise<StorageResult<AppData>> {
        // Check if running in Electron
        if (window.electron?.storage) {
            try {
                const response = await window.electron.storage.load()
                if (response.success && response.data) {
                    return {
                        success: true,
                        data: response.data as AppData
                    }
                }
                // File doesn't exist, return default
                return {
                    success: true,
                    data: defaultAppData
                }
            } catch (error) {
                console.error('Failed to load data from Electron storage:', error)
                return {
                    success: false,
                    error: error instanceof Error ? error : new Error('Unknown error'),
                    data: defaultAppData
                }
            }
        } else {
            // Fallback to localStorage for web version
            try {
                const data = localStorage.getItem(this.STORAGE_KEY)
                if (data) {
                    return {
                        success: true,
                        data: JSON.parse(data) as AppData
                    }
                }
                return {
                    success: true,
                    data: defaultAppData
                }
            } catch (error) {
                console.error('Failed to load data from localStorage:', error)
                return {
                    success: false,
                    error: error instanceof Error ? error : new Error('Unknown error'),
                    data: defaultAppData
                }
            }
        }
    }

    /**
     * Save application data to storage
     * Queues saves to prevent race conditions and data corruption
     */
    async save(data: AppData): Promise<StorageResult<void>> {
        // Queue the save operation to prevent concurrent writes
        this.saveQueue = this.saveQueue.then(async () => {
            this.pendingSaves++

            try {
                const result = await this.performSave(data)
                return result
            } finally {
                this.pendingSaves--
            }
        })

        return this.saveQueue
    }

    /**
     * Internal method to perform the actual save operation
     */
    private async performSave(data: AppData): Promise<StorageResult<void>> {
        // Check if running in Electron
        if (window.electron?.storage) {
            try {
                const response = await window.electron.storage.save(JSON.stringify(data, null, 2))
                return {
                    success: response.success,
                    error: response.success ? undefined : new Error(response.error || 'Save failed')
                }
            } catch (error) {
                console.error('Failed to save data to Electron storage:', error)
                return {
                    success: false,
                    error: error instanceof Error ? error : new Error('Unknown error')
                }
            }
        } else {
            // Fallback to localStorage for web version
            try {
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data))
                return {
                    success: true
                }
            } catch (error) {
                console.error('Failed to save data to localStorage:', error)
                return {
                    success: false,
                    error: error instanceof Error ? error : new Error('Unknown error')
                }
            }
        }
    }

    /**
     * Wait for all pending saves to complete
     * Useful for ensuring data is persisted before app closes
     */
    async waitForPendingSaves(): Promise<void> {
        if (this.pendingSaves > 0) {
            await this.saveQueue
        }
    }

    /**
     * Check if storage file/data exists
     */
    async exists(): Promise<boolean> {
        if (window.electron?.storage) {
            try {
                const response = await window.electron.storage.exists()
                return response.exists || false
            } catch (error) {
                console.error('Failed to check if storage exists:', error)
                return false
            }
        } else {
            return localStorage.getItem(this.STORAGE_KEY) !== null
        }
    }
}

export const storageService = new StorageService()
