import { test, expect, type Page } from "@playwright/test";
import { VIEWPORTS } from "../support/viewports";

// tracker/board and tracker/table (APP-2), reached at "#/tracker/board" and
// "#/tracker/table" (src/main.tsx's Root()). Both pages render through
// PageHost at the shell's live size-class pair (src/shell/PageHost.tsx),
// same boundary-anchored viewports as tests/ct/shell.spec.ts and
// tests/ct/pagehost.spec.ts (this suite's own single source,
// tests/ct/support/viewports.ts). Neither page declares a twoPaneIntent
// (src/apps/tracker/pages/BoardPage.tsx, TablePage.tsx), so the claim under
// test for arrangement is the opposite of pagehost.spec.ts's mail-shaped
// fixture: arrangement stays "single-pane" and every declared region stays
// visible at every boundary, exactly the "tracker/board's summary+board,
// always shown together" case src/resolver/PageDeclaration.ts's own header
// comment names, mechanically proven by resolvePage
// (tests/unit/resolver/test_resolvePage.test.ts already covers the pure
// function; this suite proves the same plan reaches the real DOM).
//
// TrackerCard band degradation is asserted through the real page, not a
// controlled `token` prop (tests/ct/components.spec.ts already owns that
// boundary math in isolation): board.css gives each of the three status
// columns an equal, definite share of the board region's width
// (flex: 1 1 0%), so a narrow viewport starves every card down to its
// minimal band and a sufficiently wide one clears the 30em full-band
// threshold for all three columns at once, with no per-band viewport
// tuning needed beyond the two endpoints below.

const BOARD_HOST = '[data-page-host][data-page="tracker/board"]';
const TABLE_HOST = '[data-page-host][data-page="tracker/table"]';
const SUMMARY_REGION = '[data-page-region="summary"]';
const BOARD_REGION = '[data-page-region="board"]';
const TABLE_REGION = '[data-page-region="table"]';
const TRACKER_ITEM_COUNT = 8;

async function gotoBoard(page: Page, viewport: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(viewport);
  await page.goto("/#/tracker/board");
  await expect(page.locator(BOARD_HOST)).toHaveCount(1);
}

async function gotoTable(page: Page, viewport: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(viewport);
  await page.goto("/#/tracker/table");
  await expect(page.locator(TABLE_HOST)).toHaveCount(1);
}

test.describe("tracker/board: single-pane at every boundary, no twoPaneIntent declared", () => {
  const cases = [
    { label: "w599", viewport: VIEWPORTS.w599, navPattern: "bottom-bar" },
    { label: "w600", viewport: VIEWPORTS.w600, navPattern: "drawer" },
    { label: "w839", viewport: VIEWPORTS.w839, navPattern: "drawer" },
    { label: "w840", viewport: VIEWPORTS.w840, navPattern: "inline-row" },
    { label: "landscapePhone", viewport: VIEWPORTS.landscapePhone, navPattern: "drawer" },
  ] as const;

  for (const { label, viewport, navPattern } of cases) {
    test(`${label}: single-pane, both regions present, summary ordered before board, nav-pattern ${navPattern}`, async ({
      page,
    }) => {
      await gotoBoard(page, viewport);
      const host = page.locator(BOARD_HOST);

      await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
      await expect(host).toHaveAttribute("data-nav-pattern", navPattern);
      await expect(page.locator(SUMMARY_REGION)).toHaveCount(1);
      await expect(page.locator(BOARD_REGION)).toHaveCount(1);

      const summaryOrder = await page.locator(SUMMARY_REGION).getAttribute("data-page-order");
      const boardOrder = await page.locator(BOARD_REGION).getAttribute("data-page-order");
      expect(Number(summaryOrder)).toBeLessThan(Number(boardOrder));
    });
  }
});

test.describe("tracker/board: StatCard summary strip and TrackerCard columns render the app data", () => {
  test("four StatCard instances render inside the summary region", async ({ page }) => {
    await gotoBoard(page, VIEWPORTS.w840);
    await expect(page.locator(`${SUMMARY_REGION} [data-stat-card]`)).toHaveCount(4);
  });

  test("todo/in-progress/done columns each exist, every item renders as a TrackerCard", async ({
    page,
  }) => {
    await gotoBoard(page, VIEWPORTS.w840);
    await expect(page.locator('[data-tracker-column][data-tracker-status="todo"]')).toHaveCount(1);
    await expect(
      page.locator('[data-tracker-column][data-tracker-status="in-progress"]'),
    ).toHaveCount(1);
    await expect(page.locator('[data-tracker-column][data-tracker-status="done"]')).toHaveCount(1);
    await expect(page.locator(`${BOARD_REGION} [data-tracker-card]`)).toHaveCount(TRACKER_ITEM_COUNT);
  });
});

test.describe("tracker/board: TrackerCard degrades band with the real column width", () => {
  test("w599 (compact width): every card measures the minimal band", async ({ page }) => {
    await gotoBoard(page, VIEWPORTS.w599);
    const cards = page.locator(`${BOARD_REGION} [data-tracker-card]`);
    await expect(cards.first()).toHaveAttribute("data-presentation", "minimal", { timeout: 5000 });
    const count = await cards.count();
    expect(count).toBe(TRACKER_ITEM_COUNT);
    for (let i = 0; i < count; i++) {
      await expect(cards.nth(i)).toHaveAttribute("data-presentation", "minimal");
    }
  });

  test("1600x900 (wide): every card measures the full band", async ({ page }) => {
    await gotoBoard(page, { width: 1600, height: 900 });
    const cards = page.locator(`${BOARD_REGION} [data-tracker-card]`);
    await expect(cards.first()).toHaveAttribute("data-presentation", "full", { timeout: 5000 });
    const count = await cards.count();
    expect(count).toBe(TRACKER_ITEM_COUNT);
    for (let i = 0; i < count; i++) {
      await expect(cards.nth(i)).toHaveAttribute("data-presentation", "full");
    }
  });
});

test.describe("tracker/table: single-pane, one region, dense rows for every item", () => {
  test("w599: single-pane, table region present, one row per item", async ({ page }) => {
    await gotoTable(page, VIEWPORTS.w599);
    const host = page.locator(TABLE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(page.locator(TABLE_REGION)).toHaveCount(1);
    await expect(page.locator("[data-tracker-row]")).toHaveCount(TRACKER_ITEM_COUNT);
  });

  test("w840: still single-pane (no twoPaneIntent declared), same row count", async ({ page }) => {
    await gotoTable(page, VIEWPORTS.w840);
    const host = page.locator(TABLE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(page.locator("[data-tracker-row]")).toHaveCount(TRACKER_ITEM_COUNT);
  });
});

test.describe("tracker nav: clicking each nav item routes to its tracker page", () => {
  test("clicking the Tracker Board nav item routes to tracker/board", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-app-root]")).toHaveCount(1);

    await page.locator("[data-nav-item]", { hasText: "Tracker Board" }).click();

    await expect(page.locator(BOARD_HOST)).toHaveCount(1);
    await expect(page.locator("[data-app-root]")).toHaveCount(0);
  });

  test("clicking the Tracker Table nav item routes to tracker/table", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-nav-item]", { hasText: "Tracker Table" }).click();

    await expect(page.locator(TABLE_HOST)).toHaveCount(1);
    await expect(page.locator("[data-app-root]")).toHaveCount(0);
  });
});
