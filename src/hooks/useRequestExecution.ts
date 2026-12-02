import { useState, useCallback, useRef, useMemo } from 'react'
import { apiService } from '../services/ApiService'
import { ApiError, ApiErrorCode, type HttpMethod, type ApiResponse } from '../types/api'

interface UseRequestExecutionOptions {
    maxRetries?: number
    retryDelay?: number
    retryableErrors?: ApiErrorCode[]
}

const DEFAULT_OPTIONS: UseRequestExecutionOptions = {
    maxRetries: 0, // No retries by default
    retryDelay: 1000, // 1 second between retries
    retryableErrors: [ApiErrorCode.NETWORK_ERROR, ApiErrorCode.TIMEOUT]
}

export const useRequestExecution = (options: UseRequestExecutionOptions = {}) => {
    const [response, setResponse] = useState<ApiResponse | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<ApiError | null>(null)
    const [retryCount, setRetryCount] = useState(0)
    const abortControllerRef = useRef<AbortController | null>(null)

    const maxRetries = options.maxRetries ?? DEFAULT_OPTIONS.maxRetries ?? 0
    const retryDelay = options.retryDelay ?? DEFAULT_OPTIONS.retryDelay
    const retryableErrors = options.retryableErrors ?? DEFAULT_OPTIONS.retryableErrors
    // Key on the array contents so an inline array literal doesn't recreate executeRequest every render
    const retryableKey = retryableErrors?.join(',') ?? ''
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const stableRetryableErrors = useMemo(() => retryableErrors, [retryableKey])

    const executeRequest = useCallback(async (
        method: HttpMethod,
        url: string,
        headers?: Record<string, string>,
        body?: string
    ): Promise<ApiResponse | undefined> => {
      const run = async (attempt: number): Promise<ApiResponse | undefined> => {
        if (!url) return

        // Cancel previous request if still running
        if (abortControllerRef.current) {
            abortControllerRef.current.abort()
        }

        abortControllerRef.current = new AbortController()
        setIsLoading(true)
        setError(null)
        setRetryCount(attempt)

        try {
            const result = await apiService.executeRequest(method, url, headers, body)
            setResponse(result)
            setError(null)
            setRetryCount(0)
            return result
        } catch (err) {
            // Handle ApiError properly
            const apiError = err instanceof ApiError
                ? err
                : new ApiError(
                    ApiErrorCode.UNKNOWN,
                    err instanceof Error ? err.message : 'Request failed',
                    0
                )

            // Check if error is retryable and we haven't exceeded max retries
            const isRetryable = stableRetryableErrors?.includes(apiError.code) ?? false
            const canRetry = attempt < maxRetries && isRetryable

            if (canRetry) {
                // Wait before retrying
                await new Promise(resolve => setTimeout(resolve, retryDelay))

                // Retry the request
                return run(attempt + 1)
            }

            setError(apiError)

            // Create error response for UI
            const errorResponse: ApiResponse = {
                status: apiError.statusCode,
                statusText: apiError.code,
                headers: {},
                data: {
                    error: apiError.message,
                    code: apiError.code,
                    statusCode: apiError.statusCode,
                    retries: attempt
                },
            }

            setResponse(errorResponse)
            return errorResponse
        } finally {
            setIsLoading(false)
        }
      }
      return run(0)
    }, [maxRetries, retryDelay, stableRetryableErrors])

    const cancelRequest = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort()
            setIsLoading(false)
        }
    }, [])

    return {
        response,
        isLoading,
        error,
        retryCount,
        executeRequest,
        cancelRequest
    }
}
