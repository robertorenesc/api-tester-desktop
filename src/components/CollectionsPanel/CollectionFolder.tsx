import { useState } from 'react'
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

const CollectionFolder = ({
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

    const handleAddRequest = () => {
        if (newRequestName.trim()) {
            onAddRequest(collection.id, newRequestName.trim())
            setNewRequestName('')
            setIsAddingRequest(false)
        }
    }

    return (
        <Box>
            <ListItem
                disablePadding
                secondaryAction={
                    <Box>
                        <IconButton
                            edge="end"
                            size="small"
                            onClick={() => setIsAddingRequest(true)}
                        >
                            <AddIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                            edge="end"
                            size="small"
                            onClick={() => onDelete(collection.id)}
                        >
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    </Box>
                }
            >
                <ListItemButton onClick={() => onToggle(collection.id)}>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                        {isExpanded ? <ExpandMoreIcon /> : <ChevronRightIcon />}
                    </ListItemIcon>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                        <FolderIcon />
                    </ListItemIcon>
                    <ListItemText primary={collection.name} />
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
                        <ListItem sx={{ pl: 8 }}>
                            <Box sx={{ display: 'flex', gap: 0, width: '100%' }}>
                                <TextField
                                    size="small"
                                    fullWidth
                                    placeholder="Request name"
                                    value={newRequestName}
                                    onChange={(e) => setNewRequestName(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleAddRequest()
                                        if (e.key === 'Escape') {
                                            setIsAddingRequest(false)
                                            setNewRequestName('')
                                        }
                                    }}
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
}

export default CollectionFolder
