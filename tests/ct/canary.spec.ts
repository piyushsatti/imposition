import { test, expect } from "@playwright/test";

// VERIFY-2: the em-to-px correspondence (600/840/480) used by every
// boundary-anchored viewport test holds only when the root font-size is
// 16px. 16px is Chromium's compiled default, not a CSS spec guarantee
// (CSSWG issue 10674), so this canary fails loudly, first, if a future
// base-image or locale change ever reintroduces root font-size drift.
// See 02-Allocation.md "The 16px-root dependency".
test("root font-size is 16px (VERIFY-2 canary)", async ({ page }) => {
  await page.setContent("<!doctype html><html><body></body></html>");

  const rootFontSize = await page.evaluate(() =>
    parseFloat(getComputedStyle(document.documentElement).fontSize),
  );

  expect(rootFontSize).toBe(16);
});
