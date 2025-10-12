import { useEffect, useRef } from 'react'
import { UrlService } from '../../../services/UrlService'
import type { Parameter } from '../RequestPanelOptions/ParameterTable'

/**
 * Custom hook to synchronize URL with query and path parameters
 * Handles bidirectional sync between URL string and parameter arrays
 */
export const useUrlSync = (
    url: string,
    queryParams: Parameter[],
    pathParams: Parameter[],
    setQueryParams: (params: Parameter[]) => void,
    setPathParams: (params: Parameter[]) => void,
    isLoadingInitialData: boolean
) => {
    const queryParamsRef = useRef(queryParams)
    const pathParamsRef = useRef(pathParams)

    // Keep refs in sync
    useEffect(() => {
        queryParamsRef.current = queryParams
    }, [queryParams])

    useEffect(() => {
        pathParamsRef.current = pathParams
    }, [pathParams])

    // Sync query params when URL changes externally
    useEffect(() => {
        if (url && !isLoadingInitialData) {
            const params = UrlService.parseQueryParams(url)
            const currentValidParams = queryParamsRef.current.filter(p => p.key.trim() !== '')
            const newValidParams = params.filter(p => p.key.trim() !== '')

            if (!UrlService.areParametersEqual(currentValidParams, newValidParams)) {
                setQueryParams(params)
            }
        }
    }, [url, isLoadingInitialData, setQueryParams])

    // Sync path params when URL changes
    useEffect(() => {
        if (url && !isLoadingInitialData) {
            const params = UrlService.parsePathParams(url, pathParamsRef.current)
            const currentValidParams = pathParamsRef.current.filter(p => p.key.trim() !== '')
            const newValidParams = params.filter(p => p.key.trim() !== '')

            const currentKeys = currentValidParams.map(p => p.key).sort().join(',')
            const newKeys = newValidParams.map(p => p.key).sort().join(',')

            if (currentKeys !== newKeys) {
                setPathParams(params)
            }
        }
    }, [url, isLoadingInitialData, setPathParams])
}
