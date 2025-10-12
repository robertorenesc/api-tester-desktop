import type { Parameter } from '../components/RequestPanel/RequestPanelOptions/ParameterTable'

export class UrlService {
    /**
     * Parse query parameters from a URL string
     */
    static parseQueryParams(urlString: string): Parameter[] {
        try {
            const urlObj = new URL(urlString)
            const params: Parameter[] = []

            urlObj.searchParams.forEach((value, key) => {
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

            return urlObj.toString()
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
