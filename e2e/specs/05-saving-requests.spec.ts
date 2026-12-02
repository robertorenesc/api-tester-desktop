import { test, expect } from '../fixtures/app'
import { demoWorkspace } from '../fixtures/seed-data'
import { MOCK_URL } from '../fixtures/mock-server'

test.describe('Saving requests', () => {
    test('Save is only enabled for a valid URL', async ({ app }) => {
        await expect(app.saveButton).toBeDisabled()
        await app.setUrl('example')
        await expect(app.saveButton).toBeDisabled()
        await app.setUrl(`${MOCK_URL}/api/users`)
        await expect(app.saveButton).toBeEnabled()
    })

    test('save into a new collection when none exist', async ({ app }) => {
        await app.setUrl(`${MOCK_URL}/api/users?role=admin`)
        await app.saveButton.click()

        const dialog = app.page.getByRole('dialog', { name: 'Save Request to Collection' })
        await expect(dialog).toContainText('No collections found. Create one to save your request.')
        await app.docShot('saving-dialog-empty', dialog)

        await dialog.getByRole('button', { name: 'Create Collection' }).click()
        await dialog.getByRole('textbox', { name: 'Create New Collection' }).fill('Users API')
        await app.docShot('saving-dialog-new-collection', dialog)
        await dialog.getByRole('button', { name: 'Save', exact: true }).click()
        await expect(dialog).toBeHidden()

        await app.collection('Users API').click()
        await expect(app.savedRequest('GET', 'Request 1')).toBeVisible()
        await app.expectSaved(d => {
            const req = d.collections[0]?.requests[0]
            return req?.title === 'Request 1'
                && req.url === `${MOCK_URL}/api/users?role=admin`
                && req.parameters.role === 'admin'
        })
    })

    const saveToNewCollection = async (app: import('../fixtures/app').ApiTesterApp, collection: string) => {
        await app.saveButton.click()
        const dialog = app.page.getByRole('dialog', { name: 'Save Request to Collection' })
        await dialog.getByRole('button', { name: 'Create Collection' }).click()
        await dialog.getByRole('textbox', { name: 'Create New Collection' }).fill(collection)
        await dialog.getByRole('button', { name: 'Save', exact: true }).click()
        await expect(dialog).toBeHidden()
    }

    test('"Format" updates the JSON body that is sent and saved', async ({ app }) => {
        await app.setMethod('POST')
        await app.setUrl(`${MOCK_URL}/api/echo`)
        await app.setJsonBody('{"a":1}')
        await app.requestOptions.getByRole('button', { name: 'Format' }).click()
        await saveToNewCollection(app, 'Formatting')
        await app.expectSaved(d => d.collections[0]?.requests[0]?.body === '{\n  "a": 1\n}', 'formatted body to be saved')
    })

    test('the body type is saved and restored after a restart', async ({ app }) => {
        await app.setMethod('POST')
        await app.setUrl(`${MOCK_URL}/api/echo`)
        await app.setTextBody('plain text')
        // A distinct name: opening a saved request whose title matches an open tab
        // ("Request 1" after a restart) only switches to that tab
        await app.page.getByRole('heading', { name: 'Request 1', exact: true }).click()
        await app.page.getByRole('textbox').first().fill('Plain note')
        await app.page.getByRole('textbox').first().press('Enter')
        await saveToNewCollection(app, 'Bodies')
        await app.expectSaved(d => d.collections[0]?.requests[0]?.bodyType === 'text', 'body type to be saved')

        await app.restart()
        await app.collection('Bodies').click()
        await app.savedRequest('POST', 'Plain note').click()
        await app.openOptionsTab('Body')
        await expect(app.requestOptions.getByRole('radio', { name: 'Text' })).toBeChecked()
        await expect(app.requestOptions.locator('.cm-content')).toHaveText('plain text')
    })

    test.describe('with existing collections', () => {
        test.use({ seed: demoWorkspace })

        test('save into an existing collection', async ({ app }) => {
            await app.setMethod('POST')
            await app.setUrl(`${MOCK_URL}/api/echo`)
            await app.saveButton.click()

            const dialog = app.page.getByRole('dialog', { name: 'Save Request to Collection' })
            const save = dialog.getByRole('button', { name: 'Save', exact: true })
            await expect(save).toBeDisabled()
            await dialog.getByRole('button', { name: /^Diagnostics/ }).click()
            await expect(save).toBeEnabled()
            await app.docShot('saving-dialog-select', dialog)
            await save.click()

            await app.collection('Diagnostics').click()
            await expect(app.savedRequest('POST', 'Request 1')).toBeVisible()
            await app.expectSaved(d => d.collections[1].requests.some(r => r.title === 'Request 1' && r.method === 'POST'))
        })

        test('saving a request with an existing name asks before overriding', async ({ app }) => {
            await app.collection('Users API').click()
            await app.savedRequest('GET', 'List users').click()
            await app.setUrl(`${MOCK_URL}/api/users?role=editor`)
            await app.saveButton.click()

            const dialog = app.page.getByRole('dialog', { name: 'Save Request to Collection' })
            await dialog.getByRole('button', { name: /^Users API/ }).click()
            await dialog.getByRole('button', { name: 'Save', exact: true }).click()

            const confirm = app.page.getByRole('dialog', { name: 'Override Existing Request?' })
            await expect(confirm).toContainText('There is already a request with the name "List users" in this collection.')
            await app.docShot('saving-override', confirm)
            await confirm.getByRole('button', { name: 'Override' }).click()

            await app.expectSaved(d => {
                const matches = d.collections[0].requests.filter(r => r.title === 'List users')
                return matches.length === 1 && matches[0].url.endsWith('?role=editor')
            })
        })
    })
})
