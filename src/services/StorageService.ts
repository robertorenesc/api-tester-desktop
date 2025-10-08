import { defaultAppData, type AppData } from "../types/storage"

/**
 * Storage service for persisting application data
 * Works with both Electron (file system) and web (localStorage)
 */
class StorageService {
    private readonly STORAGE_KEY = 'api-tester-data'

    /**
     * Load application data from storage
     */
    async load(): Promise<AppData> {
        // Check if running in Electron
        if (window.electron?.storage) {
            try {
                const response = await window.electron.storage.load()
                if (response.success && response.data) {
                    return response.data as AppData
                }
                // File doesn't exist, return default
                return defaultAppData
            } catch (error) {
                console.error('Failed to load data from Electron storage:', error)
                return defaultAppData
            }
        } else {
            // Fallback to localStorage for web version
            try {
                const data = localStorage.getItem(this.STORAGE_KEY)
                if (data) {
                    return JSON.parse(data) as AppData
                }
                return defaultAppData
            } catch (error) {
                console.error('Failed to load data from localStorage:', error)
                return defaultAppData
            }
        }
    }

    /**
     * Save application data to storage
     */
    async save(data: AppData): Promise<boolean> {
        // Check if running in Electron
        if (window.electron?.storage) {
            try {
                console.log('Saving to Electron storage:', data)
                const response = await window.electron.storage.save(JSON.stringify(data, null, 2))
                console.log('Save response:', response)
                return response.success
            } catch (error) {
                console.error('Failed to save data to Electron storage:', error)
                return false
            }
        } else {
            // Fallback to localStorage for web version
            console.log('Saving to localStorage (not in Electron mode):', data)
            try {
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data))
                return true
            } catch (error) {
                console.error('Failed to save data to localStorage:', error)
                return false
            }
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
