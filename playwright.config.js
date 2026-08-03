import { defineConfig, devices } from '@playwright/test'

// Tests run against the production build served by `vite preview` (which honors
// the /meals-and-groceries/ base path). `npm run test:e2e` builds first.
const PORT = 4173
const BASE = `http://localhost:${PORT}/meals-and-groceries/`

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: BASE,
    // Grant clipboard access so the "Copy share link" test can read it back.
    permissions: ['clipboard-read', 'clipboard-write'],
    trace: 'on-first-retry',
    // Locally we point at the preinstalled Chromium; in CI Playwright uses the
    // browser it installs via `playwright install`.
    launchOptions: process.env.PW_EXECUTABLE_PATH
      ? { executablePath: process.env.PW_EXECUTABLE_PATH }
      : {},
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run preview -- --port ${PORT} --strictPort`,
    url: BASE,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
