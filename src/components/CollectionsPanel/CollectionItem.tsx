import { ListItem, ListItemButton, ListItemText, IconButton } from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import { type Request } from './CollectionTree'

interface CollectionItemProps {
    request: Request
    collectionId: string
    onSelect: (collectionId: string, requestId: string) => void
    onDelete: (collectionId: string, requestId: string) => void
}

const CollectionItem = ({ request, collectionId, onSelect, onDelete }: CollectionItemProps) => {
    return (
        <ListItem
            disablePadding
            sx={{ pl: 8 }}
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
                    primary={`${request.method} - ${request.name}`}
                />
            </ListItemButton>
        </ListItem>
    )
}

export default CollectionItem
