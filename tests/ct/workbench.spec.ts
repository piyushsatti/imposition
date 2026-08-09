import { test, expect } from "@playwright/test";
import { VIEWPORTS } from "./support/viewports";
import { classify } from "../../src/shell/classify";
import { resolvePage, type PageDeclaration } from "../../src/resolver";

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

// Workbench v3 (04-Pages-and-Resolver.md, resolver view). The two page
// declarations below match src/workbench/ResolverView.tsx's own
// RESOLVER_PAGES field-for-field, which as of this suite imports the real
// MAIL_INBOX_DECLARATION (src/apps/mail/MailInboxPage.tsx) and
// TRACKER_BOARD_PAGE (src/apps/tracker) rather than synthetic fixtures.
// They cannot be imported here directly: this file runs on the Node side
// of Playwright's test runner (no vite/CSS pipeline), and both source
// modules pull in a side-effecting `import "./*.css"` at module scope, so
// a live import throws a CSS-as-JS parse error before any test runs.
// What stays live is the actual claim under test: the expected plan is
// still computed here by calling classify()/resolvePage() directly, never
// hand-copied into a table (same "import the real function, don't
// re-derive a table" rule tests/ct/pagehost.spec.ts already follows for
// the single-page case).
const ROOT_FONT_SIZE_PX = 16;

const RESOLVER_PAGES: Record<"mail-inbox" | "tracker-board", PageDeclaration> = {
  "mail-inbox": {
    page: "mail/inbox",
    regions: [
      { role: "list", priority: 1 },
      { role: "detail", priority: 2 },
    ],
    twoPaneIntent: { primary: "list", secondary: "detail" },
  },
  "tracker-board": {
    page: "tracker/board",
    regions: [
      { role: "summary", priority: 1 },
      { role: "board", priority: 2 },
    ],
  },
};

// Same five boundary viewports as tests/ct/support/viewports.ts, in the
// order ResolverView.tsx's RESOLVER_STAGES renders them.
const RESOLVER_STAGES: readonly { label: string; widthPx: number; heightPx: number }[] = [
  { label: "599 x 800", widthPx: VIEWPORTS.w599.width, heightPx: VIEWPORTS.w599.height },
  { label: "600 x 800", widthPx: VIEWPORTS.w600.width, heightPx: VIEWPORTS.w600.height },
  { label: "839 x 800", widthPx: VIEWPORTS.w839.width, heightPx: VIEWPORTS.w839.height },
  { label: "840 x 800", widthPx: VIEWPORTS.w840.width, heightPx: VIEWPORTS.w840.height },
  {
    label: "852 x 393",
    widthPx: VIEWPORTS.landscapePhone.width,
    heightPx: VIEWPORTS.landscapePhone.height,
  },
];

const RESOLVER_VIEW_TAB = '[data-workbench-view-tab][data-view="resolver"]';

test.describe("workbench v3: resolver view (04-Pages-and-Resolver.md)", () => {
  test("resolver view is reachable from the workbench view nav", async ({ page }) => {
    await page.goto("/#/workbench");

    await expect(page.locator("[data-resolver-root]")).toHaveCount(0);

    await page.locator(RESOLVER_VIEW_TAB).click();

    await expect(page.locator("[data-workbench-root]")).toHaveAttribute(
      "data-workbench-view",
      "resolver",
    );
    await expect(page.locator("[data-resolver-root]")).toHaveCount(1);
    // Switching views unmounts the others, same rule the ladder-view smoke
    // test already asserts.
    await expect(page.locator("iframe")).toHaveCount(0);
    await expect(page.locator("[data-ladder-root]")).toHaveCount(0);
  });

  test("all five boundary-viewport stages are present", async ({ page }) => {
    await page.goto("/#/workbench");
    await page.locator(RESOLVER_VIEW_TAB).click();

    await expect(page.locator("[data-resolver-stage]")).toHaveCount(5);
    for (const { widthPx, heightPx } of RESOLVER_STAGES) {
      await expect(
        page.locator(`[data-resolver-stage][data-width-px="${widthPx}"][data-height-px="${heightPx}"]`),
      ).toHaveCount(1);
    }
  });

  test("page picker offers both real page declarations, mail-inbox selected by default", async ({
    page,
  }) => {
    await page.goto("/#/workbench");
    await page.locator(RESOLVER_VIEW_TAB).click();

    await expect(page.locator("[data-resolver-page-option]")).toHaveCount(2);
    await expect(
      page.locator('[data-resolver-page-option][data-page="mail-inbox"]'),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.locator('[data-resolver-page-option][data-page="tracker-board"]'),
    ).toHaveAttribute("aria-pressed", "false");
  });

  for (const pageId of ["mail-inbox", "tracker-board"] as const) {
    test.describe(`declaration "${pageId}"`, () => {
      for (const { label, widthPx, heightPx } of RESOLVER_STAGES) {
        test(`stage ${label}: plan readout matches resolvePage's own output`, async ({
          page,
        }) => {
          const declaration = RESOLVER_PAGES[pageId];
          const sizeClasses = classify(widthPx, heightPx, ROOT_FONT_SIZE_PX);
          const expectedPlan = resolvePage(declaration, sizeClasses);

          await page.goto("/#/workbench");
          await page.locator(RESOLVER_VIEW_TAB).click();
          if (pageId !== "mail-inbox") {
            await page.locator(`[data-resolver-page-option][data-page="${pageId}"]`).click();
          }

          const stage = page.locator(
            `[data-resolver-stage][data-width-px="${widthPx}"][data-height-px="${heightPx}"]`,
          );

          await expect(stage.locator("[data-resolver-stage-arrangement]")).toHaveAttribute(
            "data-arrangement",
            expectedPlan.arrangement,
          );
          await expect(stage.locator("[data-resolver-stage-nav]")).toHaveAttribute(
            "data-nav",
            expectedPlan.navPattern,
          );

          const rows = stage.locator("[data-resolver-plan-row]");
          await expect(rows).toHaveCount(expectedPlan.regions.length);

          for (const region of expectedPlan.regions) {
            const row = stage.locator(`[data-resolver-plan-row][data-role="${region.role}"]`);
            await expect(row).toHaveAttribute("data-visible", String(region.visible));
            await expect(row).toHaveAttribute("data-order", String(region.order));
          }

          const expectedVisible = expectedPlan.regions.filter((region) => region.visible);
          await expect(stage.locator("[data-resolver-sketch-region]")).toHaveCount(
            expectedVisible.length,
          );
          await expect(stage.locator("[data-resolver-sketch]")).toHaveAttribute(
            "data-arrangement",
            expectedPlan.arrangement,
          );
        });
      }
    });
  }
});
