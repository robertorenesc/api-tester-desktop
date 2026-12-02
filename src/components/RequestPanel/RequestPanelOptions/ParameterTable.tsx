import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, IconButton, Paper } from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'

export interface Parameter {
    id: string
    key: string
    value: string
}

interface ParameterTableProps {
    title: string
    parameters: Parameter[]
    onChange: (parameters: Parameter[]) => void
}

const ParameterTable = ({ title, parameters, onChange }: ParameterTableProps) => {
    const handleKeyChange = (id: string, newKey: string) => {
        const updated = parameters.map(param =>
            param.id === id ? { ...param, key: newKey } : param
        )

        // Only add new row if the last row has any content AND we don't already have an empty row
        const lastParam = updated[updated.length - 1]
        const hasEmptyRow = updated.some(p => !p.key && !p.value)

        if ((lastParam.key || lastParam.value) && !hasEmptyRow) {
            updated.push({ id: crypto.randomUUID(), key: '', value: '' })
        }

        onChange(updated)
    }

    const handleValueChange = (id: string, newValue: string) => {
        const updated = parameters.map(param =>
            param.id === id ? { ...param, value: newValue } : param
        )

        // Only add new row if the last row has any content AND we don't already have an empty row
        const lastParam = updated[updated.length - 1]
        const hasEmptyRow = updated.some(p => !p.key && !p.value)

        if ((lastParam.key || lastParam.value) && !hasEmptyRow) {
            updated.push({ id: crypto.randomUUID(), key: '', value: '' })
        }

        onChange(updated)
    }

    const handleDelete = (id: string) => {
        const filtered = parameters.filter(param => param.id !== id)
        // Ensure at least one empty row exists
        if (filtered.length === 0) {
            onChange([{ id: crypto.randomUUID(), key: '', value: '' }])
        } else {
            onChange(filtered)
        }
    }

    return (
        <Box>
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold' }}>
                {title}
            </Typography>
            <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 'bold' }}>Key</TableCell>
                            <TableCell sx={{ fontWeight: 'bold' }}>Value</TableCell>
                            <TableCell sx={{ width: 60 }}></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {parameters.map((param) => (
                            <TableRow key={param.id}>
                                <TableCell>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        value={param.key}
                                        onChange={(e) => handleKeyChange(param.id, e.target.value)}
                                        placeholder="Key"
                                        variant="standard"
                                    />
                                </TableCell>
                                <TableCell>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        value={param.value}
                                        onChange={(e) => handleValueChange(param.id, e.target.value)}
                                        placeholder="Value"
                                        variant="standard"
                                    />
                                </TableCell>
                                <TableCell>
                                    <IconButton
                                        size="small"
                                        aria-label={param.key ? `Delete ${param.key}` : 'Delete row'}
                                        onClick={() => handleDelete(param.id)}
                                        disabled={parameters.length === 1 && !param.key && !param.value}
                                    >
                                        <DeleteIcon fontSize="small" />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    )
}

export default ParameterTable
