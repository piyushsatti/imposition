import { test, expect, type Page } from "@playwright/test";

// AGENT-1 authoring probe: StatCardA ladder proof. Mounts via
// probe/gallery.html (Vite dev-server-only entry, same pattern as
// tests/ct/prototypes/arm-a.spec.ts), the only way to get real React +
// real CSS `@container` evaluation without a CT-react runner (none is
// installed, CRITERIA.md forbids adding one).

// Ladder boundaries, same bands and boundary-anchored convention as
// arm-a.spec.ts (WIDTH_EM): just-below/at, never a midpoint, an off-by-one
// lives at the boundary.
const WIDTH_EM = {
  minimalLow: 10,
  belowStacked: 17.9375,
  atStacked: 18,
  midStacked: 24,
  belowFull: 29.9375,
  atFull: 30,
  fullHigh: 45,
} as const;

async function gotoGallery(page: Page, widthEm: number): Promise<void> {
  await page.goto(`/src/prototypes/shape1/arm-a/probe/gallery.html?width=${widthEm}`);
  await page.locator("[data-gallery-ready]").waitFor({ state: "attached" });
}

async function presentationToken(page: Page): Promise<string> {
  return page
    .locator("[data-sc-a-card]")
    .evaluate((el) => getComputedStyle(el).getPropertyValue("--presentation").trim());
}

test.describe("StatCardA presentation ladder (AGENT-1 probe, same bands as InboxCard)", () => {
  const EXPECTED: readonly { label: keyof typeof WIDTH_EM; presentation: string }[] = [
    { label: "minimalLow", presentation: "minimal" },
    { label: "belowStacked", presentation: "minimal" },
    { label: "atStacked", presentation: "stacked" },
    { label: "midStacked", presentation: "stacked" },
    { label: "belowFull", presentation: "stacked" },
    { label: "atFull", presentation: "full" },
    { label: "fullHigh", presentation: "full" },
  ];

  for (const { label, presentation } of EXPECTED) {
    test(`at ${label} (${WIDTH_EM[label]}em): --presentation is "${presentation}"`, async ({
      page,
    }) => {
      await gotoGallery(page, WIDTH_EM[label]);
      await expect.poll(() => presentationToken(page)).toBe(presentation);
    });
  }
});

test.describe("StatCardA field visibility per presentation (AGENT-1 probe)", () => {
  test("minimal: value visible, label and trend hidden", async ({ page }) => {
    await gotoGallery(page, WIDTH_EM.minimalLow);
    await expect(page.locator("[data-sc-a-value]")).toBeVisible();
    await expect(page.locator("[data-sc-a-label]")).toBeHidden();
    await expect(page.locator("[data-sc-a-trend]")).toBeHidden();
  });

  test("stacked: label and value visible, trend glyph visible, delta hidden", async ({
    page,
  }) => {
    await gotoGallery(page, WIDTH_EM.midStacked);
    await expect(page.locator("[data-sc-a-label]")).toBeVisible();
    await expect(page.locator("[data-sc-a-value]")).toBeVisible();
    await expect(page.locator("[data-sc-a-trend-glyph]")).toBeVisible();
    await expect(page.locator("[data-sc-a-trend-delta]")).toBeHidden();
  });

  test("full: label, value, trend glyph and delta all visible", async ({ page }) => {
    await gotoGallery(page, WIDTH_EM.fullHigh);
    await expect(page.locator("[data-sc-a-label]")).toBeVisible();
    await expect(page.locator("[data-sc-a-value]")).toBeVisible();
    await expect(page.locator("[data-sc-a-trend-glyph]")).toBeVisible();
    await expect(page.locator("[data-sc-a-trend-delta]")).toBeVisible();
  });
});
