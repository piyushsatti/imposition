import { test, expect, type ConsoleMessage, type Page } from "@playwright/test";

// SHAPE-1 arm B proof (CRITERIA.md C1/C3, and the presentation-ladder half
// of the shared demo component's spec). Mounts via
// gallery.html/gallery.tsx (a Vite dev-server-only entry under
// src/prototypes/shape1/arm-b/, never wired into index.html/main.tsx),
// the same pattern arm A's proof file used before arm A was removed after
// the SHAPE-1 decision (see ../../../src/prototypes/shape1/DECISION.md and
// commit c5e3d8e). This is arm B's own zero-width sweep, ladder-boundary
// proof, and resize-storm stability proof; the combined, both-arm C1 file
// CRITERIA.md names (tests/ct/prototypes/shape1/zero-width.spec.ts) is
// assembled once both arms exist alongside each other.

type FixtureName = "plain" | "flex" | "grid" | "absolute";

const FIXTURES: readonly FixtureName[] = ["plain", "flex", "grid", "absolute"];

// Ladder boundaries (CRITERIA.md "Shared demo component": full >= 30em,
// stacked 18em-30em, minimal < 18em). Same table arm A's proof file used
// (before its removal after the SHAPE-1 decision, see
// ../../../src/prototypes/shape1/DECISION.md and commit c5e3d8e), kept
// self-contained here rather than imported across the arm boundary: each
// arm's proof file stays independent, matching CRITERIA.md's own per-arm
// test-file split.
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
  await page.goto(`/src/prototypes/shape1/arm-b/gallery.html?fixture=${fixture}&width=${widthEm}`);
  await page.locator("[data-gallery-ready]").waitFor({ state: "attached" });
}

test.describe("C1 zero-width regression sweep (CRITERIA.md, arm B)", () => {
  for (const fixture of FIXTURES) {
    for (const [label, widthEm] of Object.entries(WIDTH_EM)) {
      test(`${fixture} fixture at ${label} (${widthEm}em): card inline size is never 0`, async ({
        page,
      }) => {
        await gotoFixture(page, fixture, widthEm);
        const width = await page
          .locator("[data-ib-b-card]")
          .evaluate((el) => el.getBoundingClientRect().width);

        // Any failure here names the failing (fixture, boundary) pair
        // directly in the report. Per CRITERIA.md's "How to read the
        // result": a failure on arm B at any context is a defect in arm
        // B's own sizing, its mechanism applies no container-type
        // anywhere, so it should never collapse from CSS Containment,
        // only from a bug in InboxCardB.tsx/useContainerToken.ts.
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
    test(`plain fixture at ${label} (${WIDTH_EM[label]}em): data-presentation is "${presentation}"`, async ({
      page,
    }) => {
      await gotoFixture(page, "plain", WIDTH_EM[label]);
      await expect(page.locator("[data-ib-b-card]")).toHaveAttribute(
        "data-presentation",
        presentation,
      );
    });
  }

  // Same ladder, evaluated through each C1 hazard context: a mismatch here
  // means the measured token diverges from what the raw inline size alone
  // would produce, a stricter form of the C1 regression than the
  // zero-width sweep above catches on its own.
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
        await expect(page.locator("[data-ib-b-card]")).toHaveAttribute(
          "data-presentation",
          presentation,
        );
      }
    });
  }
});

test.describe("C3 resize-storm stability (CRITERIA.md, arm B only)", () => {
  test("rapid continuous width animation across bands produces zero ResizeObserver loop warnings", async ({
    page,
  }) => {
    const loopWarnings: string[] = [];
    page.on("console", (msg: ConsoleMessage) => {
      if (msg.text().includes("ResizeObserver loop completed with undelivered notifications")) {
        loopWarnings.push(msg.text());
      }
    });

    await gotoFixture(page, "plain", WIDTH_EM.midStacked);

    // Drive the plain fixture's stage element across the full/stacked/
    // minimal em bands every animation frame for ~2s (CRITERIA.md C3),
    // through the same rAF-batched path useContainerToken.ts uses in
    // production, under load. The plain fixture's stage is the definite-
    // sized element the test controls directly (fixtures.tsx); the card
    // inside it is arm B's normal, uncontrolled (measured) mode.
    await page.evaluate(async () => {
      const stage = document.querySelector('[data-fixture-stage="plain"]');
      if (!stage) throw new Error("plain fixture stage not found");
      const widthsEm = [5, 15, 18, 24, 30, 45, 12, 28];
      const durationMs = 2000;
      const start = performance.now();
      let i = 0;
      await new Promise<void>((resolve) => {
        function step(): void {
          (stage as HTMLElement).style.width = `${widthsEm[i % widthsEm.length]}em`;
          i += 1;
          if (performance.now() - start < durationMs) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        }
        requestAnimationFrame(step);
      });
    });

    // Give any trailing rAF-batched callback or queued console message a
    // final frame to land before asserting.
    await page.waitForTimeout(100);

    expect(loopWarnings).toHaveLength(0);
  });
});
