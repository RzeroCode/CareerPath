import { defineConfig, devices } from '@playwright/test'

// Smoke tests against the whole app: Django serving the built screen and the API, on a database loaded with
// tests/fixtures/dataset_example.json (made-up health data). See "End-to-end tests" in the README.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false, // one small server, and the API's per-address rate limit
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'list' : 'line',
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://127.0.0.1:8001',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})
