import { test, expect } from "@playwright/test";

test("root font-size is 16px on loaded fixture app (VERIFY-2 canary)", async ({ page }) => {
  await page.goto("/");

  const rootFontSize = await page.evaluate(() =>
    parseFloat(getComputedStyle(document.documentElement).fontSize),
  );

  expect(rootFontSize).toBe(16);
});
