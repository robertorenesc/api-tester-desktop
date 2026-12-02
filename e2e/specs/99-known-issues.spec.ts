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

    test.describe('with collections', () => {
        test.use({ seed: demoWorkspace })

        test('KI-5: "+" on a collapsed collection shows the new-request input', async ({ app }) => {
            test.fail(true, 'The input is rendered inside the collapsed folder, so nothing appears until it is expanded')
            await app.sidebar.getByRole('button', { name: 'Add request to Diagnostics' }).click()
            await expect(app.sidebar.getByPlaceholder('Request name')).toBeVisible({ timeout: 2_000 })
        })
    })
})
