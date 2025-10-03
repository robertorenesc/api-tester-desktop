import { useState } from 'react'
import { Box, Typography, Button, TextField, IconButton } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import CollectionTree, { type Collection } from './CollectionTree'

const CollectionsPanel = () => {
    const [collections, setCollections] = useState<Collection[]>([
        {
            id: crypto.randomUUID(),
            name: 'My Collection',
            requests: [
                { id: crypto.randomUUID(), name: 'Get Users', method: 'GET' },
                { id: crypto.randomUUID(), name: 'Create User', method: 'POST' },
            ],
        },
    ])
    const [isAddingCollection, setIsAddingCollection] = useState(false)
    const [newCollectionName, setNewCollectionName] = useState('')
    const [isCollapsed, setIsCollapsed] = useState(false)

    const handleAddCollection = () => {
        if (newCollectionName.trim()) {
            const newCollection: Collection = {
                id: crypto.randomUUID(),
                name: newCollectionName.trim(),
                requests: [],
            }
            setCollections([...collections, newCollection])
            setNewCollectionName('')
            setIsAddingCollection(false)
        }
    }

    const handleRequestSelect = (collectionId: string, requestId: string) => {
        console.log('Selected request:', collectionId, requestId)
        // TODO: Load request data into active tab
    }

    return (
        <Box
            sx={{
                width: isCollapsed ? 48 : 350,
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
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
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
                    <Box sx={{ flex: 1, overflow: 'auto' }}>
                        <CollectionTree
                            collections={collections}
                            onCollectionsChange={setCollections}
                            onRequestSelect={handleRequestSelect}
                        />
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
                                        if (e.key === 'Enter') handleAddCollection()
                                        if (e.key === 'Escape') {
                                            setIsAddingCollection(false)
                                            setNewCollectionName('')
                                        }
                                    }}
                                    autoFocus
                                />
                                <Button size="small" onClick={handleAddCollection}>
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
        </Box>
    )
}

export default CollectionsPanel
