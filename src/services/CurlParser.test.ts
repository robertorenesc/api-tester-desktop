import { describe, expect, it } from 'vitest'
import { looksLikeCurl, parseCurl, tokenize } from './CurlParser'

const ok = (command: string) => {
    const result = parseCurl(command)
    if (!result.ok) throw new Error(`Expected success, got: ${result.error}`)
    return result.request
}

const error = (command: string) => {
    const result = parseCurl(command)
    if (result.ok) throw new Error(`Expected an error for: ${command}`)
    return result.error
}

describe('tokenize', () => {
    it('handles single, double and ANSI-C quotes', () => {
        expect(tokenize(`curl 'a b' "c \\"d\\" \\$e" $'f\\ng\\u00e9\\x41'`))
            .toEqual(['curl', 'a b', 'c "d" $e', 'f\ngéA'])
    })

    it('joins adjacent quoted parts and keeps empty strings', () => {
        expect(tokenize(`curl -H'X: '"1" ''`)).toEqual(['curl', '-HX: 1', ''])
    })

    it('handles backslash line continuations (LF and CRLF)', () => {
        expect(tokenize('curl \\\n  -s \\\r\n  https://x.test')).toEqual(['curl', '-s', 'https://x.test'])
    })

    it('treats backslash escapes outside quotes literally', () => {
        expect(tokenize('curl a\\ b \\$HOME')).toEqual(['curl', 'a b', '$HOME'])
    })
})

describe('parseCurl: requests', () => {
    it('imports a simple GET with query parameters', () => {
        const r = ok(`curl 'https://api.test/users?page=2&limit=10'`)
        expect(r).toMatchObject({
            method: 'GET',
            url: 'https://api.test/users?page=2&limit=10',
            parameters: { page: '2', limit: '10' },
            headers: {},
            body: '',
            bodyType: 'none',
            title: 'GET /users',
        })
    })

    it('imports a POST with headers and a JSON body', () => {
        const r = ok(`curl -X POST https://api.test/users \\
            -H 'Content-Type: application/json' \\
            -H "Authorization: Bearer abc" \\
            -d '{"name":"Ada"}'`)
        expect(r.method).toBe('POST')
        expect(r.headers).toEqual({ 'Content-Type': 'application/json', Authorization: 'Bearer abc' })
        expect(r.body).toBe('{"name":"Ada"}')
        expect(r.bodyType).toBe('json')
    })

    it('infers POST from data and adds curl\'s default form content type', () => {
        const r = ok(`curl https://api.test/login -d 'user=ada' -d 'pass=s3cret'`)
        expect(r.method).toBe('POST')
        expect(r.body).toBe('user=ada&pass=s3cret')
        expect(r.bodyType).toBe('form-urlencoded')
        expect(r.headers['Content-Type']).toBe('application/x-www-form-urlencoded')
    })

    it('imports a non-form, non-JSON body as text', () => {
        const r = ok(`curl -X PUT https://api.test/notes/1 -H 'Content-Type: text/plain' --data-raw 'hello world'`)
        expect(r.bodyType).toBe('text')
        expect(r.body).toBe('hello world')
    })

    it('imports JSON with the wrong content type as text (exactly what curl sends)', () => {
        const r = ok(`curl https://api.test -d '{"a":1}'`)
        expect(r.bodyType).toBe('text')
        expect(r.headers['Content-Type']).toBe('application/x-www-form-urlencoded')
    })

    it('supports --json', () => {
        const r = ok(`curl --json '{"a":1}' https://api.test/x`)
        expect(r.method).toBe('POST')
        expect(r.bodyType).toBe('json')
        expect(r.headers).toEqual({ 'Content-Type': 'application/json', Accept: 'application/json' })
    })

    it('encodes --data-urlencode like curl', () => {
        const r = ok(`curl https://api.test --data-urlencode 'q=a b&c' --data-urlencode "x=(1)"`)
        expect(r.body).toBe('q=a%20b%26c&x=%281%29')
        expect(r.bodyType).toBe('form-urlencoded')
    })

    it('moves data to the query string with -G', () => {
        const r = ok(`curl -G https://api.test/search -d q=ada -d page=2`)
        expect(r.method).toBe('GET')
        expect(r.url).toBe('https://api.test/search?q=ada&page=2')
        expect(r.parameters).toEqual({ q: 'ada', page: '2' })
        expect(r.body).toBe('')
    })

    it('supports -I, combined and attached short options, and --opt=value', () => {
        expect(ok('curl -sSLI https://api.test').method).toBe('HEAD')
        expect(ok('curl -XDELETE https://api.test/1').method).toBe('DELETE')
        expect(ok('curl --request=patch --url=https://api.test/1').method).toBe('PATCH')
        expect(ok(`curl -H'X-A: 1' https://api.test`).headers).toEqual({ 'X-A': '1' })
    })

    it('converts -u, -A, -e and -b into headers', () => {
        const r = ok(`curl -u 'ada:pässword' -A 'my-agent/1.0' -e 'https://ref.test;auto' -b 'a=1' -b 'b=2' https://api.test`)
        expect(r.headers).toEqual({
            Authorization: 'Basic YWRhOnDDpHNzd29yZA==',
            'User-Agent': 'my-agent/1.0',
            Referer: 'https://ref.test',
            Cookie: 'a=1; b=2',
        })
    })

    it('merges repeated headers case-insensitively and supports "Name;" for empty values', () => {
        const r = ok(`curl -H 'Accept: a' -H 'accept: b' -H 'X-Empty;' -H 'X-Removed:' https://api.test`)
        expect(r.headers).toEqual({ Accept: 'a, b', 'X-Empty': '' })
    })

    it('ignores options that do not change the request', () => {
        const r = ok('curl -s -S -L -k -v -i --compressed --max-time 5 -o out.json -w "%{http_code}" https://api.test')
        expect(r.method).toBe('GET')
        expect(r.url).toBe('https://api.test')
    })

    it('assumes http:// when the URL has no scheme, like curl', () => {
        expect(ok('curl localhost:4010/api/users').url).toBe('http://localhost:4010/api/users')
    })

    it('tolerates a copied "$ " prompt and surrounding whitespace', () => {
        expect(ok('  $ curl https://api.test  ').url).toBe('https://api.test')
    })

    it('imports a Chrome "Copy as cURL (bash)" command', () => {
        const r = ok(`curl 'https://api.test/graphql' \\
  -H 'accept: */*' \\
  -H 'accept-language: en-US,en;q=0.9' \\
  -H 'content-type: application/json' \\
  -H 'origin: https://app.test' \\
  -H 'user-agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' \\
  --data-raw $'{"query":"{ me { name } }","note":"it\\'s"}'`)
        expect(r.method).toBe('POST')
        expect(r.bodyType).toBe('json')
        expect(JSON.parse(r.body)).toEqual({ query: '{ me { name } }', note: "it's" })
        expect(Object.keys(r.headers)).toHaveLength(5)
    })
})

describe('parseCurl: rejected commands', () => {
    it.each([
        ['', /empty/],
        ['wget https://x.test', /must start with "curl"/],
        ['curl', /No URL/],
        ['curl https://a.test https://b.test', /2 URLs/],
        ['curl -X FETCH https://x.test', /Method "FETCH"/],
        ['curl -F file=@a.png https://x.test', /-F isn't supported/],
        ['curl -T a.txt https://x.test', /-T isn't supported/],
        ['curl -d @body.json https://x.test', /can't read local files/],
        ['curl --data-urlencode name@file https://x.test', /can't read local files/],
        ['curl --frobnicate https://x.test', /Unknown or unsupported option --frobnicate/],
        ['curl -Z https://x.test', /Unknown or unsupported option -Z/],
        ["curl 'https://x.test", /Unterminated single quote/],
        ['curl "https://x.test', /Unterminated double quote/],
        ['curl https://x.test/?a=1&b=2', /unquoted "&"/],
        ['curl https://x.test | jq .', /pipes/],
        ['curl https://x.test; rm -rf /', /multiple commands/],
        ['curl https://x.test > out.json', /redirects/],
        ['curl -H "Authorization: $TOKEN" https://x.test', /Shell variables/],
        ['curl $(echo https://x.test)', /Shell variables/],
        ['curl `echo https://x.test`', /Shell variables/],
        ['curl -H "Bad Header: x" https://x.test', /Invalid header name/],
        ['curl -H "NoColon" https://x.test', /expected "Name: value"/],
        ['curl -u ada https://x.test', /user:password/],
        ['curl -b cookies.txt https://x.test', /cookie file/],
        ['curl -X GET -d a=1 https://x.test', /GET request with a body/],
        ['curl ftp://x.test/file', /HTTP or HTTPS/],
        ['curl -H', /needs a value/],
    ])('%s', (command, message) => {
        expect(error(command)).toMatch(message)
    })
})

describe('looksLikeCurl', () => {
    it('detects curl commands but not URLs', () => {
        expect(looksLikeCurl('curl https://x.test')).toBe(true)
        expect(looksLikeCurl('  $ curl -s x')).toBe(true)
        expect(looksLikeCurl('https://curl.se')).toBe(false)
        expect(looksLikeCurl('curlish')).toBe(false)
    })
})
