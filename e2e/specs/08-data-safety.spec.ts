import fs from 'node:fs/promises'
import path from 'node:path'
import { test, expect } from '../fixtures/app'
import { demoWorkspace } from '../fixtures/seed-data'

// A data file that exists but can't be loaded must never be overwritten (TD-2, fixed).

const CORRUPT = JSON.stringify(demoWorkspace, null, 2).slice(0, 200) // truncated mid-write

const corruptBackups = async (dataFile: string) => {
    const dir = path.dirname(dataFile)
    const names = await fs.readdir(dir)
    return names.filter(n => n.startsWith(`${path.basename(dataFile)}.corrupt-`)).map(n => path.join(dir, n))
}

test.describe('Data safety', () => {
    test.describe('with a corrupt data file', () => {
        test.use({ seed: CORRUPT })

        test('moves the file aside, tells the user, and starts empty', async ({ app }) => {
            const alert = app.page.getByRole('alert')
            await expect(alert).toContainText("Your saved data couldn't be loaded")
            await expect(alert).toContainText('invalid JSON')
            await expect(alert).toContainText('.corrupt-')
            await expect(app.sidebar.getByText('No collections found')).toBeVisible()

            // The original bytes survive, byte for byte, in the backup
            await expect.poll(() => corruptBackups(app.dataFile)).toHaveLength(1)
            const [backup] = await corruptBackups(app.dataFile)
            expect(await fs.readFile(backup, 'utf-8')).toBe(CORRUPT)

            // The new data file is a fresh, valid workspace
            await app.expectSaved(d => d.collections.length === 0, 'fresh data file to be written')

            await app.docShot('data-corrupt-file-alert')

            await alert.getByRole('button', { name: 'Close' }).click()
            await expect(alert).toBeHidden()
        })
    })

    test.describe('with valid JSON that is not an API Tester file', () => {
        test.use({ seed: '{"hello": "world"}' })

        test('treats it as unreadable and keeps the original', async ({ app }) => {
            await expect(app.page.getByRole('alert')).toContainText('not a valid API Tester data file')
            await expect.poll(() => corruptBackups(app.dataFile)).toHaveLength(1)
            const [backup] = await corruptBackups(app.dataFile)
            expect(await fs.readFile(backup, 'utf-8')).toBe('{"hello": "world"}')
        })
    })

    test.describe('with a valid workspace', () => {
        test.use({ seed: demoWorkspace })

        test('an unreadable file is left untouched and saving is disabled', async ({ app }) => {
            test.skip(process.platform === 'win32', 'chmod does not restrict reads on Windows')
            const original = await fs.readFile(app.dataFile, 'utf-8')
            await app.close()
            await fs.chmod(app.dataFile, 0o000)
            try {
                await app.start()
                const alert = app.page.getByRole('alert')
                await expect(alert).toContainText('could not be read')
                await expect(alert).toContainText("changes won't be saved")

                // Make a change that would normally be auto-saved. Proving a write did NOT
                // happen needs a fixed wait past the 1 s auto-save debounce.
                await app.addCollection('Should not be written')
                await app.page.waitForTimeout(1500)
            } finally {
                await fs.chmod(app.dataFile, 0o644)
            }
            expect(await fs.readFile(app.dataFile, 'utf-8')).toBe(original)
            expect(await corruptBackups(app.dataFile)).toHaveLength(0)
        })

        test('saves leave no temp file behind and show no alert', async ({ app }) => {
            await app.addCollection('Atomic')
            await app.expectSaved(d => d.collections.some(c => c.name === 'Atomic'), 'new collection to be saved')
            await expect(app.page.getByRole('alert')).toHaveCount(0)

            const names = await fs.readdir(path.dirname(app.dataFile))
            expect(names.sort()).toEqual([path.basename(app.dataFile)])
        })
    })
})
