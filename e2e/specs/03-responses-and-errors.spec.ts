import { test, expect } from '../fixtures/app'
import { MOCK_URL } from '../fixtures/mock-server'

test.describe('Response formats', () => {
    test('HTML responses are pretty-printed', async ({ app }) => {
        await app.setUrl(`${MOCK_URL}/html`)
        await app.send()
        await expect(app.responseStatus).toHaveText('200 OK')
        const text = await app.responseText()
        expect(text).toContain('  <head>')
        expect(text).toContain('<h1>')
        await app.docShot('responses-html', app.response)
    })

    test('XML responses are pretty-printed', async ({ app }) => {
        await app.setUrl(`${MOCK_URL}/xml`)
        await app.send()
        const text = await app.responseText()
        // One element per line, nested elements indented
        expect(text).toContain('\n<catalog>\n  <book id="1">\n    <title>\n      Clean Code\n    </title>')
        await app.docShot('responses-xml', app.response)
    })

    test('plain-text responses are shown as-is', async ({ app }) => {
        await app.setUrl(`${MOCK_URL}/text`)
        await app.send()
        await expect.poll(() => app.responseText()).toBe('plain text response')
    })
    test('long values wrap instead of widening the window', async ({ app }) => {
        const longValue = 'lorem-ipsum-'.repeat(150)
        await app.setUrl(`${MOCK_URL}/api/echo?note=${longValue}`)
        await app.send()
        await expect(app.responseStatus).toHaveText('200 OK')
        // The editor only renders the lines on screen, so check the long one rather than parse it all
        await expect.poll(() => app.responseText()).toContain(`"note": "${longValue}"`)

        const overflow = await app.page.evaluate(() => {
            const scroller = document.querySelector('[aria-label="Response"] .cm-scroller') as HTMLElement
            return {
                window: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                editor: scroller.scrollWidth - scroller.clientWidth,
            }
        })
        // No horizontal scroll bar on the window or on the response body
        expect(overflow).toEqual({ window: 0, editor: 0 })
    })
})

test.describe('Validation and errors', () => {
    test('invalid URLs are rejected before sending', async ({ app }) => {
        await app.setUrl('not a url')
        await expect(app.page.getByText('Invalid URL format')).toBeVisible()
        await expect(app.sendButton).toBeDisabled()
        await expect(app.saveButton).toBeDisabled()
        await app.docShot('errors-invalid-url')

        await app.setUrl('ftp://files.example.com/report.csv')
        await expect(app.page.getByText('URL must use HTTP or HTTPS protocol')).toBeVisible()
        await expect(app.sendButton).toBeDisabled()
    })

    test('HTTP 4xx responses are reported as client errors', async ({ app }) => {
        await app.setUrl(`${MOCK_URL}/api/users/99`)
        await app.send()
        await expect(app.responseStatus).toHaveText('404 CLIENT_ERROR')
        expect(await app.responseJson()).toMatchObject({ code: 'CLIENT_ERROR', statusCode: 404, error: 'HTTP 404: Not Found' })
        await app.docShot('errors-client-error')
    })

    test('HTTP 5xx responses are reported as server errors', async ({ app }) => {
        await app.setUrl(`${MOCK_URL}/api/error`)
        await app.send()
        await expect(app.responseStatus).toHaveText('500 SERVER_ERROR')
        expect(await app.responseJson()).toMatchObject({ code: 'SERVER_ERROR', statusCode: 500 })
    })

    test('unreachable servers are reported as network errors', async ({ app }) => {
        await app.setUrl('http://localhost:1/unreachable')
        await app.send()
        await expect(app.responseStatus).toHaveText('0 NETWORK_ERROR')
        expect(await app.responseJson()).toMatchObject({
            code: 'NETWORK_ERROR',
            error: 'Network request failed. Please check your connection.',
        })
        await app.docShot('errors-network-error')
    })
})
