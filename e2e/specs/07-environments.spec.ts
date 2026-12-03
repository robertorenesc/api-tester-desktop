import { test, expect } from '../fixtures/app'
import { demoWorkspace } from '../fixtures/seed-data'
import { MOCK_URL } from '../fixtures/mock-server'

test.describe('Environments and variables', () => {
    test('create an environment with variables', async ({ app }) => {
        await app.page.getByRole('button', { name: 'Variables' }).click()
        const dialog = app.page.getByRole('dialog', { name: 'Environment Variables' })
        await expect(dialog.getByText('No environments found')).toBeVisible()
        await app.docShot('environments-empty', dialog)

        await dialog.getByRole('button', { name: 'Add Environment' }).click()
        await dialog.getByPlaceholder('Environment name').fill('Local')
        await dialog.getByRole('button', { name: 'Add', exact: true }).click()
        await expect(dialog.getByText('Variables - Local')).toBeVisible()

        await app.fillKeyValueTable(dialog, { baseUrl: MOCK_URL, token: 'local-dev-token' })
        await app.docShot('environments-variables', dialog)
        await dialog.getByRole('button', { name: 'Save' }).click()
        await expect(dialog).toBeHidden()

        await app.expectSaved(d => d.environments.length === 1
            && d.environments[0].name === 'Local'
            && d.environments[0].variables.baseUrl === MOCK_URL
            && d.environments[0].variables.token === 'local-dev-token')

        // Re-opening shows the saved values
        await app.page.getByRole('button', { name: 'Variables' }).click()
        await expect(dialog.getByPlaceholder('Key').first()).toHaveValue('baseUrl')
        await expect(dialog.getByPlaceholder('Value').nth(1)).toHaveValue('local-dev-token')
    })

    test('cancel discards unsaved changes', async ({ app }) => {
        await app.page.getByRole('button', { name: 'Variables' }).click()
        const dialog = app.page.getByRole('dialog', { name: 'Environment Variables' })
        await dialog.getByRole('button', { name: 'Add Environment' }).click()
        await dialog.getByPlaceholder('Environment name').fill('Throwaway')
        await dialog.getByPlaceholder('Environment name').press('Enter')
        await dialog.getByRole('button', { name: 'Cancel' }).click()

        await app.page.getByRole('button', { name: 'Variables' }).click()
        await expect(dialog.getByText('No environments found')).toBeVisible()
    })

    test.describe('with existing environments', () => {
        test.use({ seed: demoWorkspace })

        test('switch between environments and delete one', async ({ app }) => {
            await app.page.getByRole('button', { name: 'Variables' }).click()
            const dialog = app.page.getByRole('dialog', { name: 'Environment Variables' })
            await expect(dialog.getByText('Variables - Local')).toBeVisible()

            await dialog.getByRole('button', { name: 'Staging', exact: true }).click()
            await expect(dialog.getByText('Variables - Staging')).toBeVisible()
            await expect(dialog.getByPlaceholder('Value').first()).toHaveValue('https://staging.example.com')
            await app.docShot('environments-multiple', dialog)

            // Names must be unique: the environment selector refers to them by name
            await dialog.getByRole('button', { name: 'Add Environment' }).click()
            await dialog.getByPlaceholder('Environment name').fill('Local')
            await expect(dialog.getByText('An environment with this name already exists')).toBeVisible()
            await expect(dialog.getByRole('button', { name: 'Add', exact: true })).toBeDisabled()
            // Escape cancels the new name only; the dialog and its changes stay
            await dialog.getByPlaceholder('Environment name').press('Escape')
            await expect(dialog.getByPlaceholder('Environment name')).toBeHidden()
            await expect(dialog.getByRole('button', { name: 'Add Environment' })).toBeVisible()

            await dialog.getByRole('button', { name: 'Delete environment Staging' }).click()
            await expect(dialog.getByRole('button', { name: 'Staging', exact: true })).toBeHidden()
            // The last environment cannot be deleted
            await expect(dialog.getByRole('button', { name: 'Delete environment Local' })).toHaveCount(0)

            await dialog.getByRole('button', { name: 'Save' }).click()
            await app.expectSaved(d => d.environments.length === 1 && d.environments[0].name === 'Local')
        })
    })

    test.describe('using variables in requests', () => {
        test.use({ seed: demoWorkspace })

        test('the selected environment fills in the URL and query parameters', async ({ app }) => {
            await expect(app.environmentSelect).toHaveText('No environment')
            await app.setUrl('{{baseUrl}}/api/echo?token={{token}}')
            // The query parameter table follows a URL that starts with a variable
            await app.openOptionsTab('Parameters')
            await expect(app.requestOptions.getByPlaceholder('Value').first()).toHaveValue('{{token}}')

            await app.selectEnvironment('Local')
            await expect(app.page.getByText(`Sends to ${MOCK_URL}/api/echo?token=local-dev-token`)).toBeVisible()
            await app.docShot('environments-selected')
            await app.send()
            await expect(app.responseStatus).toHaveText('200 OK')
            expect(await app.responseJson()).toMatchObject({ path: '/api/echo', query: { token: 'local-dev-token' } })

            // The choice is saved, and switching environment changes what is sent
            await app.expectSaved(d => d.activeEnvironment === 'Local')
            await app.selectEnvironment('Staging')
            await expect(app.page.getByText('Sends to https://staging.example.com/api/echo?token=staging-token')).toBeVisible()
            await app.expectSaved(d => d.activeEnvironment === 'Staging')
            // The request keeps the variables, not the values
            await expect(app.urlInput).toHaveValue('{{baseUrl}}/api/echo?token={{token}}')
        })

        test('editing a query parameter keeps the URL variables', async ({ app }) => {
            await app.selectEnvironment('Local')
            await app.setUrl('{{baseUrl}}/api/echo')
            await app.openOptionsTab('Parameters')
            await app.fillKeyValueTable(app.requestOptions, { auth: '{{token}}' })
            await expect(app.urlInput).toHaveValue('{{baseUrl}}/api/echo?auth={{token}}')
            await app.send()
            expect(await app.responseJson()).toMatchObject({ query: { auth: 'local-dev-token' } })
        })

        test('path parameter values can use variables', async ({ app }) => {
            await app.selectEnvironment('Local')
            await app.setUrl('{{baseUrl}}/api/echo/:id')
            await app.openOptionsTab('Parameters')
            await app.fillKeyValueTable(app.requestOptions, { id: '{{token}}' }, 'Path Parameters')
            await app.send()
            expect(await app.responseJson()).toMatchObject({ path: '/api/echo/local-dev-token' })
        })

        test('unknown variables block sending and say why', async ({ app }) => {
            await app.setUrl('{{baseUrl}}/api/users')
            await expect(app.page.getByText('Select an environment to use {{baseUrl}}')).toBeVisible()
            await expect(app.sendButton).toBeDisabled()
            // It can still be saved, to use with another environment later
            await expect(app.saveButton).toBeEnabled()

            await app.selectEnvironment('Local')
            await expect(app.sendButton).toBeEnabled()
            await app.setUrl('{{baseUrl}}/api/users/{{userId}}')
            await expect(app.page.getByText('Not defined in "Local": {{userId}}')).toBeVisible()
            await expect(app.sendButton).toBeDisabled()
            await app.docShot('environments-unknown-variable')
        })

        test('the selection survives a restart', async ({ app }) => {
            await app.selectEnvironment('Staging')
            await app.expectSaved(d => d.activeEnvironment === 'Staging')
            await app.restart()
            await expect(app.environmentSelect).toHaveText('Staging')
        })
    })
})
