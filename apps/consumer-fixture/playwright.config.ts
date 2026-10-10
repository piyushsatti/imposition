import { defineConfig, devices } from "@playwright/test";

const PORT = 5299;

export default defineConfig({
  testDir: "tests",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
  },
  projects: [
    {
      name: "setup",
      testMatch: /canary\.spec\.ts/,
    },
    {
      name: "chromium-mobile",
      testMatch: /phone\.spec\.ts/,
      use: {
        ...devices["Pixel 5"],
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      },
      dependencies: ["setup"],
    },
    {
      name: "webkit-iphone",
      testMatch: /phone\.spec\.ts/,
      use: {
        ...devices["iPhone 13"],
      },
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
