import { useState, useEffect } from 'react'
import { Dialog, DialogTitle, DialogContent, DialogActions, Box, IconButton, Button } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import SaveIcon from '@mui/icons-material/Save'
import EnvironmentsPanel, { type Environment as LocalEnvironment } from './EnvironmentsPanel'
import VariablesPanel from './VariablesPanel'
import { type Parameter } from '../RequestPanel/RequestPanelOptions/ParameterTable'
import { useAppData } from '../../contexts/AppDataContext'

interface VariablesDialogProps {
    open: boolean
    onClose: () => void
}

const VariablesDialog = ({ open, onClose }: VariablesDialogProps) => {
    const { environments: storedEnvironments, addEnvironment, deleteEnvironment } = useAppData()
    const [localEnvironments, setLocalEnvironments] = useState<LocalEnvironment[]>([])
    const [selectedEnvId, setSelectedEnvId] = useState<string>('')

    // Convert stored environments to local format when dialog opens
    useEffect(() => {
        if (open) {
            const converted: LocalEnvironment[] = storedEnvironments.map((env, index) => ({
                id: `env-${index}`,
                name: env.name,
                variables: Object.entries(env.variables).map(([key, value]) => ({
                    id: crypto.randomUUID(),
                    key,
                    value
                })).concat([{ id: crypto.randomUUID(), key: '', value: '' }])
            }))
            setLocalEnvironments(converted)
            setSelectedEnvId(converted[0]?.id || '')
        }
    }, [open, storedEnvironments])

    const selectedEnv = localEnvironments.find(env => env.id === selectedEnvId)

    const handleVariablesChange = (variables: Parameter[]) => {
        setLocalEnvironments(prevEnvs =>
            prevEnvs.map(env =>
                env.id === selectedEnvId ? { ...env, variables } : env
            )
        )
    }

    const handleSave = () => {
        // Clear existing environments
        const envCount = storedEnvironments.length
        for (let i = envCount - 1; i >= 0; i--) {
            deleteEnvironment(i)
        }

        // Convert local environments to storage format and save
        localEnvironments.forEach(env => {
            const variables: Record<string, string> = {}
            env.variables
                .filter(v => v.key.trim() !== '')
                .forEach(v => {
                    variables[v.key] = v.value
                })

            addEnvironment({
                name: env.name,
                variables
            })
        })

        onClose()
    }

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                Environment Variables
                <IconButton
                    aria-label="Close"
                    onClick={onClose}
                    size="small"
                    sx={{ ml: 2 }}
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent>
                <Box sx={{ display: 'flex', gap: 2, minHeight: 400 }}>
                    <EnvironmentsPanel
                        environments={localEnvironments}
                        selectedEnvId={selectedEnvId}
                        onEnvironmentsChange={setLocalEnvironments}
                        onSelectEnvironment={setSelectedEnvId}
                    />
                    <VariablesPanel
                        environment={selectedEnv}
                        onVariablesChange={handleVariablesChange}
                    />
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button
                    onClick={handleSave}
                    variant="contained"
                    startIcon={<SaveIcon />}
                >
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default VariablesDialog
