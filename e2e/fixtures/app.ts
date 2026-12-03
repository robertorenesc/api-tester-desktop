import { test as base, expect, _electron as electron, type ElectronApplication, type Locator, type Page } from '@playwright/test'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import type http from 'node:http'
import { fileURLToPath } from 'node:url'
import { startMockServer } from './mock-server'
import type { AppData } from '../../src/types/storage'

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const DOCS_IMAGES = path.join(REPO_ROOT, 'docs/user/images')

/** True when screenshots for the user guide should be (re)written. */
export const UPDATE_DOC_SCREENSHOTS = process.env.DOCS_SCREENSHOTS === '1'

/**
 * Page object for the API Tester window. Locators use roles and accessible
 * names (not CSS classes) so tests describe what the user sees.
 */
export class ApiTesterApp {
    electronApp!: ElectronApplication
    page!: Page

    constructor(readonly dataFile: string) {}

    async start() {
        Object.assign(this, await launch(this.dataFile))
    }

    /** Close the app and start it again on the same data file (persistence checks). */
    async restart() {
        await this.electronApp.close()
        await this.start()
    }

    async close() {
        await this.electronApp?.close().catch(() => {})
    }

    // ---- Regions -------------------------------------------------------
    get sidebar() { return this.page.getByRole('navigation', { name: 'Collections' }) }
    get requestTabs() { return this.page.getByRole('tablist', { name: 'Open requests' }) }
    get requestOptions() { return this.page.getByRole('region', { name: 'Request options' }) }
    get response() { return this.page.getByRole('region', { name: 'Response' }) }

    // ---- Request bar ---------------------------------------------------
    get urlInput() { return this.page.getByRole('textbox', { name: 'URL' }) }
    get methodSelect() { return this.page.getByRole('combobox', { name: /Method/ }) }
    get sendButton() { return this.page.getByRole('button', { name: /^(Send|Sending\.\.\.)$/ }) }
    get saveButton() { return this.page.getByRole('button', { name: 'Save', exact: true }) }

    /** Body of the response viewer (read-only CodeMirror). */
    get responseBody() { return this.response.locator('.cm-content') }
    /** Status line next to the "Response" title, e.g. "200 OK". */
    get responseStatus() { return this.response.locator('h6 > span').first() }

    async setMethod(method: string) {
        await this.methodSelect.click()
        await this.page.getByRole('option', { name: method, exact: true }).click()
    }

    async setUrl(url: string) {
        await this.urlInput.fill(url)
    }

    /** Click Send and wait until the request has settled and the UI is idle again. */
    async send() {
        const settled = Promise.race([
            this.page.waitForEvent('requestfinished', r => r.method() !== 'OPTIONS'),
            this.page.waitForEvent('requestfailed', r => r.method() !== 'OPTIONS'),
        ])
        await this.sendButton.click()
        await settled
        await expect(this.response).toHaveAttribute('aria-busy', 'false')
        await expect(this.responseStatus).toBeVisible()
    }

    async openOptionsTab(name: 'Headers' | 'Parameters' | 'Body') {
        await this.requestOptions.getByRole('tab', { name }).click()
    }

    async openResponseTab(name: 'Body' | 'Headers') {
        await this.response.getByRole('tab', { name }).click()
    }

    /** Fill a key/value table (headers, params, form data, variables) row by row. */
    async fillKeyValueTable(scope: Locator, rows: Record<string, string>, tableTitle?: string) {
        const table = tableTitle
            ? scope.locator('div', { has: this.page.getByText(tableTitle, { exact: true }) }).last()
            : scope
        let index = 0
        for (const [key, value] of Object.entries(rows)) {
            await table.getByPlaceholder('Key').nth(index).fill(key)
            await table.getByPlaceholder('Value').nth(index).fill(value)
            index++
        }
    }

    /** Type into the request body JSON editor (insertText bypasses bracket auto-closing). */
    async setJsonBody(json: string) {
        await this.openOptionsTab('Body')
        await this.requestOptions.getByRole('radio', { name: 'JSON' }).check()
        await this.requestOptions.locator('.cm-content').click()
        await this.page.keyboard.insertText(json)
    }

    /** Type into the request body Text editor. */
    async setTextBody(text: string) {
        await this.openOptionsTab('Body')
        await this.requestOptions.getByRole('radio', { name: 'Text' }).check()
        await this.requestOptions.locator('.cm-content').click()
        await this.page.keyboard.insertText(text)
    }

    // ---- cURL import ----------------------------------------------------
    get environmentSelect() { return this.page.getByRole('combobox', { name: 'Environment' }) }

    /** Choose the environment whose variables are applied; `null` for none. */
    async selectEnvironment(name: string | null) {
        await this.environmentSelect.click()
        await this.page.getByRole('option', { name: name ?? 'No environment', exact: true }).click()
        await expect(this.environmentSelect).toHaveText(name ?? 'No environment')
    }

    get importButton() { return this.page.getByRole('button', { name: 'Import', exact: true }) }
    get importDialog() { return this.page.getByRole('dialog', { name: 'Import cURL' }) }

    /** Open the Import dialog, paste `command` and click Import. */
    async importCurl(command: string) {
        await this.importButton.click()
        await this.importDialog.getByRole('textbox', { name: 'cURL command' }).fill(command)
        await this.importDialog.getByRole('button', { name: 'Import', exact: true }).click()
    }

    /** Paste `text` into the URL field through a real clipboard paste event. */
    async pasteIntoUrl(text: string) {
        await this.urlInput.click()
        await this.urlInput.evaluate((el, value) => {
            const data = new DataTransfer()
            data.setData('text/plain', value)
            el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }))
        }, text)
    }

    /** Text currently shown in the response body viewer. */
    async responseText(): Promise<string> {
        return this.responseBody.evaluate(el =>
            Array.from(el.querySelectorAll('.cm-line')).map(l => l.textContent).join('\n'))
    }

    /**
     * Parsed JSON shown in the response body viewer. Retries until the viewer
     * holds valid JSON other than the initial placeholder.
     */
    async responseJson<T = unknown>(): Promise<T> {
        let parsed: unknown
        await expect.poll(async () => {
            try {
                parsed = JSON.parse(await this.responseText())
                return !(parsed && typeof parsed === 'object' && 'message' in parsed
                    && (parsed as { message: string }).message === 'Response will appear here')
            } catch {
                return false
            }
        }, { message: 'response viewer to contain JSON' }).toBe(true)
        return parsed as T
    }

    // ---- Collections ---------------------------------------------------
    collection(name: string) {
        return this.sidebar.getByRole('button', { name, exact: true })
    }

    savedRequest(method: string, title: string) {
        return this.sidebar.getByRole('button', { name: `${method} - ${title}` })
    }

    async addCollection(name: string) {
        await this.sidebar.getByRole('button', { name: 'Add Collection' }).click()
        await this.sidebar.getByPlaceholder('Collection name').fill(name)
        await this.sidebar.getByRole('button', { name: 'Add', exact: true }).click()
        await expect(this.collection(name)).toBeVisible()
    }

    async addRequestToCollection(collection: string, requestName: string) {
        await this.sidebar.getByRole('button', { name: `Add request to ${collection}` }).click()
        if (!(await this.sidebar.getByPlaceholder('Request name').isVisible())) {
            // The inline input lives inside the collapsible folder
            await this.collection(collection).click()
        }
        await this.sidebar.getByPlaceholder('Request name').fill(requestName)
        await this.sidebar.getByPlaceholder('Request name').press('Enter')
    }

    // ---- Persistence ---------------------------------------------------
    async readData(): Promise<AppData> {
        return JSON.parse(await fs.readFile(this.dataFile, 'utf-8')) as AppData
    }

    /** Wait until the debounced auto-save (1 s) has written the expected state. */
    async expectSaved(predicate: (data: AppData) => boolean, message = 'data file to contain the change') {
        await expect.poll(async () => {
            try {
                return predicate(await this.readData())
            } catch {
                return false
            }
        }, { message, timeout: 10_000 }).toBe(true)
    }

    // ---- Documentation screenshots -------------------------------------
    /**
     * Capture a screenshot for the user guide. No-op unless DOCS_SCREENSHOTS=1,
     * so ordinary test runs never touch the committed images.
     */
    async docShot(name: string, target?: Locator) {
        if (!UPDATE_DOC_SCREENSHOTS) return
        // Park the mouse on the (inert) title bar so no hover state leaks into the image
        await this.page.mouse.move(700, 5)
        await this.page.waitForTimeout(350) // let MUI ripples/transitions settle
        const file = path.join(DOCS_IMAGES, `${name}.png`)
        const options = { path: file, animations: 'disabled', caret: 'hide' } as const
        if (target) await target.screenshot(options)
        else await this.page.screenshot(options)
    }
}

const launch = async (dataFile: string) => {
    const env = { ...process.env, API_TESTER_DATA_FILE: dataFile } as Record<string, string>
    // Keep the window hidden so tests don't steal focus. E2E_HEADED=1 shows it (debugging).
    if (!process.env.E2E_HEADED) env.API_TESTER_BACKGROUND = '1'
    delete env.VITE_DEV_SERVER_URL // always load the production bundle from dist/
    const electronApp = await electron.launch({
        args: [REPO_ROOT, '--force-device-scale-factor=1'],
        cwd: REPO_ROOT,
        env,
    })
    const page = await electronApp.firstWindow()
    await page.setViewportSize({ width: 1400, height: 860 })
    await page.waitForLoadState('domcontentloaded')
    // Disable CSS transitions/animations: MUI's Collapse moves sidebar rows for ~300 ms,
    // and a click dispatched mid-animation can land on the row that is sliding past.
    await page.addStyleTag({
        content: '*, *::before, *::after { transition: none !important; animation: none !important; }',
    })
    await expect(page.getByRole('navigation', { name: 'Collections' })).toBeVisible()
    return { electronApp, page }
}

type TestFixtures = {
    /**
     * Initial contents of the data file. `undefined` = no file (first run).
     * A string is written verbatim (used to simulate a corrupt file).
     */
    seed: AppData | string | undefined
    app: ApiTesterApp
}

type WorkerFixtures = { mockServer: http.Server }

export const test = base.extend<TestFixtures, WorkerFixtures>({
    mockServer: [async ({}, use) => { // eslint-disable-line no-empty-pattern
        const server = await startMockServer()
        await use(server)
        await new Promise(resolve => server.close(resolve))
    }, { scope: 'worker', auto: true }],

    seed: [undefined, { option: true }],

    app: async ({ seed }, use, testInfo) => {
        // Each test gets its own throw-away data file: never the user's ~/.api-tester
        const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'api-tester-e2e-'))
        const dataFile = path.join(dir, 'data.json')
        if (seed !== undefined) {
            await fs.writeFile(dataFile, typeof seed === 'string' ? seed : JSON.stringify(seed, null, 2))
        }

        const app = new ApiTesterApp(dataFile)
        await app.start()
        await use(app)

        if (testInfo.status !== testInfo.expectedStatus) {
            await testInfo.attach('data-file', { path: dataFile, contentType: 'application/json' }).catch(() => {})
        }
        await app.close()
        await fs.rm(dir, { recursive: true, force: true })
    },
})

export { expect }
