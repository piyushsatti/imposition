import { test, expect } from "@playwright/test";

// Workbench v2 (07-Showcase.md, ladder view). Structural assertions only,
// same brief as shell.spec.ts's workbench v1 smoke: DOM attributes and
// element counts, never pixel/screenshot based.
//
// Same boundary-anchored width table and expected-band mapping as
// tests/ct/components.spec.ts's InboxCard/StatCard presentation-ladder
// suite (bands: full >= 30em, stacked 18em-30em, minimal < 18em, identical
// for both components): the ladder view's six preset stages are meant to
// prove the exact same mechanism the component-level CT suite already
// proves, just read through the workbench's own diagnostic surface instead
// of a bare gallery mount.

const LADDER_VIEW_TAB = '[data-workbench-view-tab][data-view="ladder"]';
const LADDER_STAGE = "[data-ladder-stage]";

const EXPECTED: readonly { widthEm: number; presentation: string }[] = [
  { widthEm: 17.9375, presentation: "minimal" },
  { widthEm: 18, presentation: "stacked" },
  { widthEm: 24, presentation: "stacked" },
  { widthEm: 29.9375, presentation: "stacked" },
  { widthEm: 30, presentation: "full" },
  { widthEm: 45, presentation: "full" },
];

test.describe("workbench v2: ladder view (07-Showcase.md)", () => {
  test("ladder view is reachable from the workbench view nav", async ({ page }) => {
    await page.goto("/#/workbench");

    // Allocation view (v1) is still the default, unchanged.
    await expect(page.locator("iframe")).toHaveCount(1);
    await expect(page.locator("[data-ladder-root]")).toHaveCount(0);

    await page.locator(LADDER_VIEW_TAB).click();

    await expect(page.locator("[data-workbench-root]")).toHaveAttribute(
      "data-workbench-view",
      "ladder",
    );
    await expect(page.locator("[data-ladder-root]")).toHaveCount(1);
    // Switching views unmounts the other one: only one view's markup is
    // in the DOM at a time (same "structural, not CSS-hidden" rule
    // shell.spec.ts's landscape-phone case already enforces).
    await expect(page.locator("iframe")).toHaveCount(0);
  });

  test("all six boundary/band preset stages are present", async ({ page }) => {
    await page.goto("/#/workbench");
    await page.locator(LADDER_VIEW_TAB).click();

    await expect(page.locator(LADDER_STAGE)).toHaveCount(6);
    for (const { widthEm } of EXPECTED) {
      await expect(page.locator(`[data-ladder-stage][data-width-em="${widthEm}"]`)).toHaveCount(1);
    }
  });

  test("component picker offers InboxCard and StatCard", async ({ page }) => {
    await page.goto("/#/workbench");
    await page.locator(LADDER_VIEW_TAB).click();

    await expect(page.locator("[data-ladder-component-option]")).toHaveCount(2);
    await expect(
      page.locator('[data-ladder-component-option][data-component="inbox-card"]'),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.locator('[data-ladder-component-option][data-component="stat-card"]'),
    ).toHaveAttribute("aria-pressed", "false");
  });

  for (const { widthEm, presentation } of EXPECTED) {
    test(`InboxCard stage at ${widthEm}em: live token reads "${presentation}"`, async ({
      page,
    }) => {
      await page.goto("/#/workbench");
      await page.locator(LADDER_VIEW_TAB).click();

      const stage = page.locator(`[data-ladder-stage][data-width-em="${widthEm}"]`);
      await expect(stage.locator("[data-inbox-card]")).toHaveAttribute(
        "data-presentation",
        presentation,
      );
      await expect(stage.locator("[data-ladder-stage-token]")).toHaveAttribute(
        "data-token",
        presentation,
      );
    });
  }

  test("switching to StatCard re-mounts every stage with StatCard, token readout matches the same bands", async ({
    page,
  }) => {
    await page.goto("/#/workbench");
    await page.locator(LADDER_VIEW_TAB).click();
    await page.locator('[data-ladder-component-option][data-component="stat-card"]').click();

    await expect(page.locator("[data-inbox-card]")).toHaveCount(0);
    await expect(page.locator("[data-stat-card]")).toHaveCount(6);

    for (const { widthEm, presentation } of EXPECTED) {
      const stage = page.locator(`[data-ladder-stage][data-width-em="${widthEm}"]`);
      await expect(stage.locator("[data-stat-card]")).toHaveAttribute(
        "data-presentation",
        presentation,
      );
    }
  });
});
