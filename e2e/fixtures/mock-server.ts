import http from 'node:http'
import type { AddressInfo } from 'node:net'

/**
 * Deterministic local HTTP API used as the target of every E2E request.
 * Keeps the suite independent of the internet and of third-party API changes.
 *
 * Routes
 *   GET    /api/users              list of users (JSON)
 *   GET    /api/users/:id          single user, 404 if unknown
 *   POST   /api/users              201, echoes the created user
 *   ANY    /api/echo[/…]           echoes method, path, query, headers and body
 *   GET    /api/slow               JSON after a 1.5 s delay (loading state)
 *   GET    /api/error              500 with a JSON error body
 *   GET    /html                   small HTML page
 *   GET    /xml                    small XML document
 *   GET    /text                   plain text
 */

export const MOCK_PORT = Number(process.env.MOCK_API_PORT ?? 4010)
export const MOCK_URL = `http://localhost:${MOCK_PORT}`

const USERS = [
    { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', role: 'admin' },
    { id: 2, name: 'Alan Turing', email: 'alan@example.com', role: 'editor' },
    { id: 3, name: 'Grace Hopper', email: 'grace@example.com', role: 'viewer' },
]

const readBody = (req: http.IncomingMessage): Promise<string> =>
    new Promise((resolve, reject) => {
        let data = ''
        req.on('data', chunk => (data += chunk))
        req.on('end', () => resolve(data))
        req.on('error', reject)
    })

const parseBody = (raw: string): unknown => {
    if (!raw) return null
    try {
        return JSON.parse(raw)
    } catch {
        return raw
    }
}

const send = (res: http.ServerResponse, status: number, body: unknown, contentType = 'application/json') => {
    const payload = contentType === 'application/json' ? JSON.stringify(body) : String(body)
    res.writeHead(status, {
        'Content-Type': contentType,
        'X-Mock-Server': 'api-tester-e2e',
        // The renderer runs from file://, so allow any origin and custom headers
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': '*',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,HEAD,OPTIONS',
    })
    res.end(payload)
}

const handler = async (req: http.IncomingMessage, res: http.ServerResponse) => {
    const url = new URL(req.url ?? '/', MOCK_URL)
    const method = req.method ?? 'GET'
    const rawBody = await readBody(req)

    if (method === 'OPTIONS') return send(res, 204, '', 'text/plain')

    if (url.pathname === '/api/users' && method === 'GET') return send(res, 200, USERS)

    if (url.pathname === '/api/users' && method === 'POST') {
        return send(res, 201, { id: USERS.length + 1, ...(parseBody(rawBody) as object) })
    }

    const userMatch = url.pathname.match(/^\/api\/users\/(\d+)$/)
    if (userMatch && method === 'GET') {
        const user = USERS.find(u => u.id === Number(userMatch[1]))
        return user ? send(res, 200, user) : send(res, 404, { error: 'User not found' })
    }

    if (url.pathname === '/api/echo' || url.pathname.startsWith('/api/echo/')) {
        return send(res, 200, {
            method,
            path: url.pathname,
            query: Object.fromEntries(url.searchParams),
            headers: req.headers,
            body: parseBody(rawBody),
        })
    }

    if (url.pathname === '/api/slow') {
        await new Promise(r => setTimeout(r, 1500))
        return send(res, 200, { status: 'done' })
    }

    if (url.pathname === '/api/error') return send(res, 500, { error: 'Something went wrong' })

    if (url.pathname === '/html') {
        return send(res, 200,
            '<!DOCTYPE html><html><head><title>Hello</title></head><body><h1>Hello from the mock API</h1><p>HTML responses are formatted.</p></body></html>',
            'text/html; charset=utf-8')
    }

    if (url.pathname === '/xml') {
        return send(res, 200,
            '<?xml version="1.0"?><catalog><book id="1"><title>Clean Code</title></book><book id="2"><title>Refactoring</title></book></catalog>',
            'application/xml')
    }

    if (url.pathname === '/text') return send(res, 200, 'plain text response', 'text/plain')

    return send(res, 404, { error: `No route for ${method} ${url.pathname}` })
}

export const startMockServer = async (): Promise<http.Server> => {
    const server = http.createServer((req, res) => {
        handler(req, res).catch(err => send(res, 500, { error: String(err) }))
    })
    await new Promise<void>((resolve, reject) => {
        server.once('error', reject)
        server.listen(MOCK_PORT, () => resolve()) // dual-stack: localhost may resolve to ::1
    })
    const { port } = server.address() as AddressInfo
    if (port !== MOCK_PORT) throw new Error(`Mock server bound to ${port}, expected ${MOCK_PORT}`)
    return server
}
