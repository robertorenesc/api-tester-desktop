import { useState } from 'react'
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
}

const CollectionTree = ({ collections, onCollectionsChange, onRequestSelect }: CollectionTreeProps) => {
    const [expandedCollections, setExpandedCollections] = useState<Set<string>>(new Set())

    const toggleCollection = (id: string) => {
        const newExpanded = new Set(expandedCollections)
        if (newExpanded.has(id)) {
            newExpanded.delete(id)
        } else {
            newExpanded.add(id)
        }
        setExpandedCollections(newExpanded)
    }

    const handleAddRequest = (collectionId: string, requestName: string) => {
        const newRequest: Request = {
            id: crypto.randomUUID(),
            name: requestName,
            method: 'GET',
        }
        const updatedCollections = collections.map(col =>
            col.id === collectionId
                ? { ...col, requests: [...col.requests, newRequest] }
                : col
        )
        onCollectionsChange(updatedCollections)
    }

    const handleDeleteRequest = (collectionId: string, requestId: string) => {
        const updatedCollections = collections.map(col =>
            col.id === collectionId
                ? { ...col, requests: col.requests.filter(req => req.id !== requestId) }
                : col
        )
        onCollectionsChange(updatedCollections)
    }

    const handleDeleteCollection = (collectionId: string) => {
        onCollectionsChange(collections.filter(col => col.id !== collectionId))
    }

    return (
        <List sx={{ p: 0 }}>
            {collections.map(collection => (
                <CollectionFolder
                    key={collection.id}
                    collection={collection}
                    isExpanded={expandedCollections.has(collection.id)}
                    onToggle={toggleCollection}
                    onDelete={handleDeleteCollection}
                    onAddRequest={handleAddRequest}
                    onDeleteRequest={handleDeleteRequest}
                    onRequestSelect={onRequestSelect}
                />
            ))}
        </List>
    )
}

export default CollectionTree
