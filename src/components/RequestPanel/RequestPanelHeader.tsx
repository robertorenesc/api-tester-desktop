import { useState, useEffect } from 'react'
import { Box, TextField, Typography, Button } from '@mui/material'
import SaveIcon from '@mui/icons-material/Save'

interface RequestPanelHeaderProps {
    name: string
    onNameChange: (name: string) => void
    onSave: () => void
    canSave?: boolean
}

const RequestPanelHeader = ({ name, onNameChange, onSave, canSave = true }: RequestPanelHeaderProps) => {
    const [isEditing, setIsEditing] = useState(false)
    const [tempName, setTempName] = useState(name)

    useEffect(() => {
        setTempName(name)
    }, [name])

    const handleClick = () => {
        setIsEditing(true)
        setTempName(name)
    }

    const handleBlur = () => {
        setIsEditing(false)
        if (tempName.trim()) {
            onNameChange(tempName.trim())
        } else {
            setTempName(name)
        }
    }

    const handleKeyDown = (event: React.KeyboardEvent) => {
        if (event.key === 'Enter') {
            handleBlur()
        } else if (event.key === 'Escape') {
            setIsEditing(false)
            setTempName(name)
        }
    }

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setTempName(event.target.value)
    }

    return (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
                {isEditing ? (
                    <TextField
                        value={tempName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        onKeyDown={handleKeyDown}
                        autoFocus
                        size="small"
                        sx={{ minWidth: 200 }}
                    />
                ) : (
                    <Typography
                        variant="subtitle1"
                        onClick={handleClick}
                        sx={{
                            cursor: 'pointer',
                            '&:hover': {
                                backgroundColor: 'action.hover',
                            },
                            display: 'inline-block',
                            px: 1,
                            py: 0.5,
                            borderRadius: 1,
                            fontWeight: 600,
                        }}
                    >
                        {name}
                    </Typography>
                )}
            </Box>
            <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={onSave}
                disabled={!canSave}
            >
                Save
            </Button>
        </Box>
    )
}

export default RequestPanelHeader
