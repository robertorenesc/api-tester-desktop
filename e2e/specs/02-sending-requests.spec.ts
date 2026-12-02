import { test, expect } from '../fixtures/app'
import { MOCK_URL } from '../fixtures/mock-server'

test.describe('Sending requests', () => {
    test('GET request shows status, formatted JSON body and response headers', async ({ app }) => {
        await app.setUrl(`${MOCK_URL}/api/users`)
        await expect(app.sendButton).toBeEnabled()
        await app.docShot('sending-url-entered')

        await app.send()
        await expect(app.responseStatus).toHaveText('200 OK')
        const users = await app.responseJson<Array<{ name: string }>>()
        expect(users.map(u => u.name)).toEqual(['Ada Lovelace', 'Alan Turing', 'Grace Hopper'])
        await app.docShot('sending-get-response')

        await app.openResponseTab('Headers')
        await expect(app.response.getByRole('row', { name: /x-mock-server/i })).toContainText('api-tester-e2e')
        await expect(app.response.getByRole('row', { name: /content-type/i })).toContainText('application/json')
        await app.docShot('responses-headers', app.response)
    })

    test('all HTTP methods are available', async ({ app }) => {
        await app.methodSelect.click()
        const options = app.page.getByRole('option')
        await expect(options).toHaveText(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'])
        await app.docShot('sending-method-selector')
        await app.page.getByRole('option', { name: 'DELETE' }).click()
        await expect(app.methodSelect).toHaveText('DELETE')

        await app.setUrl(`${MOCK_URL}/api/echo`)
        await app.send()
        expect((await app.responseJson<{ method: string }>()).method).toBe('DELETE')
    })

    test('query parameters stay in sync with the URL', async ({ app }) => {
        await app.setUrl(`${MOCK_URL}/api/echo?page=2&limit=10`)
        await app.openOptionsTab('Parameters')

        const keys = app.requestOptions.getByPlaceholder('Key')
        const values = app.requestOptions.getByPlaceholder('Value')
        await expect(keys.nth(0)).toHaveValue('page')
        await expect(values.nth(0)).toHaveValue('2')
        await expect(keys.nth(1)).toHaveValue('limit')
        await expect(values.nth(1)).toHaveValue('10')

        // Editing the table rewrites the URL
        await values.nth(1).fill('25')
        await keys.nth(2).fill('sort')
        await values.nth(2).fill('name')
        await expect(app.urlInput).toHaveValue(`${MOCK_URL}/api/echo?page=2&limit=25&sort=name`)
        await app.docShot('options-query-parameters')

        await app.send()
        expect((await app.responseJson<{ query: object }>()).query).toEqual({ page: '2', limit: '25', sort: 'name' })
    })

    test('path parameters are detected from :placeholders and substituted on send', async ({ app }) => {
        await app.setUrl(`${MOCK_URL}/api/users/:id`)
        await app.openOptionsTab('Parameters')

        const pathTable = app.requestOptions.locator('div', { has: app.page.getByText('Path Parameters', { exact: true }) }).last()
        await expect(pathTable.getByPlaceholder('Key').first()).toHaveValue('id')
        await pathTable.getByPlaceholder('Value').first().fill('3')
        await app.docShot('options-path-parameters')

        await app.send()
        await expect(app.responseStatus).toHaveText('200 OK')
        expect(await app.responseJson()).toMatchObject({ id: 3, name: 'Grace Hopper' })
        // The URL keeps the placeholder so the request can be reused
        await expect(app.urlInput).toHaveValue(`${MOCK_URL}/api/users/:id`)
    })

    test('custom headers are sent with the request', async ({ app }) => {
        await app.setUrl(`${MOCK_URL}/api/echo`)
        await app.openOptionsTab('Headers')
        await app.fillKeyValueTable(app.requestOptions, {
            Authorization: 'Bearer my-secret-token',
            'X-Request-Id': 'e2e-123',
        })
        await app.docShot('options-headers')

        await app.send()
        const echo = await app.responseJson<{ headers: Record<string, string> }>()
        expect(echo.headers.authorization).toBe('Bearer my-secret-token')
        expect(echo.headers['x-request-id']).toBe('e2e-123')
    })

    test('a header row can be removed', async ({ app }) => {
        await app.setUrl(`${MOCK_URL}/api/echo`)
        await app.openOptionsTab('Headers')
        await app.fillKeyValueTable(app.requestOptions, { 'X-Temp': 'remove-me', 'X-Keep': 'yes' })
        await app.requestOptions.getByRole('button', { name: 'Delete X-Temp' }).click()
        await expect(app.requestOptions.getByPlaceholder('Key').first()).toHaveValue('X-Keep')

        await app.send()
        const echo = await app.responseJson<{ headers: Record<string, string> }>()
        expect(echo.headers['x-temp']).toBeUndefined()
        expect(echo.headers['x-keep']).toBe('yes')
    })

    test('POST with a JSON body', async ({ app }) => {
        await app.setMethod('POST')
        await app.setUrl(`${MOCK_URL}/api/users`)
        await app.setJsonBody('{\n  "name": "Katherine Johnson",\n  "email": "katherine@example.com"\n}')
        await app.docShot('options-json-body')

        await app.send()
        await expect(app.responseStatus).toHaveText('201 Created')
        expect(await app.responseJson()).toEqual({ id: 4, name: 'Katherine Johnson', email: 'katherine@example.com' })
        await app.docShot('sending-post-response')
    })

    test('JSON body is sent with Content-Type application/json by default', async ({ app }) => {
        await app.setMethod('PATCH')
        await app.setUrl(`${MOCK_URL}/api/echo`)
        await app.setJsonBody('{"active": false}')
        await app.send()
        const echo = await app.responseJson<{ method: string, headers: Record<string, string>, body: unknown }>()
        expect(echo.method).toBe('PATCH')
        expect(echo.headers['content-type']).toBe('application/json')
        expect(echo.body).toEqual({ active: false })
    })

    test('x-www-form-urlencoded body is sent from the Form Data table', async ({ app }) => {
        await app.setMethod('POST')
        await app.setUrl(`${MOCK_URL}/api/echo`)
        await app.openOptionsTab('Body')
        await app.requestOptions.getByRole('radio', { name: 'x-www-form-urlencoded' }).check()
        await app.fillKeyValueTable(app.requestOptions, { name: 'Ada Lovelace', role: 'admin' })
        await app.docShot('options-form-body')

        await app.send()
        const echo = await app.responseJson<{ headers: Record<string, string>, body: unknown }>()
        expect(echo.headers['content-type']).toBe('application/x-www-form-urlencoded')
        expect(echo.body).toBe('name=Ada+Lovelace&role=admin')
    })

    test('Text body is sent as-is with Content-Type text/plain', async ({ app }) => {
        await app.setMethod('PUT')
        await app.setUrl(`${MOCK_URL}/api/echo`)
        await app.setTextBody('hello, plain world')
        await app.docShot('options-text-body')

        await app.send()
        const echo = await app.responseJson<{ headers: Record<string, string>, body: unknown }>()
        expect(echo.headers['content-type']).toBe('text/plain')
        expect(echo.body).toBe('hello, plain world')
    })

    test('a body is also sent with DELETE', async ({ app }) => {
        await app.setMethod('DELETE')
        await app.setUrl(`${MOCK_URL}/api/echo`)
        await app.setJsonBody('{"reason": "duplicate"}')
        await app.send()
        expect((await app.responseJson<{ body: unknown }>()).body).toEqual({ reason: 'duplicate' })
    })

    test('shows a loading state while the request is in flight', async ({ app }) => {
        await app.setUrl(`${MOCK_URL}/api/slow`)
        await app.sendButton.click()
        await expect(app.page.getByRole('button', { name: 'Sending...' })).toBeDisabled()
        await expect(app.response.getByRole('progressbar')).toBeVisible()
        await app.docShot('sending-loading')

        await expect(app.responseStatus).toHaveText('200 OK', { timeout: 5_000 })
        await expect(app.sendButton).toHaveText('Send')
    })
})
