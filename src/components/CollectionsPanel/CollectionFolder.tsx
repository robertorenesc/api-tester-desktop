import { useState, memo, useCallback } from 'react'
import { Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Collapse, IconButton, TextField, Button } from '@mui/material'
import FolderIcon from '@mui/icons-material/Folder'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import CollectionItem from './CollectionItem'
import { type Collection } from './CollectionTree'

interface CollectionFolderProps {
    collection: Collection
    isExpanded: boolean
    onToggle: (id: string) => void
    onDelete: (id: string) => void
    onAddRequest: (collectionId: string, requestName: string) => void
    onDeleteRequest: (collectionId: string, requestId: string) => void
    onRequestSelect: (collectionId: string, requestId: string) => void
}

const CollectionFolder = memo(({
    collection,
    isExpanded,
    onToggle,
    onDelete,
    onAddRequest,
    onDeleteRequest,
    onRequestSelect,
}: CollectionFolderProps) => {
    const [isAddingRequest, setIsAddingRequest] = useState(false)
    const [newRequestName, setNewRequestName] = useState('')

    const handleAddRequest = useCallback(() => {
        if (newRequestName.trim()) {
            onAddRequest(collection.id, newRequestName.trim())
            setNewRequestName('')
            setIsAddingRequest(false)
        }
    }, [newRequestName, onAddRequest, collection.id])

    const handleToggle = useCallback(() => {
        onToggle(collection.id)
    }, [onToggle, collection.id])

    const handleDelete = useCallback(() => {
        onDelete(collection.id)
    }, [onDelete, collection.id])

    const handleStartAddRequest = useCallback(() => {
        setIsAddingRequest(true)
    }, [])

    const handleCancelAddRequest = useCallback(() => {
        setIsAddingRequest(false)
        setNewRequestName('')
    }, [])

    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleAddRequest()
        if (e.key === 'Escape') handleCancelAddRequest()
    }, [handleAddRequest, handleCancelAddRequest])

    return (
        <Box>
            <ListItem
                disablePadding
                secondaryAction={
                    <Box>
                        <IconButton
                            edge="end"
                            size="small"
                            aria-label={`Add request to ${collection.name}`}
                            onClick={handleStartAddRequest}
                        >
                            <AddIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                            edge="end"
                            size="small"
                            aria-label={`Delete collection ${collection.name}`}
                            onClick={handleDelete}
                        >
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    </Box>
                }
            >
                <ListItemButton dense onClick={handleToggle} sx={{ py: 1 }}>
                    <ListItemIcon sx={{ minWidth: 28 }}>
                        {isExpanded ? <ExpandMoreIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
                    </ListItemIcon>
                    <ListItemIcon sx={{ minWidth: 28 }}>
                        <FolderIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary={collection.name} sx={{ my: 0 }} />
                </ListItemButton>
            </ListItem>

            <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                    {collection.requests.map(request => (
                        <CollectionItem
                            key={request.id}
                            request={request}
                            collectionId={collection.id}
                            onSelect={onRequestSelect}
                            onDelete={onDeleteRequest}
                        />
                    ))}

                    {isAddingRequest && (
                        <ListItem dense sx={{ pl: 7 }}>
                            <Box sx={{ display: 'flex', gap: 0, width: '100%' }}>
                                <TextField
                                    size="small"
                                    fullWidth
                                    placeholder="Request name"
                                    value={newRequestName}
                                    onChange={(e) => setNewRequestName(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    autoFocus
                                />
                                <Button size="small" onClick={handleAddRequest}>
                                    Add
                                </Button>
                            </Box>
                        </ListItem>
                    )}
                </List>
            </Collapse>
        </Box>
    )
})

export default CollectionFolder
