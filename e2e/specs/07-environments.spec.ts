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

            await dialog.getByRole('button', { name: 'Delete environment Staging' }).click()
            await expect(dialog.getByRole('button', { name: 'Staging', exact: true })).toBeHidden()
            // The last environment cannot be deleted
            await expect(dialog.getByRole('button', { name: 'Delete environment Local' })).toHaveCount(0)

            await dialog.getByRole('button', { name: 'Save' }).click()
            await app.expectSaved(d => d.environments.length === 1 && d.environments[0].name === 'Local')
        })
    })
})
