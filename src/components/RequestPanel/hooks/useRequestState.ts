import { useState, useMemo } from 'react'
import { type HttpMethod } from '../../../types/api'
import { validateHttpMethod } from '../../../utils/typeGuards'
import type { Parameter } from '../RequestPanelOptions/ParameterTable'
import type { RequestData } from '../../../types/storage'

/**
 * Custom hook to manage request state
 * Extracts state management logic from RequestPanel component
 */
export const useRequestState = (initialRequestData?: RequestData) => {
    const [method, setMethod] = useState<HttpMethod>(() =>
        validateHttpMethod(initialRequestData?.method, 'GET')
    )

    const [url, setUrl] = useState(initialRequestData?.url || '')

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

    // Memoize current request data
    const currentRequestData = useMemo((): RequestData => {
        const headersRecord: Record<string, string> = {}
        const parameters: Record<string, string> = {}
        const pathParameters: Record<string, string> = {}

        headers
            .filter(h => h.key.trim() !== '')
            .forEach(h => {
                headersRecord[h.key] = h.value
            })

        queryParams
            .filter(p => p.key.trim() !== '')
            .forEach(p => {
                parameters[p.key] = p.value
            })

        pathParams
            .filter(p => p.key.trim() !== '')
            .forEach(p => {
                pathParameters[p.key] = p.value
            })

        return {
            title: '', // Title is managed separately
            method,
            url,
            headers: headersRecord,
            parameters,
            pathParameters,
            body
        }
    }, [method, url, headers, queryParams, pathParams, body])

    return {
        state: {
            method,
            url,
            headers,
            queryParams,
            pathParams,
            body,
            currentRequestData
        },
        actions: {
            setMethod,
            setUrl,
            setHeaders,
            setQueryParams,
            setPathParams,
            setBody
        }
    }
}
