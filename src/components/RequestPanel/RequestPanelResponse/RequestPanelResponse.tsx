import { useState, useEffect } from 'react'
import { Box, Tabs, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography, CircularProgress } from '@mui/material'
import CodeMirror from '@uiw/react-codemirror'
import { json } from '@codemirror/lang-json'
import { html } from '@codemirror/lang-html'
import { xml } from '@codemirror/lang-xml'
import { EditorView } from '@codemirror/view'
import { search, highlightSelectionMatches } from '@codemirror/search'
import type { ApiResponse } from '../../../types/api'
import { FormatterService, type ContentType } from '../../../services/FormatterService'

interface TabPanelProps {
    children?: React.ReactNode
    index: number
    value: number
}

const TabPanel = ({ children, value, index }: TabPanelProps) => {
    return (
        <div role="tabpanel" hidden={value !== index} style={{ display: value === index ? 'flex' : 'none', flex: 1, overflow: 'hidden' }}>
            {value === index && <Box sx={{ p: 3, width: '100%', height: '100%', overflow: 'auto' }}>{children}</Box>}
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
    const [contentType, setContentType] = useState<ContentType>('json')

    useEffect(() => {
        if (response) {
            // Determine content type from headers using FormatterService
            const contentTypeHeader = response.headers['content-type'] || response.headers['Content-Type'] || ''
            const detectedType = FormatterService.detectContentType(contentTypeHeader)
            setContentType(detectedType)

            // Format response body based on content type
            let body: string
            if (typeof response.data === 'string') {
                // Use FormatterService to format the content
                body = FormatterService.format(response.data, detectedType)
            } else {
                // If it's an object, stringify and format as JSON
                body = JSON.stringify(response.data, null, 2)
                setContentType('json')
            }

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

    // Get appropriate language extension based on content type
    const getLanguageExtension = () => {
        const extensions = []

        // Add language-specific highlighting
        switch (contentType) {
            case 'json':
                extensions.push(json())
                break
            case 'html':
                extensions.push(html())
                break
            case 'xml':
                extensions.push(xml())
                break
            case 'text':
            default:
                break
        }

        // Add search functionality
        extensions.push(search({ top: true }))
        extensions.push(highlightSelectionMatches())

        return extensions
    }

    return (
        <Box
            component="section"
            aria-label="Response"
            aria-busy={isLoading}
            sx={{
                p: 2,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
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
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <>
                    <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                        <Tabs value={tabValue} onChange={handleTabChange} aria-label="Response">
                            <Tab label="Body" />
                            <Tab label="Headers" />
                        </Tabs>
                    </Box>
                    <TabPanel value={tabValue} index={0}>
                        <Box
                            sx={{
                                border: 1,
                                borderColor: 'divider',
                                borderRadius: 1,
                                width: '100%',
                                height: '100%',
                                overflow: 'auto',
                                '& .cm-editor': {
                                    height: '100%',
                                },
                                '& .cm-scroller': {
                                    overflow: 'auto',
                                }
                            }}
                        >
                            <CodeMirror
                                value={responseBody}
                                height="100%"
                                extensions={[
                                    ...getLanguageExtension(),
                                    EditorView.editable.of(false),
                                    // Wrap long lines (e.g. a long JSON string) instead of scrolling sideways
                                    EditorView.lineWrapping
                                ]}
                                editable={false}
                                readOnly={true}
                                basicSetup={{
                                    lineNumbers: true,
                                    foldGutter: true,
                                    highlightActiveLine: false,
                                    highlightActiveLineGutter: false,
                                }}
                                style={{
                                    fontSize: '11.27px',
                                    fontFamily: 'monospace',
                                    height: '100%',
                                    width: '100%',
                                }}
                            />
                        </Box>
                    </TabPanel>
                    <TabPanel value={tabValue} index={1}>
                        <TableContainer
                            component={Paper}
                            variant="outlined"
                            sx={{
                                height: '100%',
                                overflow: 'auto'
                            }}
                        >
                            <Table size="small" stickyHeader>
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
                                                <TableCell sx={{ wordBreak: 'break-word' }}>{header.value}</TableCell>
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
