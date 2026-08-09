import { test, expect } from "@playwright/test";
import { VIEWPORTS } from "./support/viewports";

// Phase 2 exit gate. Boundary-anchored CT tests for the shell's two-axis
// size classifier (02-Allocation.md) plus the workbench v1 smoke
// (07-Showcase.md). All assertions are structural (DOM attributes, element
// counts) never pixel/screenshot based, per this suite's brief.
//
// Nav-pattern vocabulary: the assertions below use `data-nav-pattern` on
// [data-app-root] with 02-Allocation.md's own vocabulary
// (bottom-bar/drawer/inline-row), which is what AppShell.tsx ships.

const APP_ROOT = "[data-app-root]";

test.describe("shell size-class boundaries (02-Allocation.md)", () => {
  test("w599: width compact, no two-pane, bottom-bar nav", async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.w599);
    await page.goto("/");
    const root = page.locator(APP_ROOT);

    await expect(root).toHaveAttribute("data-width-class", "compact");
    await expect(root).toHaveAttribute("data-height-class", "regular");
    await expect(root).toHaveAttribute("data-two-pane", "false");
    await expect(root).toHaveAttribute("data-nav-pattern", "bottom-bar");
  });

  test("w600: width medium, no two-pane, drawer nav", async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.w600);
    await page.goto("/");
    const root = page.locator(APP_ROOT);

    await expect(root).toHaveAttribute("data-width-class", "medium");
    await expect(root).toHaveAttribute("data-height-class", "regular");
    await expect(root).toHaveAttribute("data-two-pane", "false");
    await expect(root).toHaveAttribute("data-nav-pattern", "drawer");
  });

  test("w839: width medium, no two-pane, drawer nav", async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.w839);
    await page.goto("/");
    const root = page.locator(APP_ROOT);

    await expect(root).toHaveAttribute("data-width-class", "medium");
    await expect(root).toHaveAttribute("data-height-class", "regular");
    await expect(root).toHaveAttribute("data-two-pane", "false");
    await expect(root).toHaveAttribute("data-nav-pattern", "drawer");
  });

  test("w840: width expanded, two-pane, inline-row nav", async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.w840);
    await page.goto("/");
    const root = page.locator(APP_ROOT);

    await expect(root).toHaveAttribute("data-width-class", "expanded");
    await expect(root).toHaveAttribute("data-height-class", "regular");
    await expect(root).toHaveAttribute("data-two-pane", "true");
    await expect(root).toHaveAttribute("data-nav-pattern", "inline-row");
  });

  test("landscapePhone: expanded width vetoed by compact height, drawer nav, no detail pane", async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.landscapePhone);
    await page.goto("/");
    const root = page.locator(APP_ROOT);

    await expect(root).toHaveAttribute("data-width-class", "expanded");
    await expect(root).toHaveAttribute("data-height-class", "compact");
    await expect(root).toHaveAttribute("data-two-pane", "false");
    await expect(root).toHaveAttribute("data-nav-pattern", "drawer");

    // Structural, not CSS-hidden: two-pane=false must mean the detail pane
    // is absent from the DOM entirely, so only the single primary pane
    // exists to count.
    await expect(page.locator("[data-pane]")).toHaveCount(1);
  });
});

test.describe("workbench v1 smoke (07-Showcase.md)", () => {
  test("frame, overlay, and five boundary presets are present", async ({
    page,
  }) => {
    await page.goto("/#/workbench");

    await expect(page.locator("iframe")).toHaveCount(1);
    await expect(page.locator("[data-workbench-overlay]")).toHaveCount(1);
    // One preset per boundary viewport this suite anchors on (599/600,
    // 839/840, landscape phone): support/viewports.ts is the single source,
    // never a duplicate constant in the workbench itself.
    await expect(page.locator("[data-preset]")).toHaveCount(5);
  });

  // Regression test for a review finding (2026-08-09): the shipped nav link
  // used href="#workbench" while main.tsx only special-cased "#/workbench",
  // so the only in-app entry point to the Workbench silently did nothing.
  // Every prior test reached the workbench via page.goto("/#/workbench")
  // directly, never by clicking the nav item, so this class of regression
  // went uncaught. Assert the real user path: click the nav item.
  test("clicking the Workbench nav item routes to the workbench", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("[data-app-root]")).toHaveCount(1);

    await page.locator('[data-nav-item]', { hasText: "Workbench" }).click();

    await expect(page.locator("[data-workbench-root]")).toHaveCount(1);
    await expect(page.locator("[data-app-root]")).toHaveCount(0);
  });
});
