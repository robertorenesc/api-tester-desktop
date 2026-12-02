import { test, expect } from '../fixtures/app'
import { demoWorkspace } from '../fixtures/seed-data'
import { MOCK_URL } from '../fixtures/mock-server'

test.describe('Collections', () => {
    test('create a collection and add requests to it', async ({ app }) => {
        await app.sidebar.getByRole('button', { name: 'Add Collection' }).click()
        await app.sidebar.getByPlaceholder('Collection name').fill('Payments API')
        await app.docShot('collections-add', app.sidebar)
        await app.sidebar.getByRole('button', { name: 'Add', exact: true }).click()
        await expect(app.collection('Payments API')).toBeVisible()
        await expect(app.sidebar.getByText('No collections found')).toBeHidden()

        await app.collection('Payments API').click() // expand
        await app.sidebar.getByRole('button', { name: 'Add request to Payments API' }).click()
        await app.sidebar.getByPlaceholder('Request name').fill('List invoices')
        await app.docShot('collections-add-request', app.sidebar)
        await app.sidebar.getByPlaceholder('Request name').press('Enter')

        await expect(app.savedRequest('GET', 'List invoices')).toBeVisible()
        await app.expectSaved(d => d.collections[0]?.name === 'Payments API'
            && d.collections[0].requests[0]?.title === 'List invoices')
    })

    test('collection names are validated', async ({ app }) => {
        await app.addCollection('Users API')
        await app.sidebar.getByRole('button', { name: 'Add Collection' }).click()
        const input = app.sidebar.getByPlaceholder('Collection name')
        const add = app.sidebar.getByRole('button', { name: 'Add', exact: true })

        await input.fill('Users/Admin')
        await expect(app.sidebar.getByText('Name can only contain letters, numbers, spaces, hyphens, and underscores')).toBeVisible()
        await expect(add).toBeDisabled()
        await app.docShot('collections-validation', app.sidebar)

        await input.fill('users api')
        await expect(app.sidebar.getByText('Collection already exists')).toBeVisible()
        await expect(add).toBeDisabled()

        await input.fill('x'.repeat(51))
        await expect(app.sidebar.getByText('Name must be 50 characters or less')).toBeVisible()

        await input.press('Escape')
        await expect(input).toBeHidden()
    })

    test.describe('with saved requests', () => {
        test.use({ seed: demoWorkspace })

        test('expanding a collection lists its requests with colour-coded methods', async ({ app }) => {
            await app.collection('Users API').click()
            await expect(app.savedRequest('GET', 'List users')).toBeVisible()
            await expect(app.savedRequest('GET', 'Get user by id')).toBeVisible()
            await expect(app.savedRequest('POST', 'Create user')).toBeVisible()
            await expect(app.savedRequest('DELETE', 'Delete user')).toBeVisible()
            await app.collection('Diagnostics').click()
            await expect(app.savedRequest('PUT', 'Echo')).toBeVisible()
            await app.docShot('collections-tree', app.sidebar)

            // Collapse again
            await app.collection('Diagnostics').click()
            await expect(app.savedRequest('PUT', 'Echo')).toBeHidden()
        })

        test('clicking a saved request opens it in a new tab with all its settings', async ({ app }) => {
            await app.collection('Users API').click()
            await app.savedRequest('POST', 'Create user').click()

            await expect(app.requestTabs.getByRole('tab', { name: 'Create user' })).toHaveAttribute('aria-selected', 'true')
            await expect(app.methodSelect).toHaveText('POST')
            await expect(app.urlInput).toHaveValue(`${MOCK_URL}/api/users`)
            await app.openOptionsTab('Body')
            await expect(app.requestOptions.getByRole('radio', { name: 'JSON' })).toBeChecked()
            await expect(app.requestOptions.locator('.cm-content')).toContainText('Katherine Johnson')
            await app.docShot('collections-open-request')

            await app.send()
            await expect(app.responseStatus).toHaveText('201 Created')
        })

        test('saved path parameter values are restored', async ({ app }) => {
            await app.collection('Users API').click()
            await app.savedRequest('GET', 'Get user by id').click()
            await app.openOptionsTab('Parameters')
            const pathTable = app.requestOptions.locator('div', { has: app.page.getByText('Path Parameters', { exact: true }) }).last()
            await expect(pathTable.getByPlaceholder('Value').first()).toHaveValue('2')
            await app.send()
            expect(await app.responseJson()).toMatchObject({ name: 'Alan Turing' })
        })

        test('deleting a request asks for confirmation', async ({ app }) => {
            await app.collection('Users API').click()
            await app.sidebar.getByRole('button', { name: 'Delete request Delete user' }).click()

            const dialog = app.page.getByRole('dialog', { name: 'Delete Request' })
            await expect(dialog).toContainText('Are you sure you want to delete "Delete user"?')
            await dialog.getByRole('button', { name: 'Cancel' }).click()
            await expect(app.savedRequest('DELETE', 'Delete user')).toBeVisible()

            await app.sidebar.getByRole('button', { name: 'Delete request Delete user' }).click()
            await app.page.getByRole('dialog', { name: 'Delete Request' }).getByRole('button', { name: 'Delete' }).click()
            await expect(app.savedRequest('DELETE', 'Delete user')).toBeHidden()
            await app.expectSaved(d => d.collections[0].requests.length === 3)
        })

        test('deleting a collection removes all its requests', async ({ app }) => {
            await app.sidebar.getByRole('button', { name: 'Delete collection Users API' }).click()
            const dialog = app.page.getByRole('dialog', { name: 'Delete Collection' })
            await expect(dialog).toContainText('This will also delete all requests in this collection.')
            await app.docShot('collections-delete-confirmation', dialog)

            await dialog.getByRole('button', { name: 'Delete' }).click()
            await expect(app.collection('Users API')).toBeHidden()
            await app.expectSaved(d => d.collections.length === 1 && d.collections[0].name === 'Diagnostics')
        })

        test('the collections panel can be collapsed', async ({ app }) => {
            await app.sidebar.getByRole('button', { name: 'Collapse collections panel' }).click()
            await expect(app.collection('Users API')).toBeHidden()
            await app.docShot('collections-panel-collapsed')
            await app.sidebar.getByRole('button', { name: 'Expand collections panel' }).click()
            await expect(app.collection('Users API')).toBeVisible()
        })
    })

    test('collections persist across restarts', async ({ app }) => {
        await app.addCollection('Persistent')
        await app.addRequestToCollection('Persistent', 'Health check')
        await app.expectSaved(d => d.collections[0]?.requests.length === 1)

        await app.restart()
        await app.collection('Persistent').click()
        await expect(app.savedRequest('GET', 'Health check')).toBeVisible()
    })
})
