import { defineConfig } from '@playwright/test'

/**
 * End-to-end (functional) test configuration.
 *
 * The suite drives the packaged Electron app (dist/ + dist-electron/), so run
 * `npm run build` first — the `test:e2e` script does this for you.
 *
 * Tests run serially: each test launches its own Electron instance and all of
 * them share one mock API server on a fixed port (see e2e/fixtures/mock-server.ts).
 */
export default defineConfig({
    testDir: './e2e/specs',
    outputDir: './test-results',
    fullyParallel: false,
    workers: 1,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    timeout: 60_000,
    expect: { timeout: 10_000 },
    reporter: process.env.CI
        ? [['list'], ['html', { open: 'never' }]]
        : [['list']],
    use: {
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
    },
})
