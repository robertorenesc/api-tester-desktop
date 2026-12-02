import { test, expect } from '../fixtures/app'
import { demoWorkspace } from '../fixtures/seed-data'
import { MOCK_URL } from '../fixtures/mock-server'

test.describe('Request tabs', () => {
    test('open, switch between and close tabs; each keeps its own state', async ({ app }) => {
        const tab = (name: string) => app.requestTabs.getByRole('tab', { name })

        await app.setUrl(`${MOCK_URL}/api/users`)
        await app.page.getByRole('tab', { name: 'New request tab' }).click()
        await expect(tab('Request 2')).toHaveAttribute('aria-selected', 'true')
        await expect(app.urlInput).toHaveValue('')

        await app.setMethod('POST')
        await app.setUrl(`${MOCK_URL}/api/echo`)

        await tab('Request 1').click()
        await expect(app.urlInput).toHaveValue(`${MOCK_URL}/api/users`)
        await expect(app.methodSelect).toHaveText('GET')
        await app.page.getByRole('tab', { name: 'New request tab' }).click()
        await tab('Request 1').click()
        await app.docShot('tabs-multiple')

        await tab('Request 2').click()
        await expect(app.methodSelect).toHaveText('POST')

        await app.page.getByLabel('Close Request 2').click()
        await expect(tab('Request 2')).toBeHidden()
        await expect(tab('Request 1')).toBeVisible()
    })

    test('the last remaining tab cannot be closed', async ({ app }) => {
        await expect(app.requestTabs.getByRole('tab', { name: 'Request 1' })).toBeVisible()
        await expect(app.page.getByLabel('Close Request 1')).toHaveCount(0)
    })

    test('rename a request by clicking its title', async ({ app }) => {
        await app.page.getByRole('heading', { name: 'Request 1', exact: true }).click()
        const nameInput = app.page.getByRole('textbox').first()
        await nameInput.fill('Get all users')
        await app.docShot('tabs-rename')
        await nameInput.press('Enter')

        await expect(app.page.getByRole('heading', { name: 'Get all users', exact: true })).toBeVisible()
        await expect(app.requestTabs.getByRole('tab', { name: 'Get all users' })).toBeVisible()

        // Escape cancels an edit
        await app.page.getByRole('heading', { name: 'Get all users', exact: true }).click()
        await app.page.getByRole('textbox').first().fill('Discarded')
        await app.page.getByRole('textbox').first().press('Escape')
        await expect(app.page.getByRole('heading', { name: 'Get all users', exact: true })).toBeVisible()
    })

    test.describe('with saved requests', () => {
        test.use({ seed: demoWorkspace })

        test('opening an already-open saved request switches to its tab', async ({ app }) => {
            await app.collection('Users API').click()
            await app.savedRequest('GET', 'List users').click()
            await app.savedRequest('POST', 'Create user').click()
            await expect(app.requestTabs.getByRole('tab')).toHaveCount(4) // 3 requests + "new tab" button

            await app.savedRequest('GET', 'List users').click()
            await expect(app.requestTabs.getByRole('tab')).toHaveCount(4)
            await expect(app.requestTabs.getByRole('tab', { name: 'List users' })).toHaveAttribute('aria-selected', 'true')
        })
    })
})
