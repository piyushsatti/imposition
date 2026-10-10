import { test, expect } from "@playwright/test";
import { VIEWPORTS } from "./support/viewports";

// PageHost (04-Pages-and-Resolver.md, PAGE-1: "reference-app pages render
// through the resolver with no page-local media query", Phase 5 exit).
// Reached at "#/pagehost-demo" (src/shell/PageHostDemo.tsx), a synthetic
// two-region declaration (twoPaneIntent: primary/secondary) rendered
// through src/shell/PageHost.tsx. Same boundary-anchored viewports as
// tests/ct/shell.spec.ts (this suite's own single source,
// tests/ct/support/viewports.ts), because the claim under test is that
// PageHost's DOM comes entirely from resolvePage's plan at the shell's
// live size-class pair, never a breakpoint or viewport media query
// authored in PageHost.tsx or pageHost.css itself (05-Verification
// check:responsive gate, enforced by scripts/gates/check-responsive.sh).

const PAGE_HOST = "[data-page-host]";
const PRIMARY_REGION = '[data-page-region="primary"]';
const SECONDARY_REGION = '[data-page-region="secondary"]';

async function gotoDemo(page: import("@playwright/test").Page, viewport: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(viewport);
  await page.goto("/#/pagehost-demo");
  await expect(page.locator(PAGE_HOST)).toHaveCount(1);
}

test.describe("PageHost: two-pane appears only at the expanded/regular boundary (w840)", () => {
  test("w599: single-pane, secondary region dropped", async ({ page }) => {
    await gotoDemo(page, VIEWPORTS.w599);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(host).toHaveAttribute("data-nav-pattern", "bottom-bar");
    await expect(page.locator(PRIMARY_REGION)).toHaveCount(1);
    // Structural, not CSS-hidden: a dropped region is absent from the DOM
    // entirely, matching resolvePage's own contract (RegionPlacement.visible
    // gates presence, PageHost.tsx filters on it before rendering).
    await expect(page.locator(SECONDARY_REGION)).toHaveCount(0);
  });

  test("w600: single-pane, secondary region dropped", async ({ page }) => {
    await gotoDemo(page, VIEWPORTS.w600);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(host).toHaveAttribute("data-nav-pattern", "drawer");
    await expect(page.locator(PRIMARY_REGION)).toHaveCount(1);
    await expect(page.locator(SECONDARY_REGION)).toHaveCount(0);
  });

  test("w839: single-pane, secondary region dropped (one em below the expanded boundary)", async ({
    page,
  }) => {
    await gotoDemo(page, VIEWPORTS.w839);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(host).toHaveAttribute("data-nav-pattern", "drawer");
    await expect(page.locator(PRIMARY_REGION)).toHaveCount(1);
    await expect(page.locator(SECONDARY_REGION)).toHaveCount(0);
  });

  test("w840: two-pane, both regions present, primary ordered before secondary", async ({
    page,
  }) => {
    await gotoDemo(page, VIEWPORTS.w840);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "two-pane");
    await expect(host).toHaveAttribute("data-nav-pattern", "inline-row");
    await expect(page.locator(PRIMARY_REGION)).toHaveCount(1);
    await expect(page.locator(SECONDARY_REGION)).toHaveCount(1);

    const primaryOrder = await page.locator(PRIMARY_REGION).getAttribute("data-page-order");
    const secondaryOrder = await page.locator(SECONDARY_REGION).getAttribute("data-page-order");
    expect(Number(primaryOrder)).toBeLessThan(Number(secondaryOrder));
  });

  test("landscapePhone: expanded width vetoed by compact height, single-pane, secondary region dropped", async ({
    page,
  }) => {
    await gotoDemo(page, VIEWPORTS.landscapePhone);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(host).toHaveAttribute("data-nav-pattern", "drawer");
    await expect(page.locator(PRIMARY_REGION)).toHaveCount(1);
    await expect(page.locator(SECONDARY_REGION)).toHaveCount(0);
  });
});
