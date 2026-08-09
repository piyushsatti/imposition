import { test, expect, type Page } from "@playwright/test";

// SHAPE-1 arm A proof (CRITERIA.md C1, and the presentation-ladder half of
// the shared demo component's spec). Mounts via gallery.html/gallery.tsx
// (a Vite dev-server-only entry under src/prototypes/shape1/arm-a/, never
// wired into index.html/main.tsx), the only way to get real React + real
// CSS `@container` evaluation without a CT-react runner (none is
// installed, CRITERIA.md forbids adding one). This is arm A's own
// zero-width sweep and ladder-boundary proof; the combined, both-arm C1
// file CRITERIA.md names (tests/ct/prototypes/shape1/zero-width.spec.ts)
// is assembled once arm B exists alongside it.

type FixtureName = "plain" | "flex" | "grid" | "absolute";

const FIXTURES: readonly FixtureName[] = ["plain", "flex", "grid", "absolute"];

// Ladder boundaries (CRITERIA.md "Shared demo component": full >= 30em,
// stacked 18em-30em, minimal < 18em). Boundary-anchored pairs, same
// convention as tests/ct/support/viewports.ts: just-below/at, never a
// midpoint, an off-by-one lives at the boundary.
const WIDTH_EM = {
  minimalLow: 10,
  belowStacked: 17.9375,
  atStacked: 18,
  midStacked: 24,
  belowFull: 29.9375,
  atFull: 30,
  fullHigh: 45,
} as const;

async function gotoFixture(page: Page, fixture: FixtureName, widthEm: number): Promise<void> {
  await page.goto(`/src/prototypes/shape1/arm-a/gallery.html?fixture=${fixture}&width=${widthEm}`);
  await page.locator("[data-gallery-ready]").waitFor({ state: "attached" });
}

async function wrapperWidthPx(page: Page): Promise<number> {
  return page.locator("[data-ib-a-wrapper]").evaluate((el) => el.getBoundingClientRect().width);
}

async function presentationToken(page: Page): Promise<string> {
  return page
    .locator("[data-ib-a-card]")
    .evaluate((el) => getComputedStyle(el).getPropertyValue("--presentation").trim());
}

test.describe("C1 zero-width regression sweep (CRITERIA.md, arm A)", () => {
  for (const fixture of FIXTURES) {
    for (const [label, widthEm] of Object.entries(WIDTH_EM)) {
      test(`${fixture} fixture at ${label} (${widthEm}em): wrapper inline size is never 0`, async ({
        page,
      }) => {
        if (fixture === "flex" || fixture === "absolute") {
          test.fail(
            true,
            "SHAPE-1 evidence (2026-08-09): container-type inline-size collapses content-sized ancestors to 0px in these two hazard contexts; this is why arm A lost. See CRITERIA.md C1 and DECISION.md.",
          );
        }

        await gotoFixture(page, fixture, widthEm);
        const width = await wrapperWidthPx(page);

        // Any failure here names the failing (fixture, boundary) pair
        // directly in the report (CRITERIA.md "How to read the result"):
        // a collapse on flex/grid/absolute is the containment hazard
        // materializing, a collapse on plain is a defect in this arm's
        // own wrapper CSS, not the hazard the fixture exists to catch.
        expect(width).toBeGreaterThan(0);
      });
    }
  }
});

test.describe("Presentation ladder (03-Shape.md, CRITERIA.md shared demo component)", () => {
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
    test(`plain fixture at ${label} (${WIDTH_EM[label]}em): --presentation is "${presentation}"`, async ({
      page,
    }) => {
      await gotoFixture(page, "plain", WIDTH_EM[label]);
      await expect
        .poll(() => presentationToken(page))
        .toBe(presentation);
    });
  }

  // Same ladder, evaluated through each C1 hazard context: a mismatch here
  // means the containment mitigation changes the presentation the ladder
  // selects, not just the raw inline size, a stricter form of the C1
  // regression than the zero-width sweep alone catches.
  for (const fixture of FIXTURES) {
    test(`${fixture} fixture: presentation matches the plain fixture at every boundary`, async ({
      page,
    }) => {
      if (fixture === "flex" || fixture === "absolute") {
        test.fail(
          true,
          "Non-binding parity check: content-sized flex/absolute children never adopt the stage width; fails identically under both arms, does not discriminate. See DECISION.md.",
        );
      }

      for (const { label, presentation } of EXPECTED) {
        await gotoFixture(page, fixture, WIDTH_EM[label]);
        await expect.poll(() => presentationToken(page)).toBe(presentation);
      }
    });
  }
});
