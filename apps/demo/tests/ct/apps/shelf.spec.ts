import { test, expect } from "@playwright/test";
import { VIEWPORTS } from "../support/viewports";

// shelf/catalog (04-Pages-and-Resolver.md, PAGE-1: "reference-app pages
// render through the resolver with no page-local media query"). Reached at
// tests/ct/support/shelf/gallery.html (a dedicated CT-only mount, since
// main.tsx has no "#/shelf/catalog" route yet), a real PageDeclaration
// (src/apps/shelf/declarations.ts, `products`/`filters`,
// twoPaneIntent: primary "products", secondary "filters") rendered through
// src/shell/PageHost.tsx. Same boundary-anchored viewports as
// tests/ct/pagehost.spec.ts and tests/ct/shell.spec.ts (this suite's own
// single source, tests/ct/support/viewports.ts), because the claim under
// test is that ShelfPage's DOM comes entirely from resolvePage's plan at
// the shell's live size-class pair, never a breakpoint or viewport media
// query authored in ShelfPage.tsx or shelfPage.css itself (05-Verification
// check:responsive gate, enforced by scripts/gates/check-responsive.sh).

const PAGE_HOST = "[data-page-host]";
const PRODUCTS_REGION = '[data-page-region="products"]';
const FILTERS_REGION = '[data-page-region="filters"]';

async function gotoGallery(page: import("@playwright/test").Page, viewport: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(viewport);
  await page.goto("/tests/ct/support/shelf/gallery.html");
  await page.locator("[data-gallery-ready]").waitFor({ state: "attached" });
  await expect(page.locator(PAGE_HOST)).toHaveCount(1);
}

test.describe("ShelfPage: filters region appears only at the expanded/regular boundary (w840)", () => {
  test("w599: single-pane, filters region dropped", async ({ page }) => {
    await gotoGallery(page, VIEWPORTS.w599);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(host).toHaveAttribute("data-nav-pattern", "bottom-bar");
    await expect(page.locator(PRODUCTS_REGION)).toHaveCount(1);
    // Structural, not CSS-hidden: a dropped region is absent from the DOM
    // entirely, matching resolvePage's own contract (RegionPlacement.visible
    // gates presence, PageHost.tsx filters on it before rendering).
    await expect(page.locator(FILTERS_REGION)).toHaveCount(0);
  });

  test("w600: single-pane, filters region dropped", async ({ page }) => {
    await gotoGallery(page, VIEWPORTS.w600);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(host).toHaveAttribute("data-nav-pattern", "drawer");
    await expect(page.locator(PRODUCTS_REGION)).toHaveCount(1);
    await expect(page.locator(FILTERS_REGION)).toHaveCount(0);
  });

  test("w839: single-pane, filters region dropped (one em below the expanded boundary)", async ({
    page,
  }) => {
    await gotoGallery(page, VIEWPORTS.w839);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(host).toHaveAttribute("data-nav-pattern", "drawer");
    await expect(page.locator(PRODUCTS_REGION)).toHaveCount(1);
    await expect(page.locator(FILTERS_REGION)).toHaveCount(0);
  });

  test("w840: two-pane, both regions present, products ordered before filters", async ({
    page,
  }) => {
    await gotoGallery(page, VIEWPORTS.w840);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "two-pane");
    await expect(host).toHaveAttribute("data-nav-pattern", "inline-row");
    await expect(page.locator(PRODUCTS_REGION)).toHaveCount(1);
    await expect(page.locator(FILTERS_REGION)).toHaveCount(1);

    const productsOrder = await page.locator(PRODUCTS_REGION).getAttribute("data-page-order");
    const filtersOrder = await page.locator(FILTERS_REGION).getAttribute("data-page-order");
    expect(Number(productsOrder)).toBeLessThan(Number(filtersOrder));
  });

  test("landscapePhone: expanded width vetoed by compact height, single-pane, filters region dropped", async ({
    page,
  }) => {
    await gotoGallery(page, VIEWPORTS.landscapePhone);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(host).toHaveAttribute("data-nav-pattern", "drawer");
    await expect(page.locator(PRODUCTS_REGION)).toHaveCount(1);
    await expect(page.locator(FILTERS_REGION)).toHaveCount(0);
  });
});

test.describe("ShelfPage: products region content", () => {
  test("renders 8 ProductCard instances", async ({ page }) => {
    await gotoGallery(page, VIEWPORTS.w840);
    await expect(page.locator('[data-shelf-product-grid] [data-product-card]')).toHaveCount(8);
  });
});
