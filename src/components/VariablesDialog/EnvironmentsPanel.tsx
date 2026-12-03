import { useState } from 'react'
import {
    Box,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    Button,
    TextField,
    IconButton,
    Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import { type Parameter } from '../RequestPanel/RequestPanelOptions/ParameterTable'

export interface Environment {
    id: string
    name: string
    variables: Parameter[]
}

interface EnvironmentsPanelProps {
    environments: Environment[]
    selectedEnvId: string
    onEnvironmentsChange: (environments: Environment[]) => void
    onSelectEnvironment: (id: string) => void
}

const EnvironmentsPanel = ({
    environments,
    selectedEnvId,
    onEnvironmentsChange,
    onSelectEnvironment,
}: EnvironmentsPanelProps) => {
    const [newEnvName, setNewEnvName] = useState('')
    const [isAddingEnv, setIsAddingEnv] = useState(false)

    // The environment selector refers to environments by name, so names must be unique
    const isDuplicateName = environments.some(env => env.name === newEnvName.trim())

    const handleAddEnvironment = () => {
        if (newEnvName.trim() && !isDuplicateName) {
            const newEnv: Environment = {
                id: crypto.randomUUID(),
                name: newEnvName.trim(),
                variables: [{ id: crypto.randomUUID(), key: '', value: '' }],
            }
            onEnvironmentsChange([...environments, newEnv])
            onSelectEnvironment(newEnv.id)
            setNewEnvName('')
            setIsAddingEnv(false)
        }
    }

    const handleDeleteEnvironment = (id: string) => {
        if (environments.length === 1) return // Don't delete the last environment

        const newEnvs = environments.filter(env => env.id !== id)
        onEnvironmentsChange(newEnvs)

        if (selectedEnvId === id) {
            onSelectEnvironment(newEnvs[0]?.id || '')
        }
    }

    return (
        <Box
            sx={{
                width: 250,
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                    Environments
                </Typography>
            </Box>
            <List sx={{ flex: 1, overflow: 'auto', p: 0 }}>
                {environments.length > 0 ? (
                    environments.map(env => (
                        <ListItem
                            key={env.id}
                            disablePadding
                            secondaryAction={
                                environments.length > 1 && (
                                    <IconButton
                                        edge="end"
                                        size="small"
                                        aria-label={`Delete environment ${env.name}`}
                                        onClick={() => handleDeleteEnvironment(env.id)}
                                    >
                                        <DeleteIcon fontSize="small" />
                                    </IconButton>
                                )
                            }
                        >
                            <ListItemButton
                                selected={env.id === selectedEnvId}
                                onClick={() => onSelectEnvironment(env.id)}
                            >
                                <ListItemText primary={env.name} />
                            </ListItemButton>
                        </ListItem>
                    ))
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
                            No environments found
                        </Typography>
                    </Box>
                )}
            </List>
            <Box sx={{ p: 1, borderTop: 1, borderColor: 'divider' }}>
                {isAddingEnv ? (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <TextField
                            size="small"
                            fullWidth
                            placeholder="Environment name"
                            value={newEnvName}
                            onChange={(e) => setNewEnvName(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleAddEnvironment()
                                if (e.key === 'Escape') {
                                    // Cancel only the new name: without this the dialog also gets
                                    // Escape, closes and discards every unsaved change
                                    e.stopPropagation()
                                    setIsAddingEnv(false)
                                    setNewEnvName('')
                                }
                            }}
                            autoFocus
                            error={isDuplicateName}
                            helperText={isDuplicateName ? 'An environment with this name already exists' : undefined}
                        />
                        <Button size="small" onClick={handleAddEnvironment} disabled={!newEnvName.trim() || isDuplicateName} sx={{ alignSelf: 'flex-start', mt: '4px' }}>
                            Add
                        </Button>
                    </Box>
                ) : (
                    <Button
                        fullWidth
                        startIcon={<AddIcon />}
                        onClick={() => setIsAddingEnv(true)}
                        size="small"
                    >
                        Add Environment
                    </Button>
                )}
            </Box>
        </Box>
    )
}

export default EnvironmentsPanel
