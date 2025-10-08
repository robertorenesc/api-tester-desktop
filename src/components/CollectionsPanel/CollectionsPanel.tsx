import { useState } from 'react'
import { Box, Typography, Button, TextField, IconButton, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import CollectionTree, { type Collection } from './CollectionTree'
import { useAppData } from '../../contexts/AppDataContext'
import type { RequestData } from '../../types/storage'

interface CollectionsPanelProps {
    onRequestClick: (requestData: RequestData) => void
}

const CollectionsPanel = ({ onRequestClick }: CollectionsPanelProps) => {
    const { collections: storedCollections, addCollection, deleteCollection, updateCollection } = useAppData()
    const [isAddingCollection, setIsAddingCollection] = useState(false)
    const [newCollectionName, setNewCollectionName] = useState('')
    const [isCollapsed, setIsCollapsed] = useState(false)
    const [deleteDialog, setDeleteDialog] = useState<{
        open: boolean
        type: 'collection' | 'request'
        collectionId: string
        requestId?: string
        itemName: string
    }>({
        open: false,
        type: 'collection',
        collectionId: '',
        itemName: ''
    })

    // Convert stored collections to CollectionTree format with IDs mapped to indices
    const collectionMap = new Map<string, number>()
    const requestMap = new Map<string, { collectionIndex: number, requestIndex: number }>()

    const collections: Collection[] = storedCollections.map((col, colIndex) => {
        // Use collection name as stable ID
        const collectionId = col.name
        collectionMap.set(collectionId, colIndex)

        return {
            id: collectionId,
            name: col.name,
            requests: col.requests.map((req, reqIndex) => {
                // Use collection name + request title as stable ID
                const requestId = `${col.name}::${req.title}`
                requestMap.set(requestId, { collectionIndex: colIndex, requestIndex: reqIndex })

                return {
                    id: requestId,
                    name: req.title,
                    method: req.method
                }
            })
        }
    })

    const hasCollections = storedCollections.length > 0

    // Check if collection name already exists
    const collectionExists = newCollectionName.trim() !== '' &&
        storedCollections.some(col => col.name.toLowerCase() === newCollectionName.trim().toLowerCase())

    const handleAddCollection = () => {
        if (newCollectionName.trim() && !collectionExists) {
            addCollection({
                name: newCollectionName.trim(),
                requests: []
            })
            setNewCollectionName('')
            setIsAddingCollection(false)
        }
    }

    const handleRequestSelect = (collectionId: string, requestId: string) => {
        const indices = requestMap.get(requestId)
        if (indices) {
            const requestData = storedCollections[indices.collectionIndex].requests[indices.requestIndex]
            onRequestClick(requestData)
        }
    }

    const handleDeleteRequest = (collectionId: string, requestId: string) => {
        const indices = requestMap.get(requestId)
        if (indices) {
            const collection = storedCollections[indices.collectionIndex]
            const request = collection.requests[indices.requestIndex]

            setDeleteDialog({
                open: true,
                type: 'request',
                collectionId,
                requestId,
                itemName: request.title
            })
        }
    }

    const handleDeleteCollection = (collectionId: string) => {
        const collectionIndex = collectionMap.get(collectionId)
        if (collectionIndex !== undefined) {
            const collection = storedCollections[collectionIndex]

            setDeleteDialog({
                open: true,
                type: 'collection',
                collectionId,
                itemName: collection.name
            })
        }
    }

    const handleConfirmDelete = () => {
        if (deleteDialog.type === 'collection') {
            const collectionIndex = collectionMap.get(deleteDialog.collectionId)
            if (collectionIndex !== undefined) {
                deleteCollection(collectionIndex)
            }
        } else if (deleteDialog.type === 'request' && deleteDialog.requestId) {
            const indices = requestMap.get(deleteDialog.requestId)
            if (indices) {
                const collection = storedCollections[indices.collectionIndex]
                const updatedRequests = collection.requests.filter((_, i) => i !== indices.requestIndex)
                updateCollection(indices.collectionIndex, {
                    ...collection,
                    requests: updatedRequests
                })
            }
        }

        setDeleteDialog({ open: false, type: 'collection', collectionId: '', itemName: '' })
    }

    const handleCancelDelete = () => {
        setDeleteDialog({ open: false, type: 'collection', collectionId: '', itemName: '' })
    }

    const handleAddRequest = (collectionId: string, requestName: string) => {
        const collectionIndex = collectionMap.get(collectionId)
        if (collectionIndex !== undefined) {
            const collection = storedCollections[collectionIndex]
            const newRequest = {
                title: requestName,
                method: 'GET',
                url: '',
                headers: {},
                parameters: {},
                body: ''
            }

            updateCollection(collectionIndex, {
                ...collection,
                requests: [...collection.requests, newRequest]
            })
        }
    }

    const handleCollectionsChange = (updatedCollections: Collection[]) => {
        // This would sync back to storage if needed
        console.log('Collections changed:', updatedCollections)
    }

    return (
        <Box
            sx={{
                width: isCollapsed ? 48 : 300,
                height: 'calc(100vh - 64px)',
                borderRight: 1,
                borderColor: 'divider',
                display: 'flex',
                flexDirection: 'column',
                transition: 'width 0.3s ease',
            }}
        >
            <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                {!isCollapsed && (
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        Collections
                    </Typography>
                )}
                <IconButton
                    size="small"
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    sx={{ ml: isCollapsed ? 0 : 'auto' }}
                >
                    {isCollapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
                </IconButton>
            </Box>

            {!isCollapsed && (
                <>
                    <Box sx={{ flex: 1, overflow: 'auto', width: 300 }}>
                        {hasCollections ? (
                            <CollectionTree
                                collections={collections}
                                onCollectionsChange={handleCollectionsChange}
                                onRequestSelect={handleRequestSelect}
                                onDeleteCollection={handleDeleteCollection}
                                onDeleteRequest={handleDeleteRequest}
                                onAddRequest={handleAddRequest}
                            />
                        ) : (
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    height: '100%',
                                    p: 3,
                                }}
                            >
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    align="center"
                                >
                                    No collections found
                                </Typography>
                            </Box>
                        )}
                    </Box>

                    <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                        {isAddingCollection ? (
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <TextField
                                    size="small"
                                    fullWidth
                                    placeholder="Collection name"
                                    value={newCollectionName}
                                    onChange={(e) => setNewCollectionName(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !collectionExists) handleAddCollection()
                                        if (e.key === 'Escape') {
                                            setIsAddingCollection(false)
                                            setNewCollectionName('')
                                        }
                                    }}
                                    error={collectionExists}
                                    helperText={collectionExists ? 'Collection already exists' : ''}
                                    autoFocus
                                />
                                <Button
                                    size="small"
                                    onClick={handleAddCollection}
                                    disabled={collectionExists || newCollectionName.trim() === ''}
                                >
                                    Add
                                </Button>
                            </Box>
                        ) : (
                            <Button
                                fullWidth
                                variant="contained"
                                startIcon={<AddIcon />}
                                onClick={() => setIsAddingCollection(true)}
                                size="small"
                            >
                                Add Collection
                            </Button>
                        )}
                    </Box>
                </>
            )}

            <Dialog
                open={deleteDialog.open}
                onClose={handleCancelDelete}
            >
                <DialogTitle>
                    Delete {deleteDialog.type === 'collection' ? 'Collection' : 'Request'}
                </DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete "{deleteDialog.itemName}"?
                        {deleteDialog.type === 'collection' && ' This will also delete all requests in this collection.'}
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCancelDelete} color="primary">
                        Cancel
                    </Button>
                    <Button onClick={handleConfirmDelete} color="error" variant="contained">
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}

export default CollectionsPanel
