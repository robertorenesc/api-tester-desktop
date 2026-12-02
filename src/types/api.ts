export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS'

export type ApiResponseData =
    | Record<string, unknown>
    | string
    | null

export interface ApiResponse {
    status: number
    statusText: string
    headers: Record<string, string>
    data: ApiResponseData
}

export const ApiErrorCode = {
    NETWORK_ERROR: 'NETWORK_ERROR',
    TIMEOUT: 'TIMEOUT',
    PARSE_ERROR: 'PARSE_ERROR',
    SERVER_ERROR: 'SERVER_ERROR',
    CLIENT_ERROR: 'CLIENT_ERROR',
    UNKNOWN: 'UNKNOWN'
} as const

export type ApiErrorCode = typeof ApiErrorCode[keyof typeof ApiErrorCode]

export class ApiError extends Error {
    readonly code: ApiErrorCode
    readonly statusCode: number
    readonly originalError?: Error

    constructor(
        code: ApiErrorCode,
        message: string,
        statusCode: number = 0,
        originalError?: Error
    ) {
        super(message)
        this.name = 'ApiError'
        this.code = code
        this.statusCode = statusCode
        this.originalError = originalError

        // Maintains proper stack trace for where our error was thrown (only available on V8)
        const errorConstructor = Error as {
            captureStackTrace?: (target: object, constructor: abstract new (...args: never[]) => unknown) => void
        }
        if (errorConstructor.captureStackTrace) {
            errorConstructor.captureStackTrace(this, ApiError)
        }
    }

    toJSON() {
        return {
            name: this.name,
            code: this.code,
            message: this.message,
            statusCode: this.statusCode
        }
    }
}
