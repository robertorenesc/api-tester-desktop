import { test, expect } from '../fixtures/app'
import { MOCK_URL } from '../fixtures/mock-server'

type Echo = { method: string; query: Record<string, string>; headers: Record<string, string>; body: unknown }

test.describe('Importing cURL commands', () => {
    test('Import opens the command in a new tab with method, URL, headers and JSON body', async ({ app }) => {
        await app.importButton.click()
        await expect(app.importDialog).toBeVisible()
        await app.importDialog.getByRole('textbox', { name: 'cURL command' }).fill(
            `curl -X POST '${MOCK_URL}/api/echo?source=curl' \\
  -H 'Content-Type: application/json' \\
  -H 'X-Request-Id: import-123' \\
  -d '{"name": "Ada Lovelace", "role": "admin"}'`)
        await app.docShot('curl-import-dialog', app.importDialog)
        await app.importDialog.getByRole('button', { name: 'Import', exact: true }).click()
        await expect(app.importDialog).toBeHidden()

        // New tab, selected, named after the request; the original tab is untouched
        await expect(app.requestTabs.getByRole('tab')).toHaveCount(3) // Request 1, imported, "+"
        await expect(app.requestTabs.getByRole('tab', { name: 'POST /api/echo' })).toHaveAttribute('aria-selected', 'true')
        await expect(app.methodSelect).toHaveText('POST')
        await expect(app.urlInput).toHaveValue(`${MOCK_URL}/api/echo?source=curl`)

        await app.openOptionsTab('Headers')
        await expect(app.requestOptions.getByPlaceholder('Key').nth(1)).toHaveValue('X-Request-Id')
        await app.openOptionsTab('Parameters')
        await expect(app.requestOptions.getByPlaceholder('Key').first()).toHaveValue('source')
        await app.openOptionsTab('Body')
        await expect(app.requestOptions.getByRole('radio', { name: 'JSON' })).toBeChecked()
        await app.docShot('curl-imported-request')

        await app.send()
        const echo = await app.responseJson<Echo>()
        expect(echo.method).toBe('POST')
        expect(echo.query).toEqual({ source: 'curl' })
        expect(echo.headers['x-request-id']).toBe('import-123')
        expect(echo.headers['content-type']).toBe('application/json')
        expect(echo.body).toEqual({ name: 'Ada Lovelace', role: 'admin' })
    })

    test('pasting a curl command into the URL field imports it into a new tab', async ({ app }) => {
        await app.setUrl(`${MOCK_URL}/api/users`) // the current tab keeps its URL
        await app.pasteIntoUrl(`curl ${MOCK_URL}/api/users/2 -H 'Accept: application/json'`)

        await expect(app.requestTabs.getByRole('tab', { name: 'GET /api/users/2' })).toHaveAttribute('aria-selected', 'true')
        await expect(app.urlInput).toHaveValue(`${MOCK_URL}/api/users/2`)
        await app.send()
        expect(await app.responseJson()).toMatchObject({ name: 'Alan Turing' })

        await app.requestTabs.getByRole('tab', { name: 'Request 1' }).click()
        await expect(app.urlInput).toHaveValue(`${MOCK_URL}/api/users`)
    })

    test('form data (-d) is imported as an x-www-form-urlencoded body', async ({ app }) => {
        await app.importCurl(`curl ${MOCK_URL}/api/echo -d 'name=Ada' --data-urlencode 'note=a & b'`)

        await app.openOptionsTab('Body')
        await expect(app.requestOptions.getByRole('radio', { name: 'x-www-form-urlencoded' })).toBeChecked()
        await expect(app.requestOptions.getByPlaceholder('Value').nth(1)).toHaveValue('a & b')

        await app.send()
        const echo = await app.responseJson<Echo>()
        expect(echo.method).toBe('POST')
        expect(echo.headers['content-type']).toBe('application/x-www-form-urlencoded')
        expect(echo.body).toBe('name=Ada&note=a%20%26%20b')
    })

    test('a raw body is imported as Text and sent unchanged', async ({ app }) => {
        await app.importCurl(`curl -X PUT ${MOCK_URL}/api/echo -H 'Content-Type: text/csv' --data-raw $'id,name\\n1,Ada'`)

        await app.openOptionsTab('Body')
        await expect(app.requestOptions.getByRole('radio', { name: 'Text' })).toBeChecked()

        await app.send()
        const echo = await app.responseJson<Echo>()
        expect(echo.headers['content-type']).toBe('text/csv')
        expect(echo.body).toBe('id,name\n1,Ada')
    })

    test('an invalid command shows an error and imports nothing', async ({ app }) => {
        await app.importCurl(`curl -F 'avatar=@photo.png' ${MOCK_URL}/api/users`)

        const alert = app.importDialog.getByRole('alert')
        await expect(alert).toContainText("This isn't a valid cURL command")
        await expect(alert).toContainText('Option -F isn\'t supported (multipart form uploads (-F))')
        await app.docShot('curl-import-error', app.importDialog)
        // The text is kept so it can be fixed; nothing was imported
        await expect(app.importDialog.getByRole('textbox', { name: 'cURL command' })).toHaveValue(/avatar=@photo.png/)

        // Editing the command clears the error; Cancel closes without importing
        await app.importDialog.getByRole('textbox', { name: 'cURL command' }).fill('curl')
        await expect(alert).toBeHidden()
        await app.importDialog.getByRole('button', { name: 'Cancel' }).click()
        await expect(app.importDialog).toBeHidden()
        await expect(app.requestTabs.getByRole('tab')).toHaveCount(2) // Request 1, "+"
    })

    test('pasting an invalid curl command into the URL field shows the error popup', async ({ app }) => {
        await app.pasteIntoUrl(`curl ${MOCK_URL}/api/users | jq .`)

        await expect(app.importDialog.getByRole('alert')).toContainText('pipes, redirects and multiple commands')
        await expect(app.importDialog.getByRole('textbox', { name: 'cURL command' })).toHaveValue(/\| jq/)
        await app.importDialog.getByRole('button', { name: 'Cancel' }).click()
        await expect(app.urlInput).toHaveValue('') // nothing was pasted into the URL
        await expect(app.requestTabs.getByRole('tab')).toHaveCount(2)
    })
})
