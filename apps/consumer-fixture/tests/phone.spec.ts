import { test, expect } from "@playwright/test";

const APP_ROOT = "[data-app-root]";
const NAV = "[data-shell-nav]";

async function assertPhoneShell(page: import("@playwright/test").Page): Promise<void> {
  const root = page.locator(APP_ROOT);
  await expect(root).toHaveAttribute("data-width-class", "compact");
  await expect(root).toHaveAttribute("data-nav-pattern", "bottom-bar");
  await expect(root).toHaveAttribute("data-two-pane", "false");

  await expect(page.locator('[data-fixture-region="primary"]')).toHaveCount(1);
  await expect(page.locator('[data-fixture-region="secondary"]')).toHaveCount(0);
  await expect(page.locator("[data-page-region]")).toHaveCount(1);
}

test.describe("phone shell acceptance", () => {
  test("390x844 portrait: compact bottom-bar, single visible region", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const innerWidth = await page.evaluate(() => window.innerWidth);
    expect(innerWidth).toBe(390);

    await assertPhoneShell(page);
  });

  test("844x390 landscape: expanded width veto, drawer nav", async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto("/");

    const root = page.locator(APP_ROOT);
    await expect(root).toHaveAttribute("data-width-class", "expanded");
    await expect(root).toHaveAttribute("data-height-class", "compact");
    await expect(root).toHaveAttribute("data-nav-pattern", "drawer");
    await expect(root).toHaveAttribute("data-two-pane", "false");
  });

  test("nav tap targets are at least 44px", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const items = page.locator("[data-nav-item]");
    await expect(items).toHaveCount(5);

    const count = await items.count();
    for (let i = 0; i < count; i += 1) {
      const box = await items.nth(i).boundingBox();
      expect(box).not.toBeNull();
      if (box) {
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
    }
  });

  test("bottom bar stays pinned after scrolling tall content", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await page.locator("[data-shell-main]").evaluate((el) => {
      el.scrollTop = el.scrollHeight;
    });

    const navBox = await page.locator(NAV).boundingBox();
    const viewport = page.viewportSize();
    expect(navBox).not.toBeNull();
    expect(viewport).not.toBeNull();
    if (navBox && viewport) {
      expect(navBox.y + navBox.height).toBeGreaterThanOrEqual(viewport.height - 2);
      expect(navBox.y + navBox.height).toBeLessThanOrEqual(viewport.height + 2);
    }
  });

  test("CDP safe-area override keeps nav item tap band (Chromium spike)", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "CDP safe-area emulation is Chromium-only in this spike");

    await page.setViewportSize({ width: 390, height: 844 });
    const client = await page.context().newCDPSession(page);
    try {
      await client.send("Emulation.setSafeAreaInsetsOverride", {
        insets: { top: 0, left: 0, right: 0, bottom: 34 },
      });
    } catch {
      test.skip(true, "Emulation.setSafeAreaInsetsOverride not supported in this Playwright build");
    }

    await page.goto("/");

    const navBox = await page.locator(NAV).boundingBox();
    expect(navBox).not.toBeNull();
    if (navBox) {
      // Allow sub-pixel rounding between layout min-height and CDP override.
      expect(navBox.height).toBeGreaterThanOrEqual(56 + 34 - 6);
    }

    const firstItem = page.locator("[data-nav-item]").first();
    const itemBox = await firstItem.boundingBox();
    expect(itemBox).not.toBeNull();
    if (itemBox) {
      expect(itemBox.height).toBeGreaterThanOrEqual(44);
      expect(itemBox.width).toBeGreaterThanOrEqual(44);
    }
  });
});
