import { test, expect, type Page } from "@playwright/test";

// src/shape/ (03-Shape.md, SHAPE-1 arm B, decided high confidence:
// src/prototypes/shape1/DECISION.md). Mounts the CT-only ShapeProbe
// (tests/ct/support/shapeProbe/) to prove the production mechanism end to
// end in a real browser: (a) the INFO-4 flash mitigation actually holds
// (no wrong-band frame is ever visible, not just "recorded as informational"
// the way the prototype's first-paint-flash.spec.ts did), and (b) live
// resize crosses band boundaries correctly in both directions.

const PROBE = "[data-shape-probe]";
const SAMPLE_FRAMES = 60; // ~1s at 60fps, generous margin past mount+measure

interface Sample {
  frame: number;
  token: string | null;
}

type WindowWithSamples = typeof window & { __shapeSamples: Sample[] };

async function installSampler(page: Page): Promise<void> {
  // Registered before navigation (addInitScript), so sampling starts
  // before React even mounts: the earliest possible observation, same
  // technique as the prototype's first-paint-flash.spec.ts.
  await page.addInitScript(({ maxFrames }: { maxFrames: number }) => {
    const win = window as WindowWithSamples;
    win.__shapeSamples = [];
    let frame = 0;

    function readToken(): string | null {
      const el = document.querySelector("[data-shape-probe]");
      return el ? el.getAttribute("data-token") : null;
    }

    function tick(): void {
      frame += 1;
      win.__shapeSamples.push({ frame, token: readToken() });
      if (frame < maxFrames) {
        requestAnimationFrame(tick);
      }
    }
    requestAnimationFrame(tick);
  }, { maxFrames: SAMPLE_FRAMES });
}

async function collectSamples(page: Page): Promise<Sample[]> {
  return page.evaluate(() => (window as WindowWithSamples).__shapeSamples);
}

// A rendered frame is "wrong" only if it shows a real, incorrect band.
// `null` (element not yet mounted) and `"unmeasured"` (mounted, layout
// effect not yet committed) are the documented pre-measurement states,
// never a guess, so neither counts as a flash.
function wrongBandFrames(samples: Sample[], settledToken: string): Sample[] {
  return samples.filter(
    (s) => s.token !== null && s.token !== "unmeasured" && s.token !== settledToken,
  );
}

test.describe("src/shape: no wrong-band flash on first paint (INFO-4 mitigation)", () => {
  // One case per band: whichever band the probe loads into, the first
  // real (non-"unmeasured") token observed must already be the settled
  // one, at every band, not just the one width the prototype's
  // informational spec happened to sample.
  const cases: { widthEm: number; settled: string }[] = [
    { widthEm: 40, settled: "wide" },
    { widthEm: 20, settled: "medium" },
    { widthEm: 5, settled: "narrow" },
  ];

  for (const { widthEm, settled } of cases) {
    test(`cold load at ${widthEm}em settles as "${settled}" with zero wrong-band frames`, async ({
      page,
    }) => {
      await installSampler(page);
      await page.goto(`/tests/ct/support/shapeProbe/gallery.html?width=${widthEm}`);
      await page.locator("[data-gallery-ready]").waitFor({ state: "attached" });
      await page.waitForLoadState("networkidle");
      // Let the sampler exhaust its frame budget so "settled" reflects a
      // fully stable value, not just the sample at networkidle.
      await page.waitForTimeout((SAMPLE_FRAMES / 60) * 1000 + 200);

      const samples = await collectSamples(page);
      const wrong = wrongBandFrames(samples, settled);

      test.info().attach(`shape-probe-${widthEm}em.json`, {
        body: JSON.stringify({ widthEm, settled, samples, wrong }, null, 2),
        contentType: "application/json",
      });

      // Gating, unlike the prototype's INFO-4 spec: this is the mechanism
      // the mitigation was built for, so it must actually hold.
      expect(wrong, `wrong-band frames: ${JSON.stringify(wrong)}`).toHaveLength(0);

      await expect(page.locator(PROBE)).toHaveAttribute("data-token", settled);
    });
  }
});

test.describe("src/shape: live resize crosses bands correctly", () => {
  test("resizing the stage crosses wide -> medium -> narrow and back", async ({ page }) => {
    await page.goto("/tests/ct/support/shapeProbe/gallery.html?width=40");
    await page.waitForSelector("[data-gallery-ready]");

    const probe = page.locator(PROBE);
    await expect(probe).toHaveAttribute("data-token", "wide");

    await page.evaluate(() => {
      const stage = document.querySelector("[data-probe-stage]") as HTMLElement;
      stage.style.width = "20em";
    });
    await expect(probe).toHaveAttribute("data-token", "medium");

    await page.evaluate(() => {
      const stage = document.querySelector("[data-probe-stage]") as HTMLElement;
      stage.style.width = "5em";
    });
    await expect(probe).toHaveAttribute("data-token", "narrow");

    // And back up, proving the observer is live in both directions, not a
    // one-shot measurement at mount.
    await page.evaluate(() => {
      const stage = document.querySelector("[data-probe-stage]") as HTMLElement;
      stage.style.width = "40em";
    });
    await expect(probe).toHaveAttribute("data-token", "wide");
  });

  test("resizing across the exact band boundaries (18em, 30em)", async ({ page }) => {
    await page.goto("/tests/ct/support/shapeProbe/gallery.html?width=40");
    await page.waitForSelector("[data-gallery-ready]");

    const probe = page.locator(PROBE);

    await page.evaluate(() => {
      const stage = document.querySelector("[data-probe-stage]") as HTMLElement;
      stage.style.width = "17.9375em"; // just below 18em: narrow
    });
    await expect(probe).toHaveAttribute("data-token", "narrow");

    await page.evaluate(() => {
      const stage = document.querySelector("[data-probe-stage]") as HTMLElement;
      stage.style.width = "18em"; // at 18em: medium
    });
    await expect(probe).toHaveAttribute("data-token", "medium");

    await page.evaluate(() => {
      const stage = document.querySelector("[data-probe-stage]") as HTMLElement;
      stage.style.width = "29.9375em"; // just below 30em: still medium
    });
    await expect(probe).toHaveAttribute("data-token", "medium");

    await page.evaluate(() => {
      const stage = document.querySelector("[data-probe-stage]") as HTMLElement;
      stage.style.width = "30em"; // at 30em: wide
    });
    await expect(probe).toHaveAttribute("data-token", "wide");
  });
});
