import { defineConfig, devices } from "@playwright/test";

const PORT = 5199;

export default defineConfig({
  testDir: "tests/ct",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Deterministic default viewport: every test gets this unless it
    // overrides via page.setViewportSize (see tests/ct/support/viewports.ts).
    viewport: { width: 1280, height: 800 },
    trace: "off",
  },
  projects: [
    {
      // VERIFY-2 canary as a structural precondition, not an alphabetical-
      // sort/workers:1 coincidence: `chromium` depends on this project, and
      // a failed dependency skips the dependent project's tests (Playwright
      // project dependencies), so canary.spec.ts cannot be bypassed by a
      // --grep, a differently-sorted filename, or a workers bump.
      name: "setup",
      testMatch: /canary\.spec\.ts/,
    },
    {
      name: "chromium",
      testIgnore: /canary\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
      dependencies: ["setup"],
    },
  ],
  webServer: {
    command: `pnpm exec vite --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
