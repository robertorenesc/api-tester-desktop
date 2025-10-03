import { Box } from '@mui/material'
import ParameterTable, { type Parameter } from '../RequestPanel/RequestPanelOptions/ParameterTable'
import { type Environment } from './EnvironmentsPanel'

interface VariablesPanelProps {
    environment: Environment | undefined
    onVariablesChange: (variables: Parameter[]) => void
}

const VariablesPanel = ({ environment, onVariablesChange }: VariablesPanelProps) => {
    if (!environment) return null

    return (
        <Box
            sx={{
                flex: 1,
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
                p: 2,
            }}
        >
            <ParameterTable
                title={`Variables - ${environment.name}`}
                parameters={environment.variables}
                onChange={onVariablesChange}
            />
        </Box>
    )
}

export default VariablesPanel
