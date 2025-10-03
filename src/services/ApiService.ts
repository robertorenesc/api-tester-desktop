export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS'

export interface ApiResponse {
    status: number
    statusText: string
    headers: Record<string, string>
    data: any
}

class ApiService {
    async executeRequest(
        method: HttpMethod,
        url: string,
        headers?: Record<string, string>,
        body?: any
    ): Promise<ApiResponse> {
        try {
            const requestHeaders: HeadersInit = {
                'Content-Type': 'application/json',
                ...headers,
            }

            const options: RequestInit = {
                method,
                headers: requestHeaders,
            }

            // Add body for methods that support it
            if (body && ['POST', 'PUT', 'PATCH'].includes(method)) {
                options.body = typeof body === 'string' ? body : JSON.stringify(body)
            }

            const response = await fetch(url, options)

            // Extract response headers
            const responseHeaders: Record<string, string> = {}
            response.headers.forEach((value, key) => {
                responseHeaders[key] = value
            })

            // Try to parse response as JSON, fallback to text
            let data: any
            const contentType = response.headers.get('content-type')
            if (contentType && contentType.includes('application/json')) {
                data = await response.json()
            } else {
                data = await response.text()
            }

            return {
                status: response.status,
                statusText: response.statusText,
                headers: responseHeaders,
                data,
            }
        } catch (error) {
            throw new Error(`Request failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
        }
    }
}

export const apiService = new ApiService()
