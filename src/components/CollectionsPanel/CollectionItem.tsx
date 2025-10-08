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

const CollectionItem = ({ request, collectionId, onSelect, onDelete }: CollectionItemProps) => {
    return (
        <ListItem
            disablePadding
            sx={{ pl: 6 }}
            secondaryAction={
                <IconButton
                    edge="end"
                    size="small"
                    onClick={() => onDelete(collectionId, request.id)}
                >
                    <DeleteIcon fontSize="small" />
                </IconButton>
            }
        >
            <ListItemButton onClick={() => onSelect(collectionId, request.id)}>
                <ListItemText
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
                            title={`${request.method} - ${request.name}`}
                        >
                            <Box
                                component="span"
                                sx={{
                                    color: getMethodColor(request.method),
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
}

export default CollectionItem
