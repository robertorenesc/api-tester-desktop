import { test, expect } from '../fixtures/app'
import { demoWorkspace } from '../fixtures/seed-data'
import { MOCK_URL } from '../fixtures/mock-server'

test.describe('Application launch', () => {
    test('first launch shows an empty workspace and creates the data file', async ({ app }) => {
        await expect(app.page.getByText('API Tester', { exact: true })).toBeVisible()
        await expect(app.sidebar.getByText('No collections found')).toBeVisible()
        await expect(app.requestTabs.getByRole('tab', { name: 'Request 1' })).toBeVisible()
        await expect(app.urlInput).toHaveValue('')
        await expect(app.methodSelect).toHaveText('GET')
        await expect(app.sendButton).toBeDisabled()
        await expect(app.saveButton).toBeDisabled()

        await app.expectSaved(d => Array.isArray(d.collections) && d.collections.length === 0,
            'empty data file to be created on first launch')

        await app.docShot('getting-started-first-launch')
    })

    test.describe('with an existing workspace', () => {
        test.use({ seed: demoWorkspace })

        test('loads saved collections from the data file', async ({ app }) => {
            await expect(app.collection('Users API')).toBeVisible()
            await expect(app.collection('Diagnostics')).toBeVisible()

            // Overview screenshot: a saved request opened and executed
            await app.collection('Users API').click()
            await app.savedRequest('GET', 'List users').click()
            await expect(app.urlInput).toHaveValue(`${MOCK_URL}/api/users`)
            await app.send()
            await expect(app.responseStatus).toHaveText('200 OK')
            await expect(app.responseBody).toContainText('Ada Lovelace')

            await app.docShot('getting-started-main-window')
        })
    })
})
