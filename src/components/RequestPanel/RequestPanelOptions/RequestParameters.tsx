import { Box } from '@mui/material'
import ParameterTable, { type Parameter } from './ParameterTable'

interface RequestParametersProps {
    queryParams: Parameter[]
    pathParams: Parameter[]
    onQueryParamsChange: (params: Parameter[]) => void
    onPathParamsChange: (params: Parameter[]) => void
}

const RequestParameters = ({ queryParams, pathParams, onQueryParamsChange, onPathParamsChange }: RequestParametersProps) => {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <ParameterTable title="Query Parameters" parameters={queryParams} onChange={onQueryParamsChange} />
            <ParameterTable title="Path Parameters" parameters={pathParams} onChange={onPathParamsChange} />
        </Box>
    )
}

export default RequestParameters
