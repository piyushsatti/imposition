// Authoring probe (arm B): proves live bucketing, StatCardB's
// uncontrolled/measured mode (no token prop) reacting to a real
// ResizeObserver as the stage element's inline width changes, contrast
// with the unit test's token-prop path. Loads
// src/prototypes/shape1/arm-b/probe/gallery.html directly (never a build
// entry point), mirrors tests/ct/prototypes/arm-b.spec.ts's page.goto
// convention.

import { test, expect } from "@playwright/test";

test.describe("StatCardB probe: live ResizeObserver bucketing (arm B)", () => {
  test("resizing the stage crosses full -> stacked -> minimal without a token prop", async ({
    page,
  }) => {
    await page.goto("/src/prototypes/shape1/arm-b/probe/gallery.html?width=40");
    await page.waitForSelector("[data-gallery-ready]");

    const card = page.locator("[data-stat-card]");
    await expect(card).toHaveAttribute("data-presentation", "full");

    await page.evaluate(() => {
      const stage = document.querySelector("[data-probe-stage]") as HTMLElement;
      stage.style.width = "24em";
    });
    await expect(card).toHaveAttribute("data-presentation", "stacked");

    await page.evaluate(() => {
      const stage = document.querySelector("[data-probe-stage]") as HTMLElement;
      stage.style.width = "10em";
    });
    await expect(card).toHaveAttribute("data-presentation", "minimal");

    // and back up, proving the observer is live in both directions, not a
    // one-shot measurement at mount.
    await page.evaluate(() => {
      const stage = document.querySelector("[data-probe-stage]") as HTMLElement;
      stage.style.width = "40em";
    });
    await expect(card).toHaveAttribute("data-presentation", "full");
  });
});
