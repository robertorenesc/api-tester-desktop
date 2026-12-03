import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from 'react'
import { storageService } from '../services/StorageService'
import { defaultAppData, type AppData, type Collection, type Environment } from '../types/storage'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

/** A data file that existed but couldn't be loaded at startup */
export interface LoadIssue {
    message: string
    /** Where the unreadable file was moved to; the workspace started empty */
    backupPath?: string
    /** The file was left in place and saving is disabled for this session */
    writesBlocked: boolean
}

interface AppDataContextType {
    appData: AppData
    isLoading: boolean
    saveStatus: SaveStatus
    saveError: Error | null
    loadIssue: LoadIssue | null
    dismissLoadIssue: () => void
    collections: Collection[]
    environments: Environment[]
    /** The environment whose variables are applied to requests, if one is selected */
    activeEnvironment: Environment | undefined
    setActiveEnvironment: (name: string | undefined) => void
    addCollection: (collection: Collection) => void
    updateCollection: (index: number, collection: Collection) => void
    deleteCollection: (index: number) => void
    addEnvironment: (environment: Environment) => void
    updateEnvironment: (index: number, environment: Environment) => void
    deleteEnvironment: (index: number) => void
    saveData: () => Promise<boolean>
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined)

// eslint-disable-next-line react-refresh/only-export-components -- hook is colocated with its provider
export const useAppData = () => {
    const context = useContext(AppDataContext)
    if (!context) {
        throw new Error('useAppData must be used within AppDataProvider')
    }
    return context
}

interface AppDataProviderProps {
    children: ReactNode
}

export const AppDataProvider = ({ children }: AppDataProviderProps) => {
    const [appData, setAppData] = useState<AppData>(defaultAppData)
    const [isLoading, setIsLoading] = useState(true)
    const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
    const [saveError, setSaveError] = useState<Error | null>(null)
    const [loadIssue, setLoadIssue] = useState<LoadIssue | null>(null)
    const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const hasLoadedRef = useRef(false)
    const appDataRef = useRef<AppData>(defaultAppData)

    // Load data on mount. A missing file is created by the first auto-save.
    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true)
            const result = await storageService.load()

            if (result.success && result.data) {
                setAppData(result.data)
            } else {
                // The file existed but couldn't be loaded. It was moved aside (or saving was
                // disabled) by the main process, so starting empty can't destroy it.
                console.error('Failed to load data:', result.error?.message)
                setAppData(defaultAppData)
                setLoadIssue({
                    message: result.error?.message ?? 'Failed to load data',
                    backupPath: result.backupPath,
                    writesBlocked: result.writesBlocked ?? false,
                })
            }

            hasLoadedRef.current = true
            setIsLoading(false)
        }
        loadData()
    }, [])

    // Keep ref in sync with state
    useEffect(() => {
        appDataRef.current = appData
    }, [appData])

    // Auto-save whenever appData changes (debounced)
    useEffect(() => {
        // Skip auto-save during initial load and when loading
        if (!isLoading && hasLoadedRef.current) {
            setSaveStatus('saving')

            if (saveTimeoutRef.current) {
                clearTimeout(saveTimeoutRef.current)
            }

            saveTimeoutRef.current = setTimeout(async () => {
                try {
                    const result = await storageService.save(appData)
                    if (result.success) {
                        setSaveStatus('saved')
                        setSaveError(null)
                    } else {
                        setSaveStatus('error')
                        setSaveError(result.error || new Error('Save failed'))
                    }
                } catch (error) {
                    console.error('Failed to auto-save:', error)
                    setSaveStatus('error')
                    setSaveError(error instanceof Error ? error : new Error('Unknown error'))
                }
            }, 1000)

            return () => {
                if (saveTimeoutRef.current) {
                    clearTimeout(saveTimeoutRef.current)
                }
            }
        }
    }, [appData, isLoading])

    // Save on unmount to prevent data loss
    useEffect(() => {
        return () => {
            if (saveTimeoutRef.current) {
                clearTimeout(saveTimeoutRef.current)
            }
            // Use ref to get latest appData without depending on it
            // Only save if we've actually loaded data (don't save initial empty state)
            if (hasLoadedRef.current) {
                // Queue the save and wait for it to complete
                // Note: This is synchronous cleanup, so we can't await
                // But the save will be queued in the StorageService
                void storageService.save(appDataRef.current)
            }
        }
    }, []) // Empty deps - only cleanup on unmount

    const addCollection = (collection: Collection) => {
        setAppData(prev => ({
            ...prev,
            collections: [...prev.collections, collection]
        }))
    }

    const updateCollection = (index: number, collection: Collection) => {
        setAppData(prev => ({
            ...prev,
            collections: prev.collections.map((c, i) => i === index ? collection : c)
        }))
    }

    const deleteCollection = (index: number) => {
        setAppData(prev => ({
            ...prev,
            collections: prev.collections.filter((_, i) => i !== index)
        }))
    }

    const addEnvironment = (environment: Environment) => {
        setAppData(prev => ({
            ...prev,
            environments: [...prev.environments, environment]
        }))
    }

    const updateEnvironment = (index: number, environment: Environment) => {
        setAppData(prev => ({
            ...prev,
            environments: prev.environments.map((e, i) => i === index ? environment : e)
        }))
    }

    const deleteEnvironment = (index: number) => {
        setAppData(prev => ({
            ...prev,
            environments: prev.environments.filter((_, i) => i !== index)
        }))
    }

    const setActiveEnvironment = (name: string | undefined) => {
        setAppData(prev => ({ ...prev, activeEnvironment: name }))
    }

    const saveData = async (): Promise<boolean> => {
        const result = await storageService.save(appData)
        if (!result.success && result.error) {
            setSaveStatus('error')
            setSaveError(result.error)
        }
        return result.success
    }

    const value: AppDataContextType = {
        appData,
        isLoading,
        saveStatus,
        saveError,
        loadIssue,
        dismissLoadIssue: () => setLoadIssue(null),
        collections: appData.collections,
        environments: appData.environments,
        // Looked up by name; an environment that was deleted means none is selected
        activeEnvironment: appData.environments.find(e => e.name === appData.activeEnvironment),
        setActiveEnvironment,
        addCollection,
        updateCollection,
        deleteCollection,
        addEnvironment,
        updateEnvironment,
        deleteEnvironment,
        saveData,
    }

    return (
        <AppDataContext.Provider value={value}>
            {children}
        </AppDataContext.Provider>
    )
}
