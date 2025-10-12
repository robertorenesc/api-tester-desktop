import type { HttpMethod } from '../types/api'

const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'] as const

export function isHttpMethod(value: unknown): value is HttpMethod {
    return typeof value === 'string' && HTTP_METHODS.includes(value as HttpMethod)
}

export function validateHttpMethod(value: unknown, defaultValue: HttpMethod = 'GET'): HttpMethod {
    return isHttpMethod(value) ? value : defaultValue
}
