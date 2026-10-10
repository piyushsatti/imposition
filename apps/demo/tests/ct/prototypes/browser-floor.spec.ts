import { test, expect } from "@playwright/test";

// SHAPE-1 C5: browser floor confirmation (CRITERIA.md C5, spike criterion
// 5, 03-Shape.md decision procedure item 5). Minimal repro markup per
// spike Q1/Q2, deliberately independent of InboxCard/the ladder gallery:
// this is a spec-conformance check on CSS Containment L3's inline-size
// containment, not a ladder-instance check. Built via page.setContent, no
// React, no fixtures.tsx.
//
// Pinned floor (package.json: @playwright/test 1.62.1; confirmed by
// reading node_modules/.pnpm/playwright-core@1.62.1/node_modules/
// playwright-core/browsers.json at build time): Chromium
// 151.0.7922.34 ("Chrome for Testing"). playwright.config.ts only runs a
// `chromium` project, so this is the actual floor the prototype is
// exercised against.
//
// Both cited bugs (WebKit #256047, Bugzilla 1794040) were filed against
// WebKit/Firefox, not Chromium; run here anyway per CRITERIA.md, because
// the underlying containment behavior is shared spec text (CSS
// Containment L3), to confirm rather than assume Chromium 151 is clean.

test.describe("C5 browser floor confirmation (CRITERIA.md)", () => {
  test("records the pinned Chromium build under test", async ({ browser }) => {
    // Not a pass/fail assertion: the version string itself is the record
    // (CRITERIA.md "the test's leading comment records the exact Chromium
    // version string"). Asserting non-empty just guards against a silently
    // empty read.
    const version = browser.version();
    test.info().annotations.push({ type: "chromium-version", description: version });
    expect(version.length).toBeGreaterThan(0);
  });

  test("grid auto-fit column under inline-size containment: computed width != 0 (WebKit #256047 class)", async ({
    page,
  }) => {
    // Repro shape: a definite-sized stage, a grid with an auto-fit track
    // (repeat(auto-fit, minmax(10em, 1fr)), the exact WebKit #256047
    // track function), and one grid item carrying container-type:
    // inline-size on itself (a container cannot query itself per spike
    // Q2, but it can still be *sized* by inline-size containment, which
    // is the collapse under test here, not a container-query match).
    await page.setContent(`<!doctype html>
<html><body>
  <div id="stage" style="width: 40em;">
    <div id="grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(10em, 1fr));">
      <div id="col" style="container-type: inline-size;">
        <div id="content">grid auto-fit content</div>
      </div>
    </div>
  </div>
</body></html>`);

    const width = await page.locator("#col").evaluate((el) => el.getBoundingClientRect().width);

    // "fixed" = this passes (width > 0); "present" = this fails and the
    // failure itself is the record (CRITERIA.md "How to read the
    // result"), not a gate to silently retry.
    expect(width).toBeGreaterThan(0);
  });

  test("element height under inline-size containment: computed height != 0 (Firefox #1794040 class)", async ({
    page,
  }) => {
    // Repro shape: inline-size containment applies size containment only
    // to the inline axis; the block axis (height) must still derive from
    // content normally. Bugzilla 1794040 was a containment bitfield bug
    // that zeroed block-size anyway. Definite-width stage + a
    // container-type: inline-size box whose only content is a fixed-height
    // child: if the bug is present, the box's own height collapses to 0
    // despite its child having explicit height.
    await page.setContent(`<!doctype html>
<html><body>
  <div id="stage" style="width: 20em;">
    <div id="box" style="container-type: inline-size;">
      <div id="child" style="height: 5em; width: 5em;"></div>
    </div>
  </div>
</body></html>`);

    const height = await page.locator("#box").evaluate((el) => el.getBoundingClientRect().height);

    expect(height).toBeGreaterThan(0);
  });
});
