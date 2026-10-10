import { test, expect, type Page } from "@playwright/test";

// src/components/product-card, mounted uncontrolled (no `token` prop) via
// tests/ct/support/product-card/gallery.html so useContainerToken measures
// a real stage in a real browser. Same boundary-anchored WIDTH_EM table and
// band-representative/boundary-width method as
// tests/ct/components.spec.ts's InboxCard/StatCard suites: just-below/at
// pairs, never a midpoint, an off-by-one lives at the boundary. Bands: full
// >= 30em, stacked 18em-30em, minimal < 18em, same thresholds as every
// other ladder-shaped component in src/components.

const WIDTH_EM = {
  minimalLow: 10,
  belowStacked: 17.9375,
  atStacked: 18,
  midStacked: 24,
  belowFull: 29.9375,
  atFull: 30,
  fullHigh: 45,
} as const;

const EXPECTED: readonly { label: keyof typeof WIDTH_EM; presentation: string }[] = [
  { label: "minimalLow", presentation: "minimal" },
  { label: "belowStacked", presentation: "minimal" },
  { label: "atStacked", presentation: "stacked" },
  { label: "midStacked", presentation: "stacked" },
  { label: "belowFull", presentation: "stacked" },
  { label: "atFull", presentation: "full" },
  { label: "fullHigh", presentation: "full" },
];

async function gotoGallery(page: Page, widthEm: number): Promise<void> {
  await page.goto(`/tests/ct/support/product-card/gallery.html?width=${widthEm}`);
  await page.locator("[data-gallery-ready]").waitFor({ state: "attached" });
}

test.describe("ProductCard: presentation ladder at band-representative and boundary widths", () => {
  const card = "[data-product-card]";

  for (const { label, presentation } of EXPECTED) {
    test(`at ${label} (${WIDTH_EM[label]}em): data-presentation is "${presentation}"`, async ({ page }) => {
      await gotoGallery(page, WIDTH_EM[label]);
      await expect(page.locator(card)).toHaveAttribute("data-presentation", presentation, {
        timeout: 5000,
      });
    });
  }

  test("full band (30em+): image, name, price, and cta are all visible", async ({ page }) => {
    await gotoGallery(page, WIDTH_EM.atFull);
    await expect(page.locator(card)).toHaveAttribute("data-presentation", "full");
    for (const field of ["imageLabel", "name", "price", "ctaLabel"]) {
      await expect(page.locator(`[data-product-field="${field}"]`)).toBeVisible();
    }
  });

  test("stacked band (18em-30em): cta hidden, image+name+price visible", async ({ page }) => {
    await gotoGallery(page, WIDTH_EM.midStacked);
    await expect(page.locator(card)).toHaveAttribute("data-presentation", "stacked");
    for (const field of ["imageLabel", "name", "price"]) {
      await expect(page.locator(`[data-product-field="${field}"]`)).toBeVisible();
    }
    await expect(page.locator('[data-product-field="ctaLabel"]')).toHaveCount(0);
  });

  test("minimal band (<18em): only name and price are visible, image and cta dropped", async ({ page }) => {
    await gotoGallery(page, WIDTH_EM.minimalLow);
    await expect(page.locator(card)).toHaveAttribute("data-presentation", "minimal");
    for (const field of ["name", "price"]) {
      await expect(page.locator(`[data-product-field="${field}"]`)).toBeVisible();
    }
    for (const field of ["imageLabel", "ctaLabel"]) {
      await expect(page.locator(`[data-product-field="${field}"]`)).toHaveCount(0);
    }
  });

  test("cta renders as a real button element", async ({ page }) => {
    await gotoGallery(page, WIDTH_EM.atFull);
    await expect(page.locator('[data-product-field="ctaLabel"]')).toHaveText("Add to cart");
    const tagName = await page.locator('[data-product-field="ctaLabel"]').evaluate((el) => el.tagName);
    expect(tagName).toBe("BUTTON");
  });
});
