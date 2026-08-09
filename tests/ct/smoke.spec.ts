import { test, expect } from "@playwright/test";

// Boots the real app via the Playwright webServer (vite dev, see
// playwright.config.ts) and asserts the empty shell renders at all.
test("app shell renders", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("[data-app-root]")).toHaveCount(1);
});
