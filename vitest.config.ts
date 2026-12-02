import { defineConfig } from 'vitest/config'

// Unit tests only. Kept separate from vite.config.ts so the Electron build plugins don't
// run, and from Playwright's e2e/ specs.
export default defineConfig({
    test: {
        include: ['src/**/*.test.ts'],
        environment: 'node',
    },
})
