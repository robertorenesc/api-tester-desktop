import { memo, useCallback, useMemo } from 'react'
import { ListItem, ListItemButton, ListItemText, IconButton, Box } from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import { type Request } from './CollectionTree'

interface CollectionItemProps {
    request: Request
    collectionId: string
    onSelect: (collectionId: string, requestId: string) => void
    onDelete: (collectionId: string, requestId: string) => void
}

const getMethodColor = (method: string): string => {
    switch (method.toUpperCase()) {
        case 'GET':
            return '#4caf50' // Green
        case 'POST':
            return '#ffc107' // Yellow
        case 'PUT':
            return '#2196f3' // Blue
        case 'DELETE':
            return '#f44336' // Red
        default:
            return '#ff9800' // Orange
    }
}

const CollectionItem = memo(({ request, collectionId, onSelect, onDelete }: CollectionItemProps) => {
    const handleSelect = useCallback(() => {
        onSelect(collectionId, request.id)
    }, [onSelect, collectionId, request.id])

    const handleDelete = useCallback(() => {
        onDelete(collectionId, request.id)
    }, [onDelete, collectionId, request.id])

    const methodColor = useMemo(() => getMethodColor(request.method), [request.method])
    const tooltipText = useMemo(() => `${request.method} - ${request.name}`, [request.method, request.name])

    return (
        <ListItem
            disablePadding
            sx={{ pl: 5 }}
            secondaryAction={
                <IconButton
                    edge="end"
                    size="small"
                    aria-label={`Delete request ${request.name}`}
                    onClick={handleDelete}
                >
                    <DeleteIcon fontSize="small" />
                </IconButton>
            }
        >
            <ListItemButton dense onClick={handleSelect} sx={{ py: 1 }}>
                <ListItemText
                    sx={{ my: 0 }}
                    primary={
                        <Box
                            component="span"
                            sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                display: 'block',
                                maxWidth: 230,
                            }}
                            title={tooltipText}
                        >
                            <Box
                                component="span"
                                sx={{
                                    color: methodColor,
                                    fontWeight: 600,
                                }}
                            >
                                {request.method}
                            </Box>
                            {' - '}
                            {request.name}
                        </Box>
                    }
                />
            </ListItemButton>
        </ListItem>
    )
})

export default CollectionItem
