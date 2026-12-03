import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { Box } from '@mui/material'
import RequestPanelHeader from './RequestPanelHeader'
import RequestPanelURL from './RequestPanelURL'
import RequestPanelOptions from './RequestPanelOptions/RequestPanelOptions'
import RequestPanelResponse from './RequestPanelResponse/RequestPanelResponse'
import SaveToCollectionDialog from '../SaveToCollectionDialog/SaveToCollectionDialog'
import { type HttpMethod } from '../../types/api'
import { UrlService } from '../../services/UrlService'
import { useRequestExecution } from '../../hooks/useRequestExecution'
import { validateHttpMethod } from '../../utils/typeGuards'
import type { Parameter } from './RequestPanelOptions/ParameterTable'
import type { BodyType, RequestData } from '../../types/storage'
import { defaultContentType, resolveBodyType } from '../../utils/body'
import { HEADER_HEIGHT, TAB_HEIGHT } from '../../theme'
import { useAppData } from '../../contexts/AppDataContext'
import { hasVariables, substituteVariables } from '../../utils/variables'
import { ValidationService } from '../../utils/validation'

interface RequestPanelProps {
    name: string
    onNameChange: (name: string) => void
    initialRequestData?: RequestData
    onStateChange?: (state: RequestData) => void
    /** Called when a curl command is pasted into the URL field */
    onImportCurl?: (command: string) => void
}

const RequestPanel = ({ name, onNameChange, initialRequestData, onStateChange, onImportCurl }: RequestPanelProps) => {
    // Validate and set initial method using type guard
    const [method, setMethod] = useState<HttpMethod>(() =>
        validateHttpMethod(initialRequestData?.method, 'GET')
    )

    const [url, setUrl] = useState(initialRequestData?.url || '')
    const [saveDialogOpen, setSaveDialogOpen] = useState(false)
    const { activeEnvironment } = useAppData()

    // Use custom hook for request execution
    const { response, isLoading, executeRequest } = useRequestExecution()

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
    const [bodyType, setBodyType] = useState<BodyType>(() =>
        resolveBodyType(initialRequestData?.body || '', initialRequestData?.bodyType)
    )

    // Use refs to track current values without causing re-renders
    const queryParamsRef = useRef(queryParams)
    const pathParamsRef = useRef(pathParams)
    const isLoadingInitialDataRef = useRef(false)

    // Update state when initialRequestData changes (when switching between saved requests)
    useEffect(() => {
        if (initialRequestData) {
            isLoadingInitialDataRef.current = true

            setMethod(validateHttpMethod(initialRequestData.method, 'GET'))
            setUrl(initialRequestData.url || '')
            setBody(initialRequestData.body || '')
            setBodyType(resolveBodyType(initialRequestData.body || '', initialRequestData.bodyType))

            // Update headers
            if (initialRequestData.headers && Object.keys(initialRequestData.headers).length > 0) {
                const headersArray = Object.entries(initialRequestData.headers).map(([key, value]) => ({
                    id: crypto.randomUUID(),
                    key,
                    value
                })).concat([{ id: crypto.randomUUID(), key: '', value: '' }])
                setHeaders(headersArray)
            } else {
                setHeaders([{ id: crypto.randomUUID(), key: '', value: '' }])
            }

            // Update query params
            if (initialRequestData.parameters && Object.keys(initialRequestData.parameters).length > 0) {
                const paramsArray = Object.entries(initialRequestData.parameters).map(([key, value]) => ({
                    id: crypto.randomUUID(),
                    key,
                    value
                })).concat([{ id: crypto.randomUUID(), key: '', value: '' }])
                setQueryParams(paramsArray)
            } else {
                setQueryParams([{ id: crypto.randomUUID(), key: '', value: '' }])
            }

            // Parse path params from URL and merge with saved values
            if (initialRequestData.url) {
                const pathParamsFromUrl = UrlService.parsePathParams(initialRequestData.url)
                // Merge with saved path param values
                const savedPathParams = initialRequestData.pathParameters || {}
                const mergedPathParams = pathParamsFromUrl.map(param => {
                    if (param.key && savedPathParams[param.key]) {
                        return { ...param, value: savedPathParams[param.key] }
                    }
                    return param
                })
                setPathParams(mergedPathParams)
            }

            // Allow URL sync effects to run again after a brief delay
            setTimeout(() => {
                isLoadingInitialDataRef.current = false
            }, 100)
        }
    }, [initialRequestData])

    useEffect(() => {
        queryParamsRef.current = queryParams
    }, [queryParams])

    useEffect(() => {
        pathParamsRef.current = pathParams
    }, [pathParams])

    // Sync query params when URL changes externally (but not during initial data load)
    useEffect(() => {
        if (url && !isLoadingInitialDataRef.current) {
            const params = UrlService.parseQueryParams(url)
            const currentValidParams = queryParamsRef.current.filter(p => p.key.trim() !== '')
            const newValidParams = params.filter(p => p.key.trim() !== '')

            if (!UrlService.areParametersEqual(currentValidParams, newValidParams)) {
                setQueryParams(params)
            }
        }
    }, [url])

    // Sync path params when URL changes (but not during initial data load)
    useEffect(() => {
        if (url && !isLoadingInitialDataRef.current) {
            const params = UrlService.parsePathParams(url, pathParamsRef.current)
            const currentValidParams = pathParamsRef.current.filter(p => p.key.trim() !== '')
            const newValidParams = params.filter(p => p.key.trim() !== '')

            // Compare by keys to see if we need to update
            const currentKeys = currentValidParams.map(p => p.key).sort().join(',')
            const newKeys = newValidParams.map(p => p.key).sort().join(',')

            if (currentKeys !== newKeys) {
                setPathParams(params)
            }
        }
    }, [url])

    // The URL that will be sent: path parameters, then {{variables}} of the selected environment
    const resolvedUrl = useMemo(
        () => substituteVariables(UrlService.replacePathParams(url, pathParams), activeEnvironment?.variables),
        [url, pathParams, activeEnvironment]
    )

    const urlError = useMemo(() => {
        if (!url) return ''
        if (resolvedUrl.missing.length > 0) {
            const names = resolvedUrl.missing.map(name => `{{${name}}}`).join(', ')
            return activeEnvironment
                ? `Not defined in "${activeEnvironment.name}": ${names}`
                : `Select an environment to use ${names}`
        }
        return ValidationService.validateUrl(resolvedUrl.value).error ?? ''
    }, [url, resolvedUrl, activeEnvironment])
    const isUrlValid = !!url && !urlError

    // Update URL when query params change
    const handleQueryParamsChange = useCallback((params: Parameter[]) => {
        setQueryParams(params)
        if (url) {
            const newUrl = UrlService.buildUrlWithParams(url, params)
            if (newUrl !== url) {
                setUrl(newUrl)
            }
        }
    }, [url])

    const handleSendRequest = useCallback(async () => {
        if (!isUrlValid) return
        const finalUrl = resolvedUrl.value

        // Build headers record
        const headersRecord: Record<string, string> = {}
        headers
            .filter(h => h.key.trim() !== '')
            .forEach(h => {
                headersRecord[h.key] = h.value
            })

        // Default the Content-Type from the body type unless the user set one
        const sendBody = bodyType !== 'none' && body ? body : undefined
        const contentType = defaultContentType(bodyType)
        const hasContentType = Object.keys(headersRecord).some(k => k.toLowerCase() === 'content-type')
        if (sendBody && contentType && !hasContentType) {
            headersRecord['Content-Type'] = contentType
        }

        await executeRequest(method, finalUrl, headersRecord, sendBody)
    }, [isUrlValid, resolvedUrl, headers, method, body, bodyType, executeRequest])

    const handleSaveRequest = useCallback(() => {
        setSaveDialogOpen(true)
    }, [])

    // Memoize current request data to prevent unnecessary recalculations
    const currentRequestData = useMemo((): RequestData => {
        // Convert to Record format
        const headersRecord: Record<string, string> = {}
        const parameters: Record<string, string> = {}
        const pathParameters: Record<string, string> = {}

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

        // Get path params
        pathParams
            .filter(p => p.key.trim() !== '')
            .forEach(p => {
                pathParameters[p.key] = p.value
            })

        return {
            title: name,
            method,
            url,
            headers: headersRecord,
            parameters,
            pathParameters,
            body,
            bodyType
        }
    }, [name, method, url, headers, queryParams, pathParams, body, bodyType])

    // Get current request data for saving - use memoized value
    const getCurrentRequestData = useCallback((): RequestData => {
        return currentRequestData
    }, [currentRequestData])

    // Notify parent of state changes
    useEffect(() => {
        if (onStateChange && !isLoadingInitialDataRef.current) {
            onStateChange(currentRequestData)
        }
    }, [currentRequestData, onStateChange])

    return (
        <Box sx={{ p: 2 }}>
            <RequestPanelHeader
                name={name}
                onNameChange={onNameChange}
                onSave={handleSaveRequest}
                // A request may be saved with variables the current environment doesn't define
                canSave={isUrlValid || (!!url && resolvedUrl.missing.length > 0)}
            />
            <Box sx={{ mb: 3 }}>
                <RequestPanelURL
                    method={method}
                    url={url}
                    onMethodChange={setMethod}
                    onUrlChange={setUrl}
                    onSend={handleSendRequest}
                    isLoading={isLoading}
                    urlError={urlError}
                    resolvedUrl={hasVariables(url) && !urlError ? `Sends to ${resolvedUrl.value}` : undefined}
                    onPasteCurl={onImportCurl}
                />
            </Box>
            <Box
                sx={{
                    display: 'flex',
                    gap: 2,
                    alignItems: 'stretch',
                    // header + request tabs + name + URL bar + margins
                    height: `calc(100vh - ${HEADER_HEIGHT + TAB_HEIGHT + 168}px)`,
                    minHeight: '400px'
                }}
            >
                <Box
                    sx={{
                        flex: 1,
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                        minWidth: 0,
                        maxWidth: 550
                    }}
                >
                    <RequestPanelOptions
                        headers={headers}
                        queryParams={queryParams}
                        pathParams={pathParams}
                        body={body}
                        bodyType={bodyType}
                        onHeadersChange={setHeaders}
                        onQueryParamsChange={handleQueryParamsChange}
                        onPathParamsChange={setPathParams}
                        onBodyChange={setBody}
                        onBodyTypeChange={setBodyType}
                    />
                </Box>
                <Box
                    sx={{
                        flex: 1,
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                        // flex items default to min-width: auto, so a long response line would
                        // widen the panel (and the window) instead of wrapping
                        minWidth: 0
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
