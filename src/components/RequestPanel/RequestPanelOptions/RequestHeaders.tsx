import { Box } from '@mui/material'
import ParameterTable, { type Parameter } from './ParameterTable'

interface RequestHeadersProps {
    headers: Parameter[]
    onChange: (headers: Parameter[]) => void
}

const RequestHeaders = ({ headers, onChange }: RequestHeadersProps) => {
    return (
        <Box>
            <ParameterTable title="Headers" parameters={headers} onChange={onChange} />
        </Box>
    )
}

export default RequestHeaders
