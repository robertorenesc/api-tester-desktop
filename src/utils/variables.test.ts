import { describe, expect, it } from 'vitest'
import { findVariables, hasVariables, substituteVariables } from './variables'

const local = { baseUrl: 'http://localhost:4010', token: 'abc', empty: '' }

describe('substituteVariables', () => {
    it('replaces every known variable', () => {
        expect(substituteVariables('{{baseUrl}}/users?token={{token}}', local))
            .toEqual({ value: 'http://localhost:4010/users?token=abc', missing: [] })
    })

    it('allows spaces inside the braces', () => {
        expect(substituteVariables('{{ baseUrl }}/x', local).value).toBe('http://localhost:4010/x')
    })

    it('replaces a variable used more than once', () => {
        expect(substituteVariables('{{token}}-{{token}}', local).value).toBe('abc-abc')
    })

    it('uses an empty value as is', () => {
        expect(substituteVariables('a{{empty}}b', local)).toEqual({ value: 'ab', missing: [] })
    })

    it('leaves unknown variables in place and reports each once', () => {
        expect(substituteVariables('{{host}}/{{id}}/{{host}}', local))
            .toEqual({ value: '{{host}}/{{id}}/{{host}}', missing: ['host', 'id'] })
    })

    it('reports everything as missing without an environment', () => {
        expect(substituteVariables('{{baseUrl}}/users').missing).toEqual(['baseUrl'])
    })

    it("doesn't expand variables inside values", () => {
        expect(substituteVariables('{{a}}', { a: '{{b}}', b: 'x' }).value).toBe('{{b}}')
    })

    it("doesn't treat Object.prototype names as variables", () => {
        expect(substituteVariables('{{toString}}', local).missing).toEqual(['toString'])
    })

    it('ignores text that only looks like a variable', () => {
        expect(substituteVariables('{{}} {{a b}} {x} {{a', local))
            .toEqual({ value: '{{}} {{a b}} {x} {{a', missing: [] })
    })
})

describe('findVariables', () => {
    it('lists unique names in order', () => {
        expect(findVariables('{{b}}{{a}}{{ b }}')).toEqual(['b', 'a'])
        expect(hasVariables('https://example.com')).toBe(false)
        expect(hasVariables('{{baseUrl}}/x')).toBe(true)
    })
})
