import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright config for Dealstack E2E.
 *
 * The suite exercises the marketing site end-to-end and the signup
 * funnel up to the point Google OAuth would redirect (we don't drive
 * Google in CI; a mocked auth user is seeded via the service role).
 *
 * The tenant-isolation suite (scripts/tenant-isolation-test.mjs) runs
 * as a separate CI step because it needs Supabase credentials.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,       // suite is small; serial avoids port churn
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: "npm run build && npm run start",
        url: "http://localhost:3000",
        timeout: 180_000,
        reuseExistingServer: !process.env.CI,
      },
});
