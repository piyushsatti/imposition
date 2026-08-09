import { test, expect, type Page } from "@playwright/test";

// src/components/inbox-card and src/components/stat-card, mounted
// uncontrolled (no `token` prop) via tests/ct/support/components/gallery.html
// so useContainerToken measures a real stage in a real browser. Same
// boundary-anchored WIDTH_EM table and band-representative/boundary-width
// method as tests/ct/prototypes/arm-b.spec.ts's presentation-ladder suite:
// just-below/at pairs, never a midpoint, an off-by-one lives at the
// boundary. Bands: full >= 30em, stacked 18em-30em, minimal < 18em, same
// thresholds for both components.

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

async function gotoGallery(page: Page, component: "inbox-card" | "stat-card", widthEm: number): Promise<void> {
  await page.goto(`/tests/ct/support/components/gallery.html?component=${component}&width=${widthEm}`);
  await page.locator("[data-gallery-ready]").waitFor({ state: "attached" });
}

test.describe("InboxCard: presentation ladder at band-representative and boundary widths", () => {
  const card = "[data-inbox-card]";

  for (const { label, presentation } of EXPECTED) {
    test(`at ${label} (${WIDTH_EM[label]}em): data-presentation is "${presentation}"`, async ({ page }) => {
      await gotoGallery(page, "inbox-card", WIDTH_EM[label]);
      await expect(page.locator(card)).toHaveAttribute("data-presentation", presentation, {
        timeout: 5000,
      });
    });
  }

  test("full band (30em+): every field is visible", async ({ page }) => {
    await gotoGallery(page, "inbox-card", WIDTH_EM.atFull);
    await expect(page.locator(card)).toHaveAttribute("data-presentation", "full");
    for (const field of ["subject", "sender", "preview", "status", "timestamp"]) {
      await expect(page.locator(`[data-inbox-field="${field}"]`)).toBeVisible();
    }
  });

  test("stacked band (18em-30em): timestamp hidden, everything else visible", async ({ page }) => {
    await gotoGallery(page, "inbox-card", WIDTH_EM.midStacked);
    await expect(page.locator(card)).toHaveAttribute("data-presentation", "stacked");
    for (const field of ["subject", "sender", "preview", "status"]) {
      await expect(page.locator(`[data-inbox-field="${field}"]`)).toBeVisible();
    }
    await expect(page.locator('[data-inbox-field="timestamp"]')).toHaveCount(0);
  });

  test("minimal band (<18em): only subject is visible", async ({ page }) => {
    await gotoGallery(page, "inbox-card", WIDTH_EM.minimalLow);
    await expect(page.locator(card)).toHaveAttribute("data-presentation", "minimal");
    await expect(page.locator('[data-inbox-field="subject"]')).toBeVisible();
    for (const field of ["sender", "preview", "status", "timestamp"]) {
      await expect(page.locator(`[data-inbox-field="${field}"]`)).toHaveCount(0);
    }
  });
});

test.describe("StatCard: presentation ladder at band-representative and boundary widths", () => {
  const card = "[data-stat-card]";

  for (const { label, presentation } of EXPECTED) {
    test(`at ${label} (${WIDTH_EM[label]}em): data-presentation is "${presentation}"`, async ({ page }) => {
      await gotoGallery(page, "stat-card", WIDTH_EM[label]);
      await expect(page.locator(card)).toHaveAttribute("data-presentation", presentation, {
        timeout: 5000,
      });
    });
  }

  test("full band (30em+): every field is visible", async ({ page }) => {
    await gotoGallery(page, "stat-card", WIDTH_EM.atFull);
    await expect(page.locator(card)).toHaveAttribute("data-presentation", "full");
    for (const field of ["label", "value", "trend", "delta"]) {
      await expect(page.locator(`[data-stat-field="${field}"]`)).toBeVisible();
    }
  });

  test("stacked band (18em-30em): delta hidden, label+value+trend glyph visible", async ({ page }) => {
    await gotoGallery(page, "stat-card", WIDTH_EM.midStacked);
    await expect(page.locator(card)).toHaveAttribute("data-presentation", "stacked");
    for (const field of ["label", "value", "trend"]) {
      await expect(page.locator(`[data-stat-field="${field}"]`)).toBeVisible();
    }
    await expect(page.locator('[data-stat-field="delta"]')).toHaveCount(0);
  });

  test("minimal band (<18em): only value is visible", async ({ page }) => {
    await gotoGallery(page, "stat-card", WIDTH_EM.minimalLow);
    await expect(page.locator(card)).toHaveAttribute("data-presentation", "minimal");
    await expect(page.locator('[data-stat-field="value"]')).toBeVisible();
    for (const field of ["label", "trend", "delta"]) {
      await expect(page.locator(`[data-stat-field="${field}"]`)).toHaveCount(0);
    }
  });

  test("trend glyph carries an aria-label naming the raw trend word", async ({ page }) => {
    await gotoGallery(page, "stat-card", WIDTH_EM.atFull);
    await expect(page.locator('[data-stat-field="trend"]')).toHaveAttribute("aria-label", "up");
  });
});
