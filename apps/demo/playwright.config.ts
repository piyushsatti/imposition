import { defineConfig, devices } from "@playwright/test";

const PORT = 5199;

/** Demo Playwright: layout regression only, not library acceptance. */
export default defineConfig({
  testDir: "tests/ct",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 1280, height: 800 },
    trace: "off",
  },
  projects: [
    {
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
    command: `bun exec vite --port ${PORT} --strictPort`,
    cwd: import.meta.dirname,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
