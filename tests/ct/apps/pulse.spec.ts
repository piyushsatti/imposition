import { test, expect, type Page } from "@playwright/test";
import { VIEWPORTS } from "../support/viewports";
import { PULSE_ACTIVITY, PULSE_KPIS } from "../../../src/apps/pulse/data";
import { bucketToken } from "../../../src/shape/bucketToken";
import { STANDARD_BANDS } from "../../../src/shape/standardBands";

// pulse/dashboard (APP-2), reached at "#/pulse/dashboard" (src/main.tsx's
// Root()). Renders through PageHost at the shell's live size-class pair
// (src/shell/PageHost.tsx), same boundary-anchored viewports as
// tests/ct/shell.spec.ts and tests/ct/pagehost.spec.ts (this suite's own
// single source, tests/ct/support/viewports.ts). pulse/dashboard declares
// no twoPaneIntent (src/apps/pulse/declarations.ts), so the claim under
// test for arrangement is the same as tests/ct/apps/tracker.spec.ts's
// tracker/board case: arrangement stays "single-pane" and all three
// declared regions stay visible, in priority order, at every boundary
// (src/resolver/PageDeclaration.ts "a page with no twoPaneIntent... always
// shows every declared region, stacked, regardless of size class"),
// mechanically proven by resolvePage
// (tests/unit/resolver/test_resolvePage.test.ts already covers the pure
// function; this suite proves the same plan reaches the real DOM).
//
// StatCard and ChartPanel band degradation is asserted through the real
// page, not a controlled `token` prop (tests/ct/components.spec.ts and
// tests/ct/chart-panel.spec.ts already own that boundary math in
// isolation): pulsePage.css's KPI grid (repeat(auto-fit, minmax(12em,
// 1fr))) gives each StatCard a shrinking or growing share of the kpis
// region's own width, auto-fit rather than auto-fill so unused tracks
// collapse instead of reserving width the real cards never get.
//
// The band assertions below are a self-consistent oracle, not a
// hardcoded viewport-to-band table: each card's border-box width and
// computed font-size (the same inputs src/shape/useContainerToken.ts
// measures against) are read via page.evaluate, then run through the
// same bucketToken and STANDARD_BANDS (src/shape/bucketToken.ts,
// src/shape/standardBands.ts) the component itself buckets against, so
// the assertion is "the DOM agrees with the mechanism", never a number
// typed into this file. That alone would still pass under a regressed
// auto-fill, since the derived expectation always mirrors whatever the
// DOM already did; the wide-viewport case adds one hardcoded,
// measurement-independent floor (widthEm >= 18, token not "minimal")
// that only holds under auto-fit, to catch auto-fill coming back.

const PULSE_URL = "/#/pulse/dashboard";
const PAGE_HOST = '[data-page-host][data-page="pulse/dashboard"]';
const KPIS_REGION = '[data-page-region="kpis"]';
const CHART_REGION = '[data-page-region="chart"]';
const ACTIVITY_REGION = '[data-page-region="activity"]';

async function gotoPulse(page: Page, viewport: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(viewport);
  await page.goto(PULSE_URL);
  await expect(page.locator(PAGE_HOST)).toHaveCount(1);
}

test.describe("pulse/dashboard: single-pane at every boundary, no twoPaneIntent declared", () => {
  const cases = [
    { label: "w599", viewport: VIEWPORTS.w599 },
    { label: "w600", viewport: VIEWPORTS.w600 },
    { label: "w839", viewport: VIEWPORTS.w839 },
    { label: "w840", viewport: VIEWPORTS.w840 },
    { label: "landscapePhone", viewport: VIEWPORTS.landscapePhone },
  ] as const;

  for (const { label, viewport } of cases) {
    test(`${label}: single-pane, all three regions present, kpis before chart before activity`, async ({
      page,
    }) => {
      await gotoPulse(page, viewport);
      const host = page.locator(PAGE_HOST);

      await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
      await expect(page.locator(KPIS_REGION)).toHaveCount(1);
      await expect(page.locator(CHART_REGION)).toHaveCount(1);
      await expect(page.locator(ACTIVITY_REGION)).toHaveCount(1);

      const kpisOrder = await page.locator(KPIS_REGION).getAttribute("data-page-order");
      const chartOrder = await page.locator(CHART_REGION).getAttribute("data-page-order");
      const activityOrder = await page.locator(ACTIVITY_REGION).getAttribute("data-page-order");
      expect(Number(kpisOrder)).toBeLessThan(Number(chartOrder));
      expect(Number(chartOrder)).toBeLessThan(Number(activityOrder));
    });
  }
});

test.describe("pulse/dashboard: StatCard/ChartPanel instances and activity rows render the app data", () => {
  test("four StatCard instances render inside the kpis region", async ({ page }) => {
    await gotoPulse(page, VIEWPORTS.w840);
    await expect(page.locator(`${KPIS_REGION} [data-stat-card]`)).toHaveCount(PULSE_KPIS.length);
  });

  test("one ChartPanel renders inside the chart region", async ({ page }) => {
    await gotoPulse(page, VIEWPORTS.w840);
    await expect(page.locator(`${CHART_REGION} [data-chart-panel]`)).toHaveCount(1);
  });

  test("five activity rows render inside the activity region", async ({ page }) => {
    await gotoPulse(page, VIEWPORTS.w840);
    await expect(page.locator(`${ACTIVITY_REGION} [data-pulse-activity-item]`)).toHaveCount(
      PULSE_ACTIVITY.length,
    );
  });
});

// Self-consistent oracle, not a hardcoded viewport-to-band table: a
// hardcoded token drifts the moment the grid, the band thresholds, or the
// KPI count changes (exactly what made the old "w599 -> minimal, 1600x900
// -> full" pairing stale, real measurement never landed on either token).
// For each card this reads the same two inputs useContainerToken itself
// measures (border-box width via getBoundingClientRect, matching its
// ResizeObserver's borderBoxSize; computed font-size, matching its
// readFontSizePx) and runs them through the same bucketToken the component
// calls, so the assertion is "the DOM agrees with the mechanism", not "the
// DOM agrees with a number typed into this file".
//
// That self-consistency alone would pass even with the auto-fill bug
// still in place, since the derived expectation always mirrors whatever
// the DOM already did. The wide-viewport test adds one measurement-
// independent guard against exactly that: under auto-fill this card
// measured 214.859375px / 16px = 13.4375em (data-presentation="minimal",
// confirmed by probe before the CSS fix); under auto-fit the three unused
// tracks collapse and the four real cards share the row at
// 388px / 16px = 24.25em each, clearing the 18em stacked floor with
// margin. Asserting that floor directly is what would catch a regression
// back to auto-fill, which the self-consistent check alone cannot.
test.describe("pulse/dashboard: StatCard degrades band with the real kpis-grid width", () => {
  interface CardMeasurement {
    readonly widthPx: number;
    readonly fontSizePx: number;
    readonly presentation: string | null;
  }

  async function measureCards(page: Page): Promise<CardMeasurement[]> {
    return page.evaluate((selector) => {
      return Array.from(document.querySelectorAll(selector)).map((el) => ({
        widthPx: el.getBoundingClientRect().width,
        fontSizePx: parseFloat(getComputedStyle(el).fontSize),
        presentation: el.getAttribute("data-presentation"),
      }));
    }, `${KPIS_REGION} [data-stat-card]`);
  }

  test("w599 (compact width): every StatCard's presentation matches its own measured band", async ({
    page,
  }) => {
    await gotoPulse(page, VIEWPORTS.w599);
    const cards = page.locator(`${KPIS_REGION} [data-stat-card]`);
    await expect(cards.first()).not.toHaveAttribute("data-presentation", "unmeasured", { timeout: 5000 });
    const count = await cards.count();
    expect(count).toBe(PULSE_KPIS.length);

    const measurements = await measureCards(page);
    expect(measurements.length).toBe(count);
    for (const measurement of measurements) {
      const expectedToken = bucketToken(measurement.widthPx, measurement.fontSizePx, STANDARD_BANDS);
      expect(measurement.presentation).toBe(expectedToken);
    }
  });

  test("1600x900 (wide): every StatCard's presentation matches its own measured band, and clears the minimal floor", async ({
    page,
  }) => {
    await gotoPulse(page, { width: 1600, height: 900 });
    const cards = page.locator(`${KPIS_REGION} [data-stat-card]`);
    await expect(cards.first()).not.toHaveAttribute("data-presentation", "unmeasured", { timeout: 5000 });
    const count = await cards.count();
    expect(count).toBe(PULSE_KPIS.length);

    const measurements = await measureCards(page);
    expect(measurements.length).toBe(count);
    for (const measurement of measurements) {
      const widthEm = measurement.widthPx / measurement.fontSizePx;
      // The auto-fill regression guard: verified by the probe above
      // (24.25em per card at 1600x900 under auto-fit), so this bound is
      // real math, not an assumption.
      expect(widthEm).toBeGreaterThanOrEqual(18);

      const expectedToken = bucketToken(measurement.widthPx, measurement.fontSizePx, STANDARD_BANDS);
      expect(expectedToken).not.toBe("minimal");
      expect(measurement.presentation).toBe(expectedToken);
    }
  });
});
