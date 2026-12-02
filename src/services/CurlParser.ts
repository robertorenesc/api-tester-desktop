import type { BodyType, RequestData } from '../types/storage'
import type { HttpMethod } from '../types/api'
import { isHttpMethod } from '../utils/typeGuards'
import { ValidationService } from '../utils/validation'
import { isFormUrlEncoded } from '../utils/body'

/**
 * Converts a `curl` command line (bash syntax, as produced by terminals and by
 * browsers' "Copy as cURL") into a RequestData.
 *
 * Only commands whose meaning can be reproduced exactly are accepted: anything the app
 * can't represent (file uploads, shell substitution, unknown options…) is rejected with
 * a message instead of being imported partially. See ADR-0006.
 */

export type CurlParseResult =
    | { ok: true; request: RequestData }
    | { ok: false; error: string }

class CurlParseError extends Error {}
const fail = (message: string): never => {
    throw new CurlParseError(message)
}

// ---------------------------------------------------------------------------------------
// Tokenizer: the subset of bash quoting used by real curl commands
// ---------------------------------------------------------------------------------------

const ANSI_C_ESCAPES: Record<string, string> = {
    n: '\n', t: '\t', r: '\r', '\\': '\\', "'": "'", '"': '"', '?': '?',
    a: '\x07', b: '\b', e: '\x1b', E: '\x1b', f: '\f', v: '\v',
}

/** Parses $'…' starting at the opening quote; returns [text, index after closing quote]. */
const readAnsiC = (s: string, start: number): [string, number] => {
    let out = ''
    let i = start
    while (i < s.length) {
        const c = s[i]
        if (c === "'") return [out, i + 1]
        if (c !== '\\') {
            out += c
            i++
            continue
        }
        const n = s[i + 1]
        if (n === undefined) break
        if (n in ANSI_C_ESCAPES) {
            out += ANSI_C_ESCAPES[n]
            i += 2
        } else if (n === 'x') {
            const hex = /^[0-9a-fA-F]{1,2}/.exec(s.slice(i + 2))?.[0]
            if (!hex) fail('Invalid \\x escape in $\'…\' string')
            out += String.fromCharCode(parseInt(hex!, 16))
            i += 2 + hex!.length
        } else if (n === 'u' || n === 'U') {
            const hex = new RegExp(`^[0-9a-fA-F]{1,${n === 'u' ? 4 : 8}}`).exec(s.slice(i + 2))?.[0]
            if (!hex) fail(`Invalid \\${n} escape in $'…' string`)
            out += String.fromCodePoint(parseInt(hex!, 16))
            i += 2 + hex!.length
        } else if (/[0-7]/.test(n)) {
            const oct = /^[0-7]{1,3}/.exec(s.slice(i + 1))![0]
            out += String.fromCharCode(parseInt(oct, 8))
            i += 1 + oct.length
        } else {
            out += '\\' + n
            i += 2
        }
    }
    return fail("Unterminated $'…' string")
}

const SUBSTITUTION_ERROR =
    'Shell variables and command substitution ($VAR, $(…), `…`) aren\'t supported. Replace them with their values'

export const tokenize = (input: string): string[] => {
    const s = input.replace(/\r\n?/g, '\n')
    const tokens: string[] = []
    let current = ''
    let inToken = false
    let i = 0

    const push = () => {
        if (inToken) tokens.push(current)
        current = ''
        inToken = false
    }

    while (i < s.length) {
        const c = s[i]

        if (c === '\\') {
            const n = s[i + 1]
            if (n === undefined) { i++; continue }
            if (n === '\n') { i += 2; continue } // line continuation
            current += n
            inToken = true
            i += 2
            continue
        }

        if (c === "'") {
            const end = s.indexOf("'", i + 1)
            if (end < 0) fail('Unterminated single quote (\')')
            current += s.slice(i + 1, end)
            inToken = true
            i = end + 1
            continue
        }

        if (c === '"') {
            i++
            let closed = false
            while (i < s.length) {
                const d = s[i]
                if (d === '"') { closed = true; i++; break }
                if (d === '\\') {
                    const n = s[i + 1]
                    if (n === '\n') { i += 2; continue }
                    if (n !== undefined && '$`"\\'.includes(n)) { current += n; i += 2; continue }
                    current += d
                    i++
                    continue
                }
                if (d === '`' || (d === '$' && /[({A-Za-z_0-9@*#?$!-]/.test(s[i + 1] ?? ''))) {
                    fail(SUBSTITUTION_ERROR)
                }
                current += d
                i++
            }
            if (!closed) fail('Unterminated double quote (")')
            inToken = true
            continue
        }

        if (c === '$') {
            const n = s[i + 1] ?? ''
            if (n === "'") {
                const [text, next] = readAnsiC(s, i + 2)
                current += text
                inToken = true
                i = next
                continue
            }
            if (/[({A-Za-z_0-9@*#?$!-]/.test(n)) fail(SUBSTITUTION_ERROR)
        }

        if (c === '`') fail(SUBSTITUTION_ERROR)

        if (c === ' ' || c === '\t' || c === '\n') {
            push()
            i++
            continue
        }

        if (c === '&') {
            fail('Found an unquoted "&". In a shell it ends the command, so put the URL or data in quotes (\'…\')')
        }
        if ('|;<>'.includes(c)) {
            fail(`Found "${c}": pipes, redirects and multiple commands aren't supported. Paste a single curl command`)
        }

        if (c === '#' && !inToken) fail('Shell comments (#) aren\'t supported')

        current += c
        inToken = true
        i++
    }
    push()
    return tokens
}

// ---------------------------------------------------------------------------------------
// Options
// ---------------------------------------------------------------------------------------

/** Options that don't change the HTTP request itself (output, retries, TLS checks…). */
const IGNORED_FLAGS = new Set([
    'silent', 'show-error', 'location', 'location-trusted', 'insecure', 'verbose', 'include',
    'fail', 'fail-with-body', 'globoff', 'no-buffer', 'progress-bar', 'no-progress-meter',
    'compressed', 'http1.0', 'http1.1', 'http2', 'http2-prior-knowledge', 'http3', 'path-as-is',
    'disable', 'no-keepalive', 'tcp-nodelay', 'remote-name', 'remote-name-all',
])
const IGNORED_WITH_VALUE = new Set([
    'output', 'max-time', 'connect-timeout', 'retry', 'retry-delay', 'retry-max-time',
    'write-out', 'max-redirs', 'limit-rate', 'stderr', 'trace', 'trace-ascii',
])
const SUPPORTED_WITH_VALUE = new Set([
    'url', 'request', 'header', 'data', 'data-ascii', 'data-binary', 'data-raw', 'data-urlencode',
    'json', 'user', 'user-agent', 'referer', 'cookie',
])
const SUPPORTED_FLAGS = new Set(['get', 'head'])
const UNSUPPORTED: Record<string, string> = {
    form: 'multipart form uploads (-F)',
    'form-string': 'multipart form uploads',
    'upload-file': 'file uploads (-T)',
    'cookie-jar': 'cookie jars (-c)',
    config: 'config files (-K)',
    'next': 'multiple requests in one command (--next)',
    proxy: 'proxies (-x)',
    cert: 'client certificates (-E)',
    key: 'client certificate keys',
    'unix-socket': 'Unix sockets',
}

const SHORT: Record<string, string> = {
    X: 'request', H: 'header', d: 'data', G: 'get', I: 'head', u: 'user', A: 'user-agent',
    e: 'referer', b: 'cookie', F: 'form', T: 'upload-file', o: 'output', m: 'max-time',
    w: 'write-out', s: 'silent', S: 'show-error', L: 'location', k: 'insecure', v: 'verbose',
    i: 'include', f: 'fail', g: 'globoff', N: 'no-buffer', '#': 'progress-bar', c: 'cookie-jar',
    K: 'config', x: 'proxy', E: 'cert', O: 'remote-name', ':': 'next',
}

const takesValue = (name: string) =>
    SUPPORTED_WITH_VALUE.has(name) || IGNORED_WITH_VALUE.has(name) ||
    (name in UNSUPPORTED && !['next'].includes(name))

type Option = { name: string; value?: string; spelling: string }

const readOptions = (args: string[]): { options: Option[]; positional: string[] } => {
    const options: Option[] = []
    const positional: string[] = []
    let i = 0
    let endOfOptions = false

    const needValue = (spelling: string): string => {
        if (i + 1 >= args.length) fail(`Option ${spelling} needs a value`)
        i++
        return args[i]
    }

    for (; i < args.length; i++) {
        const arg = args[i]
        if (endOfOptions || !arg.startsWith('-') || arg === '-') {
            positional.push(arg)
            continue
        }
        if (arg === '--') {
            endOfOptions = true
            continue
        }

        if (arg.startsWith('--')) {
            const eq = arg.indexOf('=')
            const name = eq > 0 ? arg.slice(2, eq) : arg.slice(2)
            const known = SUPPORTED_WITH_VALUE.has(name) || IGNORED_WITH_VALUE.has(name) ||
                SUPPORTED_FLAGS.has(name) || IGNORED_FLAGS.has(name) || name in UNSUPPORTED
            if (!known) fail(`Unknown or unsupported option --${name}`)
            if (takesValue(name)) {
                const value = eq > 0 ? arg.slice(eq + 1) : needValue(`--${name}`)
                options.push({ name, value, spelling: `--${name}` })
            } else {
                options.push({ name, spelling: `--${name}` })
            }
            continue
        }

        // Short options, possibly combined (-sSL) or with an attached value (-XPOST)
        for (let j = 1; j < arg.length; j++) {
            const letter = arg[j]
            const name = SHORT[letter]
            if (!name) fail(`Unknown or unsupported option -${letter}`)
            if (takesValue(name)) {
                const rest = arg.slice(j + 1)
                const value = rest !== '' ? rest : needValue(`-${letter}`)
                options.push({ name, value, spelling: `-${letter}` })
                break
            }
            options.push({ name, spelling: `-${letter}` })
        }
    }
    return { options, positional }
}

// ---------------------------------------------------------------------------------------
// Request building
// ---------------------------------------------------------------------------------------

/** Percent-encoding as done by curl --data-urlencode (everything but A-Z a-z 0-9 - . _ ~). */
const curlEscape = (value: string) =>
    encodeURIComponent(value).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase())

const encodeDataUrlencode = (value: string): string => {
    const eq = value.indexOf('=')
    const at = value.indexOf('@')
    if (at >= 0 && (eq < 0 || at < eq)) fail('--data-urlencode with @file isn\'t supported: API Tester can\'t read local files')
    if (eq < 0) return curlEscape(value)
    const name = value.slice(0, eq)
    const content = curlEscape(value.slice(eq + 1))
    return name ? `${name}=${content}` : content
}

const toBase64 = (text: string) => {
    const bytes = new TextEncoder().encode(text)
    let binary = ''
    bytes.forEach(b => { binary += String.fromCharCode(b) })
    return btoa(binary)
}

// RFC 9110 token characters
const HEADER_NAME = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/

class HeaderSet {
    private readonly entries = new Map<string, { name: string; value: string }>()

    set(name: string, value: string, separator = ', ') {
        const key = name.toLowerCase()
        const existing = this.entries.get(key)
        if (existing) {
            existing.value = existing.value ? `${existing.value}${separator}${value}` : value
        } else {
            this.entries.set(key, { name, value })
        }
    }

    get(name: string) {
        return this.entries.get(name.toLowerCase())?.value
    }

    has(name: string) {
        return this.entries.has(name.toLowerCase())
    }

    toRecord(): Record<string, string> {
        const out: Record<string, string> = {}
        this.entries.forEach(({ name, value }) => { out[name] = value })
        return out
    }
}

const addHeaderLine = (headers: HeaderSet, line: string) => {
    if (line.startsWith('@')) fail('-H @file isn\'t supported: API Tester can\'t read local files')
    const colon = line.indexOf(':')
    const semicolon = line.indexOf(';')
    if (colon < 0 && semicolon === line.length - 1 && semicolon > 0) {
        // "Name;" sends the header with an empty value
        const name = line.slice(0, -1).trim()
        if (!HEADER_NAME.test(name)) fail(`Invalid header name "${name}"`)
        headers.set(name, '')
        return
    }
    if (colon <= 0) fail(`Invalid header "${line}": expected "Name: value"`)
    const name = line.slice(0, colon).trim()
    const value = line.slice(colon + 1).trim()
    if (!HEADER_NAME.test(name)) fail(`Invalid header name "${name}"`)
    if (value === '') return // "Name:" tells curl to remove a default header; nothing to import
    headers.set(name, value, name.toLowerCase() === 'cookie' ? '; ' : ', ')
}

const titleFor = (method: HttpMethod, url: URL) => {
    const path = url.pathname === '/' ? url.host : url.pathname
    const title = `${method} ${path}`
    return title.length > 60 ? `${title.slice(0, 59)}…` : title
}

const build = (tokens: string[]): RequestData => {
    if (tokens.length === 0) fail('The command is empty')
    if (tokens[0] !== 'curl') fail('The command must start with "curl"')

    const { options, positional } = readOptions(tokens.slice(1))

    const urls = [...positional]
    let explicitMethod: string | undefined
    let useGet = false
    let useHead = false
    let jsonData = false
    const data: string[] = []
    const headers = new HeaderSet()

    for (const { name, value, spelling } of options) {
        if (name in UNSUPPORTED) fail(`Option ${spelling} isn't supported (${UNSUPPORTED[name]})`)
        switch (name) {
            case 'url': urls.push(value!); break
            case 'request': explicitMethod = value!.toUpperCase(); break
            case 'header': addHeaderLine(headers, value!); break
            case 'get': useGet = true; break
            case 'head': useHead = true; break
            case 'data':
            case 'data-ascii':
            case 'data-binary':
                if (value!.startsWith('@')) fail(`${spelling} @file isn't supported: API Tester can't read local files. Use --data-raw for a literal @`)
                data.push(name === 'data-binary' ? value! : value!.replace(/[\r\n]/g, ''))
                break
            case 'data-raw': data.push(value!); break
            case 'data-urlencode': data.push(encodeDataUrlencode(value!)); break
            case 'json':
                if (value!.startsWith('@')) fail('--json @file isn\'t supported: API Tester can\'t read local files')
                jsonData = true
                data.push(value!)
                break
            case 'user': {
                if (!value!.includes(':')) fail(`${spelling} needs "user:password" (curl would prompt for the password)`)
                headers.set('Authorization', `Basic ${toBase64(value!)}`)
                break
            }
            case 'user-agent': headers.set('User-Agent', value!); break
            case 'referer': headers.set('Referer', value!.replace(/;auto$/, '')); break
            case 'cookie':
                if (!value!.includes('=')) fail(`${spelling} with a cookie file isn't supported. Use ${spelling} "name=value"`)
                headers.set('Cookie', value!, '; ')
                break
            default: break // ignored options
        }
    }

    if (urls.length === 0) fail('No URL found in the command')
    if (urls.length > 1) fail(`Found ${urls.length} URLs (${urls.join(', ')}). Only one request can be imported at a time`)

    let rawUrl = urls[0]
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(rawUrl)) rawUrl = `http://${rawUrl}` // curl's default
    const urlCheck = ValidationService.validateUrl(rawUrl)
    if (!urlCheck.valid) fail(`Invalid URL "${urls[0]}": ${urlCheck.error}`)

    let body = jsonData ? data.join('') : data.join('&')
    if (useGet && body) {
        rawUrl += (rawUrl.includes('?') ? '&' : '?') + body
        body = ''
    }
    const url = new URL(rawUrl)

    let method: string
    if (explicitMethod) method = explicitMethod
    else if (useHead) method = 'HEAD'
    else if (useGet) method = 'GET'
    else if (data.length > 0) method = 'POST'
    else method = 'GET'
    const httpMethod: HttpMethod = isHttpMethod(method)
        ? method
        : fail(`Method "${method}" isn't supported. Use one of GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS`)
    if (body && (method === 'GET' || method === 'HEAD')) {
        fail(`A ${method} request with a body can't be sent by API Tester. Use -G to send the data as query parameters`)
    }

    let bodyType: BodyType = 'none'
    if (body) {
        if (jsonData) {
            if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
            if (!headers.has('Accept')) headers.set('Accept', 'application/json')
        }
        if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/x-www-form-urlencoded') // curl's default
        const contentType = headers.get('Content-Type')!.toLowerCase()
        if (/[/+]json\b/.test(contentType)) {
            try {
                JSON.parse(body)
                bodyType = 'json'
            } catch {
                bodyType = 'text'
            }
        } else if (contentType.startsWith('application/x-www-form-urlencoded') && isFormUrlEncoded(body)) {
            bodyType = 'form-urlencoded'
        } else {
            bodyType = 'text'
        }
    }

    const parameters: Record<string, string> = {}
    url.searchParams.forEach((value, key) => { parameters[key] = value })

    return {
        title: titleFor(httpMethod, url),
        method,
        url: rawUrl,
        headers: headers.toRecord(),
        parameters,
        pathParameters: {},
        body,
        bodyType,
    }
}

/** True when pasted text should be treated as a curl command rather than a URL. */
export const looksLikeCurl = (text: string) => /^\s*(\$\s+)?curl(\s|$)/.test(text)

export const parseCurl = (input: string): CurlParseResult => {
    try {
        const trimmed = input.trim().replace(/^\$\s+/, '') // tolerate a copied "$ " prompt
        return { ok: true, request: build(tokenize(trimmed)) }
    } catch (error) {
        if (error instanceof CurlParseError) return { ok: false, error: error.message }
        throw error
    }
}
