import { useState } from 'react'
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    Box,
    Typography,
    Divider,
    IconButton
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import CheckIcon from '@mui/icons-material/Check'
import { useAppData } from '../../contexts/AppDataContext'
import type { RequestData } from '../../types/storage'

interface SaveToCollectionDialogProps {
    open: boolean
    onClose: () => void
    requestData: RequestData
    requestName: string
}

const SaveToCollectionDialog = ({ open, onClose, requestData, requestName }: SaveToCollectionDialogProps) => {
    const { collections, addCollection, updateCollection } = useAppData()
    const [selectedCollectionIndex, setSelectedCollectionIndex] = useState<number | null>(null)
    const [isCreatingNew, setIsCreatingNew] = useState(false)
    const [newCollectionName, setNewCollectionName] = useState('')
    const [showOverrideDialog, setShowOverrideDialog] = useState(false)
    const [duplicateRequestIndex, setDuplicateRequestIndex] = useState<number | null>(null)

    const handleClose = () => {
        setSelectedCollectionIndex(null)
        setIsCreatingNew(false)
        setNewCollectionName('')
        setShowOverrideDialog(false)
        setDuplicateRequestIndex(null)
        onClose()
    }

    const checkForDuplicate = (collectionIndex: number): number | null => {
        const collection = collections[collectionIndex]
        const existingIndex = collection.requests.findIndex(req => req.title === requestData.title)
        return existingIndex !== -1 ? existingIndex : null
    }

    const performSave = (overrideIndex: number | null = null) => {
        if (isCreatingNew) {
            // Create new collection with this request
            if (newCollectionName.trim()) {
                addCollection({
                    name: newCollectionName.trim(),
                    requests: [requestData]
                })
                handleClose()
            }
        } else if (selectedCollectionIndex !== null) {
            const collection = collections[selectedCollectionIndex]

            if (overrideIndex !== null) {
                // Override existing request
                const updatedRequests = [...collection.requests]
                updatedRequests[overrideIndex] = requestData
                updateCollection(selectedCollectionIndex, {
                    ...collection,
                    requests: updatedRequests
                })
            } else {
                // Add new request
                updateCollection(selectedCollectionIndex, {
                    ...collection,
                    requests: [...collection.requests, requestData]
                })
            }
            handleClose()
        }
    }

    const handleSave = () => {
        if (isCreatingNew) {
            performSave()
        } else if (selectedCollectionIndex !== null) {
            // Check for duplicate
            const dupIndex = checkForDuplicate(selectedCollectionIndex)
            if (dupIndex !== null) {
                setDuplicateRequestIndex(dupIndex)
                setShowOverrideDialog(true)
            } else {
                performSave()
            }
        }
    }

    const handleOverrideConfirm = () => {
        performSave(duplicateRequestIndex)
        setShowOverrideDialog(false)
    }

    const handleOverrideCancel = () => {
        setShowOverrideDialog(false)
        setDuplicateRequestIndex(null)
    }

    const handleCreateNew = () => {
        setIsCreatingNew(true)
        setSelectedCollectionIndex(null)
    }

    const handleSelectCollection = (index: number) => {
        setSelectedCollectionIndex(index)
        setIsCreatingNew(false)
    }

    const handleCancelCreate = () => {
        setIsCreatingNew(false)
        setNewCollectionName('')
    }

    return (
        <>
            <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
                <DialogTitle>Save Request to Collection</DialogTitle>
                <DialogContent>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Request: <strong>{requestName}</strong>
                </Typography>

                {collections.length === 0 && !isCreatingNew ? (
                    <Box sx={{ textAlign: 'center', py: 3 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            No collections found. Create one to save your request.
                        </Typography>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={handleCreateNew}
                        >
                            Create Collection
                        </Button>
                    </Box>
                ) : isCreatingNew ? (
                    <Box>
                        <TextField
                            autoFocus
                            fullWidth
                            label="Create New Collection"
                            value={newCollectionName}
                            onChange={(e) => setNewCollectionName(e.target.value)}
                            placeholder="e.g., User API, Authentication"
                            size="small"
                            sx={{ mb: 1 }}
                        />
                        <Button
                            size="small"
                            onClick={handleCancelCreate}
                            sx={{ mr: 1 }}
                        >
                            Cancel
                        </Button>
                    </Box>
                ) : (
                    <>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                            <Typography variant="subtitle2">
                                Select Collection
                            </Typography>
                            <IconButton size="small" aria-label="New collection" onClick={handleCreateNew}>
                                <AddIcon />
                            </IconButton>
                        </Box>
                        <Divider sx={{ mb: 1 }} />
                        <List sx={{ maxHeight: 300, overflow: 'auto' }}>
                            {collections.map((collection, index) => (
                                <ListItem key={index} disablePadding>
                                    <ListItemButton
                                        selected={selectedCollectionIndex === index}
                                        onClick={() => handleSelectCollection(index)}
                                    >
                                        <ListItemText
                                            primary={collection.name}
                                            secondary={`${collection.requests.length} request${collection.requests.length !== 1 ? 's' : ''}`}
                                        />
                                        {selectedCollectionIndex === index && (
                                            <CheckIcon color="primary" />
                                        )}
                                    </ListItemButton>
                                </ListItem>
                            ))}
                        </List>
                    </>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose}>Cancel</Button>
                <Button
                    onClick={handleSave}
                    variant="contained"
                    disabled={!isCreatingNew && selectedCollectionIndex === null}
                >
                    Save
                </Button>
            </DialogActions>
        </Dialog>

        {/* Override Confirmation Dialog */}
        <Dialog open={showOverrideDialog} onClose={handleOverrideCancel} maxWidth="xs" fullWidth>
            <DialogTitle>Override Existing Request?</DialogTitle>
            <DialogContent>
                <Typography variant="body2">
                    There is already a request with the name <strong>"{requestData.title}"</strong> in this collection.
                    Would you like to override it?
                </Typography>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleOverrideCancel}>Cancel</Button>
                <Button onClick={handleOverrideConfirm} variant="contained" color="warning">
                    Override
                </Button>
            </DialogActions>
        </Dialog>
        </>
    )
}

export default SaveToCollectionDialog
