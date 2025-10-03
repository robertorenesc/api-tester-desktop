import { useState } from 'react'
import { Box } from '@mui/material'
import ParameterTable, { type Parameter } from './ParameterTable'

const RequestHeaders = () => {
    const [headers, setHeaders] = useState<Parameter[]>([
        { id: crypto.randomUUID(), key: '', value: '' }
    ])

    return (
        <Box>
            <ParameterTable title="Headers" parameters={headers} onChange={setHeaders} />
        </Box>
    )
}

export default RequestHeaders
