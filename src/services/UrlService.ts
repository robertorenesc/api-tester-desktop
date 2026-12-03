import type { Parameter } from '../components/RequestPanel/RequestPanelOptions/ParameterTable'

/** URLSearchParams percent-encodes braces; keep `{{variables}}` readable (and substitutable) */
const restoreVariableBraces = (url: string) => url.replace(/%7B%7B/gi, '{{').replace(/%7D%7D/gi, '}}')

/** Splits a URL that `new URL()` can't parse, such as `{{baseUrl}}/users?id=1#top` */
const splitUrl = (url: string) => {
    const hashAt = url.indexOf('#')
    const beforeHash = hashAt === -1 ? url : url.slice(0, hashAt)
    const hash = hashAt === -1 ? '' : url.slice(hashAt)
    const queryAt = beforeHash.indexOf('?')
    return queryAt === -1
        ? { base: beforeHash, query: '', hash }
        : { base: beforeHash.slice(0, queryAt), query: beforeHash.slice(queryAt + 1), hash }
}

export class UrlService {
    /**
     * Parse query parameters from a URL string
     */
    static parseQueryParams(urlString: string): Parameter[] {
        try {
            const searchParams = URL.canParse(urlString)
                ? new URL(urlString).searchParams
                // A URL with variables (`{{baseUrl}}/users?page=1`) isn't parseable until sent
                : new URLSearchParams(splitUrl(urlString).query)
            const params: Parameter[] = []

            searchParams.forEach((value, key) => {
                params.push({ id: crypto.randomUUID(), key, value })
            })

            // Always ensure there's an empty row at the end
            if (params.length === 0 || params[params.length - 1].key || params[params.length - 1].value) {
                params.push({ id: crypto.randomUUID(), key: '', value: '' })
            }

            return params
        } catch {
            return [{ id: crypto.randomUUID(), key: '', value: '' }]
        }
    }

    /**
     * Build a URL with query parameters
     */
    static buildUrlWithParams(baseUrl: string, params: Parameter[]): string {
        try {
            const validParams = params.filter(p => p.key.trim() !== '')

            if (!URL.canParse(baseUrl)) {
                // A URL with variables: rebuild the query string by hand, keep the rest as typed
                const { base, hash } = splitUrl(baseUrl)
                const searchParams = new URLSearchParams()
                validParams.forEach(param => searchParams.set(param.key, param.value))
                const query = searchParams.toString()
                return restoreVariableBraces(`${base}${query ? `?${query}` : ''}${hash}`)
            }

            if (validParams.length === 0) {
                const urlObj = new URL(baseUrl)
                return `${urlObj.origin}${urlObj.pathname}`
            }

            const urlObj = new URL(baseUrl)
            urlObj.search = ''

            validParams.forEach(param => {
                if (param.key.trim()) {
                    urlObj.searchParams.set(param.key, param.value)
                }
            })

            return restoreVariableBraces(urlObj.toString())
        } catch {
            return baseUrl
        }
    }

    /**
     * Parse path parameters from URL (e.g., :userId)
     */
    static parsePathParams(urlString: string, existingParams: Parameter[] = []): Parameter[] {
        const pathParamRegex = /:([a-zA-Z_][a-zA-Z0-9_]*)/g
        const params: Parameter[] = []
        let match

        while ((match = pathParamRegex.exec(urlString)) !== null) {
            const paramName = match[1]
            const existingParam = existingParams.find(p => p.key === paramName)
            params.push({
                id: crypto.randomUUID(),
                key: paramName,
                value: existingParam?.value || '',
            })
        }

        if (params.length === 0 || params[params.length - 1].key || params[params.length - 1].value) {
            params.push({ id: crypto.randomUUID(), key: '', value: '' })
        }

        return params
    }

    /**
     * Replace path parameters in URL with actual values
     */
    static replacePathParams(urlString: string, params: Parameter[]): string {
        let result = urlString
        const validParams = params.filter(p => p.key.trim() !== '')

        validParams.forEach(param => {
            const regex = new RegExp(`:${param.key}\\b`, 'g')
            result = result.replace(regex, param.value || `:${param.key}`)
        })

        return result
    }

    /**
     * Validate if a string is a valid HTTP/HTTPS URL
     */
    static validateUrl(urlString: string): boolean {
        if (!urlString) return false

        try {
            const urlObj = new URL(urlString)
            return urlObj.protocol === 'http:' || urlObj.protocol === 'https:'
        } catch {
            return false
        }
    }

    /**
     * Compare two parameter arrays for equality (ignoring IDs)
     */
    static areParametersEqual(a: Parameter[], b: Parameter[]): boolean {
        if (a.length !== b.length) return false

        return a.every((paramA, index) => {
            const paramB = b[index]
            return paramA.key === paramB.key && paramA.value === paramB.value
        })
    }
}
