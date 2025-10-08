import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { storageService } from '../services/StorageService'
import { defaultAppData, type AppData, type Collection, type Environment } from '../types/storage'

interface AppDataContextType {
    appData: AppData
    isLoading: boolean
    collections: Collection[]
    environments: Environment[]
    addCollection: (collection: Collection) => void
    updateCollection: (index: number, collection: Collection) => void
    deleteCollection: (index: number) => void
    addEnvironment: (environment: Environment) => void
    updateEnvironment: (index: number, environment: Environment) => void
    deleteEnvironment: (index: number) => void
    saveData: () => Promise<boolean>
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined)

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

    // Load data on mount and create empty file if doesn't exist
    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true)
            const data = await storageService.load()
            setAppData(data)

            // If file doesn't exist, create it with default empty structure
            const exists = await storageService.exists()
            if (!exists) {
                await storageService.save(defaultAppData)
            }

            setIsLoading(false)
        }
        loadData()
    }, [])

    // Auto-save whenever appData changes (debounced)
    useEffect(() => {
        if (!isLoading) {
            const timer = setTimeout(() => {
                storageService.save(appData)
            }, 1000) // Save 1 second after last change

            return () => clearTimeout(timer)
        }
    }, [appData, isLoading])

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

    const saveData = async (): Promise<boolean> => {
        return await storageService.save(appData)
    }

    const value: AppDataContextType = {
        appData,
        isLoading,
        collections: appData.collections,
        environments: appData.environments,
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
