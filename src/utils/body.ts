import type { BodyType } from '../types/storage'

/**
 * Body type of a request. Saved requests from before `bodyType` existed only have `body`:
 * JSON stays JSON, and any other non-empty body is shown as text instead of being hidden.
 */
export const resolveBodyType = (body: string, bodyType?: BodyType): BodyType => {
    if (bodyType) return bodyType
    if (!body) return 'none'
    try {
        JSON.parse(body)
        return 'json'
    } catch {
        return 'text'
    }
}

/** Content-Type sent when the user hasn't set one. */
export const defaultContentType = (bodyType: BodyType): string | undefined => {
    switch (bodyType) {
        case 'json': return 'application/json'
        case 'form-urlencoded': return 'application/x-www-form-urlencoded'
        case 'text': return 'text/plain'
        default: return undefined
    }
}

/** True when `body` looks like `key=value&key2=value2` (every pair has a key and `=`). */
export const isFormUrlEncoded = (body: string): boolean => {
    if (!body) return false
    return body.split('&').every(pair => {
        const eq = pair.indexOf('=')
        if (eq <= 0) return false
        try {
            decodeURIComponent(pair.replace(/\+/g, ' '))
            return true
        } catch {
            return false
        }
    })
}

/** `a=1&b=2` -> [['a','1'],['b','2']] (form decoding: `+` is a space). */
export const parseFormBody = (body: string): [string, string][] =>
    body ? Array.from(new URLSearchParams(body).entries()) : []

/** Inverse of parseFormBody; rows with an empty key are skipped. */
export const serializeFormBody = (pairs: [string, string][]): string => {
    const params = new URLSearchParams()
    pairs.filter(([key]) => key.trim() !== '').forEach(([key, value]) => params.append(key, value))
    return params.toString()
}
