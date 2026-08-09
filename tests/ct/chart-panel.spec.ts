import { test, expect, type Page } from "@playwright/test";

// src/components/chart-panel, mounted uncontrolled (no `token` prop) via
// tests/ct/support/chart-panel/gallery.html so useContainerToken measures a
// real stage in a real browser. Same boundary-anchored WIDTH_EM table and
// band-representative/boundary-width method as tests/ct/components.spec.ts
// uses for InboxCard/StatCard: just-below/at pairs, never a midpoint, an
// off-by-one lives at the boundary. Bands: full >= 30em, stacked 18em-30em,
// minimal < 18em, same thresholds as every other ladder-shaped component.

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
  await page.goto(`/tests/ct/support/chart-panel/gallery.html?width=${widthEm}`);
  await page.locator("[data-gallery-ready]").waitFor({ state: "attached" });
}

test.describe("ChartPanel: presentation ladder at band-representative and boundary widths", () => {
  const panel = "[data-chart-panel]";

  for (const { label, presentation } of EXPECTED) {
    test(`at ${label} (${WIDTH_EM[label]}em): data-presentation is "${presentation}"`, async ({ page }) => {
      await gotoGallery(page, WIDTH_EM[label]);
      await expect(page.locator(panel)).toHaveAttribute("data-presentation", presentation, {
        timeout: 5000,
      });
    });
  }

  test("full band (30em+): title, bars, and legend are all visible", async ({ page }) => {
    await gotoGallery(page, WIDTH_EM.atFull);
    await expect(page.locator(panel)).toHaveAttribute("data-presentation", "full");
    await expect(page.locator('[data-chart-field="title"]')).toBeVisible();
    await expect(page.locator("[data-chart-bar-row]")).toHaveCount(5);
    await expect(page.locator("[data-chart-legend-item]")).toHaveCount(5);
    await expect(page.locator('[data-chart-field="total"]')).toHaveCount(0);
  });

  test("stacked band (18em-30em): title and bars visible, legend hidden", async ({ page }) => {
    await gotoGallery(page, WIDTH_EM.midStacked);
    await expect(page.locator(panel)).toHaveAttribute("data-presentation", "stacked");
    await expect(page.locator('[data-chart-field="title"]')).toBeVisible();
    await expect(page.locator("[data-chart-bar-row]")).toHaveCount(5);
    await expect(page.locator("[data-chart-legend]")).toHaveCount(0);
    await expect(page.locator('[data-chart-field="total"]')).toHaveCount(0);
  });

  test("minimal band (<18em): only title and total (with unit) are visible", async ({ page }) => {
    await gotoGallery(page, WIDTH_EM.minimalLow);
    await expect(page.locator(panel)).toHaveAttribute("data-presentation", "minimal");
    await expect(page.locator('[data-chart-field="title"]')).toBeVisible();
    await expect(page.locator('[data-chart-field="total"]')).toBeVisible();
    await expect(page.locator('[data-chart-field="total"]')).toHaveText("252");
    await expect(page.locator('[data-chart-field="unit"]')).toHaveText("signups");
    await expect(page.locator("[data-chart-bar-row]")).toHaveCount(0);
    await expect(page.locator("[data-chart-legend]")).toHaveCount(0);
  });
});
