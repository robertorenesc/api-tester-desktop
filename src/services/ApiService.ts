import { ApiError, ApiErrorCode, type HttpMethod, type ApiResponse, type ApiResponseData } from '../types/api'

class ApiService {
    private readonly DEFAULT_TIMEOUT = 30000 // 30 seconds

    /**
     * Executes an HTTP request with timeout and proper error handling
     * @param method - HTTP method
     * @param url - Request URL
     * @param headers - Optional request headers
     * @param body - Optional request body (string)
     * @param timeout - Request timeout in milliseconds (default: 30000)
     * @returns Promise resolving to ApiResponse
     * @throws ApiError with specific error codes
     */
    async executeRequest(
        method: HttpMethod,
        url: string,
        headers?: Record<string, string>,
        body?: string,
        timeout = this.DEFAULT_TIMEOUT
    ): Promise<ApiResponse> {
        // Validate URL
        if (!this.isValidUrl(url)) {
            throw new ApiError(
                ApiErrorCode.CLIENT_ERROR,
                'Invalid URL format',
                400
            )
        }

        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), timeout)

        try {
            // Prepare headers - don't force Content-Type
            const requestHeaders: HeadersInit = { ...headers }

            // Only add Content-Type if body exists and no Content-Type is provided
            if (body && !requestHeaders['Content-Type'] && !requestHeaders['content-type']) {
                requestHeaders['Content-Type'] = 'application/json'
            }

            const options: RequestInit = {
                method,
                headers: requestHeaders,
                signal: controller.signal,
            }

            // Add body for methods that support it
            if (body && ['POST', 'PUT', 'PATCH'].includes(method)) {
                options.body = body
            }

            const response = await fetch(url, options)

            clearTimeout(timeoutId)

            // Extract response headers
            const responseHeaders: Record<string, string> = {}
            response.headers.forEach((value, key) => {
                responseHeaders[key] = value
            })

            // Parse response data safely
            const data = await this.parseResponseData(response)

            // Handle HTTP errors
            if (!response.ok) {
                const errorCode = response.status >= 500
                    ? ApiErrorCode.SERVER_ERROR
                    : ApiErrorCode.CLIENT_ERROR

                throw new ApiError(
                    errorCode,
                    `HTTP ${response.status}: ${response.statusText}`,
                    response.status
                )
            }

            return {
                status: response.status,
                statusText: response.statusText,
                headers: responseHeaders,
                data,
            }
        } catch (error) {
            clearTimeout(timeoutId)

            // Handle known error types
            if (error instanceof ApiError) {
                throw error
            }

            // Handle abort/timeout
            if (error instanceof Error && error.name === 'AbortError') {
                throw new ApiError(
                    ApiErrorCode.TIMEOUT,
                    `Request timeout after ${timeout}ms`,
                    408,
                    error
                )
            }

            // Handle network errors (CORS, DNS, etc.)
            if (error instanceof TypeError) {
                throw new ApiError(
                    ApiErrorCode.NETWORK_ERROR,
                    'Network request failed. Please check your connection.',
                    0,
                    error
                )
            }

            // Handle unexpected errors
            throw new ApiError(
                ApiErrorCode.UNKNOWN,
                'An unexpected error occurred',
                0,
                error instanceof Error ? error : undefined
            )
        }
    }

    /**
     * Safely parse response data based on content type
     */
    private async parseResponseData(response: Response): Promise<ApiResponseData> {
        const contentType = response.headers.get('content-type') || ''

        try {
            // Parse JSON responses
            if (contentType.includes('application/json')) {
                const text = await response.text()
                if (!text.trim()) {
                    return null
                }
                return JSON.parse(text) as Record<string, unknown>
            }

            // Return text for all other types
            return await response.text()
        } catch (error) {
            throw new ApiError(
                ApiErrorCode.PARSE_ERROR,
                'Failed to parse response data',
                response.status,
                error instanceof Error ? error : undefined
            )
        }
    }

    /**
     * Validate URL format
     */
    private isValidUrl(urlString: string): boolean {
        try {
            const url = new URL(urlString)
            return url.protocol === 'http:' || url.protocol === 'https:'
        } catch {
            return false
        }
    }
}

export const apiService = new ApiService()
