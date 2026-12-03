import { describe, expect, it } from 'vitest'
import { UrlService } from './UrlService'
import type { Parameter } from '../components/RequestPanel/RequestPanelOptions/ParameterTable'

const rows = (entries: Record<string, string>): Parameter[] =>
    Object.entries(entries).map(([key, value]) => ({ id: key, key, value }))
const pairs = (params: Parameter[]) => params.filter(p => p.key).map(p => [p.key, p.value])

describe('UrlService with {{variables}}', () => {
    it('reads the query of a URL that starts with a variable', () => {
        expect(pairs(UrlService.parseQueryParams('{{baseUrl}}/users?page=2&token={{token}}#top')))
            .toEqual([['page', '2'], ['token', '{{token}}']])
    })

    it('rebuilds the query of a URL that starts with a variable', () => {
        expect(UrlService.buildUrlWithParams('{{baseUrl}}/users?old=1#top', rows({ page: '2', token: '{{token}}' })))
            .toBe('{{baseUrl}}/users?page=2&token={{token}}#top')
        expect(UrlService.buildUrlWithParams('{{baseUrl}}/users?old=1', [])).toBe('{{baseUrl}}/users')
    })

    it('keeps variables in the query of a regular URL readable', () => {
        expect(UrlService.buildUrlWithParams('http://localhost:4010/users', rows({ token: '{{token}}' })))
            .toBe('http://localhost:4010/users?token={{token}}')
    })

    it("doesn't take a variable for a path parameter", () => {
        expect(pairs(UrlService.parsePathParams('{{baseUrl}}/users/:id'))).toEqual([['id', '']])
    })
})
