import { test, expect } from '../fixtures/app'
import { demoWorkspace } from '../fixtures/seed-data'
import { MOCK_URL } from '../fixtures/mock-server'

/**
 * Executable record of known product gaps (see docs/technical/known-issues.md).
 *
 * Each test describes the *desired* behaviour and is marked `test.fail()`, so the
 * suite stays green while the gap exists. When someone fixes the gap the test
 * starts passing, Playwright reports "expected to fail, but passed", and the
 * `test.fail()` marker (and the doc entry) must be removed.
 */
test.describe('Known issues', () => {
    test('KI-1: environment variables are substituted into requests', async ({ app }) => {
        test.fail(true, 'Variables can be defined but {{var}} placeholders are never resolved')
        await app.setUrl('{{baseUrl}}/api/users')
        await expect(app.sendButton).toBeEnabled({ timeout: 2_000 })
    })

    test('KI-2: the body of 4xx/5xx responses is displayed', async ({ app }) => {
        test.fail(true, 'ApiService throws on !response.ok and the server body is replaced by a synthetic error')
        await app.setUrl(`${MOCK_URL}/api/users/99`)
        await app.send()
        await expect(app.responseBody).toContainText('User not found', { timeout: 2_000 })
    })

    test('KI-3: x-www-form-urlencoded bodies are sent', async ({ app }) => {
        test.fail(true, 'The form-data table is local UI state and never reaches the request')
        await app.setMethod('POST')
        await app.setUrl(`${MOCK_URL}/api/echo`)
        await app.openOptionsTab('Body')
        await app.requestOptions.getByRole('radio', { name: 'x-www-form-urlencoded' }).check()
        await app.fillKeyValueTable(app.requestOptions, { name: 'Ada' })
        await app.send()
        await expect(app.responseBody).toContainText('name=Ada', { timeout: 2_000 })
    })

    test('KI-4: "Format" updates the body that is sent and saved', async ({ app }) => {
        test.fail(true, 'Format only rewrites the editor text; the request keeps the unformatted body')
        await app.setMethod('POST')
        await app.setUrl(`${MOCK_URL}/api/echo`)
        await app.setJsonBody('{"a":1}')
        await app.requestOptions.getByRole('button', { name: 'Format' }).click()
        await app.saveButton.click()
        const dialog = app.page.getByRole('dialog', { name: 'Save Request to Collection' })
        await dialog.getByRole('button', { name: 'Create Collection' }).click()
        await dialog.getByRole('textbox', { name: 'Create New Collection' }).fill('Formatting')
        await dialog.getByRole('button', { name: 'Save', exact: true }).click()
        await expect(dialog).toBeHidden()
        await app.expectSaved(d => d.collections[0]?.requests.length === 1, 'request to be saved')
        expect((await app.readData()).collections[0].requests[0].body).toBe('{\n  "a": 1\n}')
    })

    test.describe('with collections', () => {
        test.use({ seed: demoWorkspace })

        test('KI-5: "+" on a collapsed collection shows the new-request input', async ({ app }) => {
            test.fail(true, 'The input is rendered inside the collapsed folder, so nothing appears until it is expanded')
            await app.sidebar.getByRole('button', { name: 'Add request to Diagnostics' }).click()
            await expect(app.sidebar.getByPlaceholder('Request name')).toBeVisible({ timeout: 2_000 })
        })
    })
})
