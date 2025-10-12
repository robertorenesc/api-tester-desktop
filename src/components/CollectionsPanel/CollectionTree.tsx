import { useState, memo, useCallback } from 'react'
import { List } from '@mui/material'
import CollectionFolder from './CollectionFolder'

export interface Request {
    id: string
    name: string
    method: string
}

export interface Collection {
    id: string
    name: string
    requests: Request[]
}

interface CollectionTreeProps {
    collections: Collection[]
    onCollectionsChange: (collections: Collection[]) => void
    onRequestSelect: (collectionId: string, requestId: string) => void
    onDeleteCollection: (collectionId: string) => void
    onDeleteRequest: (collectionId: string, requestId: string) => void
    onAddRequest: (collectionId: string, requestName: string) => void
}

const CollectionTree = memo(({ collections, onRequestSelect, onDeleteCollection, onDeleteRequest, onAddRequest }: CollectionTreeProps) => {
    const [expandedCollections, setExpandedCollections] = useState<Set<string>>(new Set())

    const toggleCollection = useCallback((id: string) => {
        setExpandedCollections(prev => {
            const newExpanded = new Set(prev)
            if (newExpanded.has(id)) {
                newExpanded.delete(id)
            } else {
                newExpanded.add(id)
            }
            return newExpanded
        })
    }, [])

    return (
        <List sx={{ p: 0 }}>
            {collections.map(collection => (
                <CollectionFolder
                    key={collection.id}
                    collection={collection}
                    isExpanded={expandedCollections.has(collection.id)}
                    onToggle={toggleCollection}
                    onDelete={onDeleteCollection}
                    onAddRequest={onAddRequest}
                    onDeleteRequest={onDeleteRequest}
                    onRequestSelect={onRequestSelect}
                />
            ))}
        </List>
    )
})

export default CollectionTree
