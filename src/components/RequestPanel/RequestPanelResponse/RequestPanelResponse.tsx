import { useState, useEffect } from 'react'
import { Box, Tabs, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography, CircularProgress } from '@mui/material'
import CodeMirror from '@uiw/react-codemirror'
import { json } from '@codemirror/lang-json'
import { EditorView } from '@codemirror/view'
import type { ApiResponse } from '../../../services/ApiService'

interface TabPanelProps {
    children?: React.ReactNode
    index: number
    value: number
}

const TabPanel = ({ children, value, index }: TabPanelProps) => {
    return (
        <div role="tabpanel" hidden={value !== index}>
            {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
        </div>
    )
}

interface RequestPanelResponseProps {
    response: ApiResponse | null
    isLoading: boolean
}

const RequestPanelResponse = ({ response, isLoading }: RequestPanelResponseProps) => {
    const [tabValue, setTabValue] = useState(0)
    const [responseBody, setResponseBody] = useState('{\n  "message": "Response will appear here"\n}')
    const [responseHeaders, setResponseHeaders] = useState<Array<{ key: string; value: string }>>([])

    useEffect(() => {
        if (response) {
            // Format response body
            const body = typeof response.data === 'string'
                ? response.data
                : JSON.stringify(response.data, null, 2)
            setResponseBody(body)

            // Convert headers object to array
            const headersArray = Object.entries(response.headers).map(([key, value]) => ({
                key,
                value,
            }))
            setResponseHeaders(headersArray)
        }
    }, [response])

    const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
        setTabValue(newValue)
    }

    return (
        <Box
            sx={{
                p: 2,
                height: '100%',
                opacity: !response && !isLoading ? 0.5 : 1,
                pointerEvents: !response && !isLoading ? 'none' : 'auto',
                transition: 'opacity 0.3s ease',
            }}
        >
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold' }}>
                Response
                {response && (
                    <Typography component="span" variant="caption" sx={{ ml: 2, color: 'text.secondary' }}>
                        {response.status} {response.statusText}
                    </Typography>
                )}
            </Typography>
            {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <>
                    <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                        <Tabs value={tabValue} onChange={handleTabChange}>
                            <Tab label="Body" />
                            <Tab label="Headers" />
                        </Tabs>
                    </Box>
                    <TabPanel value={tabValue} index={0}>
                        <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
                            <CodeMirror
                                value={responseBody}
                                height="400px"
                                extensions={[json(), EditorView.editable.of(false)]}
                                editable={false}
                                readOnly={true}
                                style={{
                                    fontSize: '11.27px', // 9.8 * 1.15 = 11.27
                                    fontFamily: 'monospace',
                                }}
                            />
                        </Box>
                    </TabPanel>
                    <TabPanel value={tabValue} index={1}>
                        <TableContainer component={Paper} variant="outlined">
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Key</TableCell>
                                        <TableCell sx={{ fontWeight: 'bold' }}>Value</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {responseHeaders.length > 0 ? (
                                        responseHeaders.map((header, index) => (
                                            <TableRow key={index}>
                                                <TableCell>{header.key}</TableCell>
                                                <TableCell>{header.value}</TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={2} align="center">
                                                No headers
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </TabPanel>
                </>
            )}
        </Box>
    )
}

export default RequestPanelResponse
