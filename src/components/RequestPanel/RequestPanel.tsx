import { useState, useEffect } from 'react'
import { Box } from '@mui/material'
import RequestPanelHeader from './RequestPanelHeader'
import RequestPanelURL from './RequestPanelURL'
import RequestPanelOptions from './RequestPanelOptions/RequestPanelOptions'
import RequestPanelResponse from './RequestPanelResponse/RequestPanelResponse'
import SaveToCollectionDialog from '../SaveToCollectionDialog/SaveToCollectionDialog'
import { apiService, type HttpMethod, type ApiResponse } from '../../services/ApiService'
import type { Parameter } from './RequestPanelOptions/ParameterTable'
import type { RequestData } from '../../types/storage'

interface RequestPanelProps {
    name: string
    onNameChange: (name: string) => void
    initialRequestData?: RequestData
}

const RequestPanel = ({ name, onNameChange, initialRequestData }: RequestPanelProps) => {
    const [method, setMethod] = useState<HttpMethod>(initialRequestData?.method as HttpMethod || 'GET')
    const [url, setUrl] = useState(initialRequestData?.url || '')
    const [response, setResponse] = useState<ApiResponse | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [saveDialogOpen, setSaveDialogOpen] = useState(false)
    const [isUrlValid, setIsUrlValid] = useState(false)
    const [headers, setHeaders] = useState<Parameter[]>(() => {
        if (initialRequestData?.headers) {
            return Object.entries(initialRequestData.headers).map(([key, value]) => ({
                id: crypto.randomUUID(),
                key,
                value
            })).concat([{ id: crypto.randomUUID(), key: '', value: '' }])
        }
        return [{ id: crypto.randomUUID(), key: '', value: '' }]
    })
    const [queryParams, setQueryParams] = useState<Parameter[]>(() => {
        if (initialRequestData?.parameters) {
            return Object.entries(initialRequestData.parameters).map(([key, value]) => ({
                id: crypto.randomUUID(),
                key,
                value
            })).concat([{ id: crypto.randomUUID(), key: '', value: '' }])
        }
        return [{ id: crypto.randomUUID(), key: '', value: '' }]
    })
    const [pathParams, setPathParams] = useState<Parameter[]>([
        { id: crypto.randomUUID(), key: '', value: '' }
    ])
    const [body, setBody] = useState(initialRequestData?.body || '')

    // Parse URL to extract query params
    const parseUrlParams = (urlString: string) => {
        try {
            const urlObj = new URL(urlString)
            const params: Parameter[] = []
            urlObj.searchParams.forEach((value, key) => {
                params.push({ id: crypto.randomUUID(), key, value })
            })
            // Add empty row if needed
            if (params.length === 0 || params[params.length - 1].key || params[params.length - 1].value) {
                params.push({ id: crypto.randomUUID(), key: '', value: '' })
            }
            return params
        } catch {
            return [{ id: crypto.randomUUID(), key: '', value: '' }]
        }
    }

    // Build URL with query params
    const buildUrlWithParams = (baseUrl: string, params: Parameter[]) => {
        try {
            // Remove empty params
            const validParams = params.filter(p => p.key.trim() !== '')

            if (validParams.length === 0) {
                // Return URL without query params
                const urlObj = new URL(baseUrl)
                return `${urlObj.origin}${urlObj.pathname}`
            }

            const urlObj = new URL(baseUrl)
            urlObj.search = '' // Clear existing params
            validParams.forEach(param => {
                if (param.key.trim()) {
                    urlObj.searchParams.set(param.key, param.value)
                }
            })
            return urlObj.toString()
        } catch {
            return baseUrl
        }
    }

    // Parse path parameters from URL (e.g., :paramName)
    const parsePathParams = (urlString: string) => {
        const pathParamRegex = /:([a-zA-Z_][a-zA-Z0-9_]*)/g
        const params: Parameter[] = []
        let match

        while ((match = pathParamRegex.exec(urlString)) !== null) {
            const paramName = match[1]
            // Check if this param already exists in the current pathParams
            const existingParam = pathParams.find(p => p.key === paramName)
            params.push({
                id: crypto.randomUUID(),
                key: paramName,
                value: existingParam?.value || '',
            })
        }

        // Add empty row if needed
        if (params.length === 0 || params[params.length - 1].key || params[params.length - 1].value) {
            params.push({ id: crypto.randomUUID(), key: '', value: '' })
        }

        return params
    }

    // Replace path parameters in URL for actual request
    const replacePathParams = (urlString: string, params: Parameter[]) => {
        let result = urlString
        const validParams = params.filter(p => p.key.trim() !== '')

        validParams.forEach(param => {
            const regex = new RegExp(`:${param.key}\\b`, 'g')
            result = result.replace(regex, param.value || `:${param.key}`)
        })

        return result
    }

    // Sync query params when URL changes externally
    useEffect(() => {
        if (url) {
            const params = parseUrlParams(url)
            // Only update if different to avoid infinite loop
            const currentValidParams = queryParams.filter(p => p.key.trim() !== '')
            const newValidParams = params.filter(p => p.key.trim() !== '')

            if (JSON.stringify(currentValidParams) !== JSON.stringify(newValidParams)) {
                setQueryParams(params)
            }
        }
    }, [url])

    // Sync path params when URL changes
    useEffect(() => {
        if (url) {
            const params = parsePathParams(url)
            const currentValidParams = pathParams.filter(p => p.key.trim() !== '')
            const newValidParams = params.filter(p => p.key.trim() !== '')

            // Compare by keys to see if we need to update
            const currentKeys = currentValidParams.map(p => p.key).sort().join(',')
            const newKeys = newValidParams.map(p => p.key).sort().join(',')

            if (currentKeys !== newKeys) {
                setPathParams(params)
            }
        }
    }, [url])

    // Validate URL
    const validateUrl = (urlString: string) => {
        if (!urlString) {
            setIsUrlValid(false)
            return false
        }

        try {
            const urlObj = new URL(urlString)
            if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
                setIsUrlValid(false)
                return false
            }
            setIsUrlValid(true)
            return true
        } catch {
            setIsUrlValid(false)
            return false
        }
    }

    // Validate URL whenever it changes
    useEffect(() => {
        validateUrl(url)
    }, [url])

    // Update URL when query params change
    const handleQueryParamsChange = (params: Parameter[]) => {
        setQueryParams(params)
        if (url) {
            const newUrl = buildUrlWithParams(url, params)
            if (newUrl !== url) {
                setUrl(newUrl)
            }
        }
    }

    const handleSendRequest = async () => {
        if (!url) return

        // Replace path parameters with actual values
        const finalUrl = replacePathParams(url, pathParams)

        setIsLoading(true)
        try {
            const result = await apiService.executeRequest(method, finalUrl)
            setResponse(result)
        } catch (error) {
            console.error('Request failed:', error)
            setResponse({
                status: 0,
                statusText: 'Error',
                headers: {},
                data: { error: error instanceof Error ? error.message : 'Request failed' },
            })
        } finally {
            setIsLoading(false)
        }
    }

    const handleSaveRequest = () => {
        setSaveDialogOpen(true)
    }

    // Get current request data for saving
    const getCurrentRequestData = (): RequestData => {
        // Convert to Record format
        const headersRecord: Record<string, string> = {}
        const parameters: Record<string, string> = {}

        // Get headers
        headers
            .filter(h => h.key.trim() !== '')
            .forEach(h => {
                headersRecord[h.key] = h.value
            })

        // Get query params
        queryParams
            .filter(p => p.key.trim() !== '')
            .forEach(p => {
                parameters[p.key] = p.value
            })

        return {
            title: name,
            method,
            url,
            headers: headersRecord,
            parameters,
            body
        }
    }

    return (
        <Box sx={{ p: 2 }}>
            <RequestPanelHeader
                name={name}
                onNameChange={onNameChange}
                onSave={handleSaveRequest}
                canSave={isUrlValid && !!url}
            />
            <Box sx={{ mb: 3 }}>
                <RequestPanelURL
                    method={method}
                    url={url}
                    onMethodChange={setMethod}
                    onUrlChange={setUrl}
                    onSend={handleSendRequest}
                    isLoading={isLoading}
                />
            </Box>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'stretch' }}>
                <Box
                    sx={{
                        flex: 1,
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1,
                        display: 'flex',
                        flexDirection: 'column'
                    }}
                >
                    <RequestPanelOptions
                        headers={headers}
                        queryParams={queryParams}
                        pathParams={pathParams}
                        body={body}
                        onHeadersChange={setHeaders}
                        onQueryParamsChange={handleQueryParamsChange}
                        onPathParamsChange={setPathParams}
                        onBodyChange={setBody}
                    />
                </Box>
                <Box
                    sx={{
                        flex: 1,
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1,
                        display: 'flex',
                        flexDirection: 'column'
                    }}
                >
                    <RequestPanelResponse response={response} isLoading={isLoading} />
                </Box>
            </Box>

            <SaveToCollectionDialog
                open={saveDialogOpen}
                onClose={() => setSaveDialogOpen(false)}
                requestData={getCurrentRequestData()}
                requestName={name}
            />
        </Box>
    )
}

export default RequestPanel
