import { useState } from 'react'
import { Dialog, DialogTitle, DialogContent, Box, IconButton } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import EnvironmentsPanel, { type Environment } from './EnvironmentsPanel'
import VariablesPanel from './VariablesPanel'
import { type Parameter } from '../RequestPanel/RequestPanelOptions/ParameterTable'

interface VariablesDialogProps {
    open: boolean
    onClose: () => void
}

const VariablesDialog = ({ open, onClose }: VariablesDialogProps) => {
    const [environments, setEnvironments] = useState<Environment[]>([
        {
            id: crypto.randomUUID(),
            name: 'Development',
            variables: [{ id: crypto.randomUUID(), key: '', value: '' }],
        },
    ])
    const [selectedEnvId, setSelectedEnvId] = useState<string>(environments[0]?.id || '')

    const selectedEnv = environments.find(env => env.id === selectedEnvId)

    const handleVariablesChange = (variables: Parameter[]) => {
        setEnvironments(prevEnvs =>
            prevEnvs.map(env =>
                env.id === selectedEnvId ? { ...env, variables } : env
            )
        )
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
                        environments={environments}
                        selectedEnvId={selectedEnvId}
                        onEnvironmentsChange={setEnvironments}
                        onSelectEnvironment={setSelectedEnvId}
                    />
                    <VariablesPanel
                        environment={selectedEnv}
                        onVariablesChange={handleVariablesChange}
                    />
                </Box>
            </DialogContent>
        </Dialog>
    )
}

export default VariablesDialog
