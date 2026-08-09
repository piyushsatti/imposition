import { test, type Page } from "@playwright/test";

// SHAPE-1 INFO-4: first-paint flash (CRITERIA.md INFO-4, spike criterion
// 4, dropped as exit-blocking by SHAPE-3, no SSR for v1). Informational
// only: no expect(...).toBe(...) gates this suite (CRITERIA.md "the test
// always passes and writes its finding to the report/attachment"). Loads
// each arm's `plain` fixture cold at 20em (inside the 18em-30em `stacked`
// band, CRITERIA.md's shared ladder), samples the resolved presentation on
// every animation frame from the earliest possible moment (an init script
// registered before navigation, so it starts sampling before React even
// mounts) through settle, and records whether an incorrect presentation
// was ever visible and for how many frames.
//
// Mounts via gallery.html, same pattern as arm-a.spec.ts/arm-b.spec.ts.

const WIDTH_EM = 20; // stacked band: expected settled presentation is "stacked"
const SAMPLE_FRAMES = 60; // ~1s at 60fps, generous margin past both arms' mount+measure path

interface Sample {
  frame: number;
  tMs: number;
  token: string | null;
}

type WindowWithSamples = typeof window & { __shapeSamples: Sample[] };

async function installSampler(page: Page): Promise<void> {
  await page.addInitScript(({ maxFrames }: { maxFrames: number }) => {
    const win = window as WindowWithSamples;
    win.__shapeSamples = [];
    const start = performance.now();
    let frame = 0;

    function readToken(): string | null {
      const a = document.querySelector("[data-ib-a-card]");
      if (a) {
        return getComputedStyle(a).getPropertyValue("--presentation").trim() || null;
      }
      const b = document.querySelector("[data-ib-b-card]");
      if (b) {
        return b.getAttribute("data-presentation");
      }
      return null;
    }

    function tick(): void {
      frame += 1;
      win.__shapeSamples.push({
        frame,
        tMs: performance.now() - start,
        token: readToken(),
      });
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

function summarize(
  samples: Sample[],
  settledToken: string,
): { firstToken: string | null; firstFrame: number | null; wrongFrames: number; flashed: boolean } {
  const observed = samples.filter((s) => s.token !== null);
  const first = observed[0];
  const firstToken = first ? first.token : null;
  const firstFrame = first ? first.frame : null;
  const wrongFrames = observed.filter((s) => s.token !== settledToken).length;
  return { firstToken, firstFrame, wrongFrames, flashed: wrongFrames > 0 };
}

test.describe("INFO-4 first-paint flash (CRITERIA.md, informational, not exit-blocking)", () => {
  test("arm A: cold load at 20em (stacked band), first-frame vs settled presentation", async ({
    page,
  }) => {
    await installSampler(page);
    await page.goto(`/src/prototypes/shape1/arm-a/gallery.html?fixture=plain&width=${WIDTH_EM}`);
    await page.locator("[data-gallery-ready]").waitFor({ state: "attached" });
    await page.waitForLoadState("networkidle");
    // Let the sampler exhaust its frame budget so "settled" reflects a
    // fully stable value, not just the sample at networkidle.
    await page.waitForTimeout((SAMPLE_FRAMES / 60) * 1000 + 200);

    const samples = await collectSamples(page);
    const result = summarize(samples, "stacked");

    test.info().attach("arm-a-info4.json", {
      body: JSON.stringify({ widthEm: WIDTH_EM, samples, result }, null, 2),
      contentType: "application/json",
    });

    // Informational only, per CRITERIA.md: no gating assertion. The
    // attachment above is the record.
  });

  test("arm B: cold load at 20em (stacked band), first-frame vs settled presentation", async ({
    page,
  }) => {
    await installSampler(page);
    await page.goto(`/src/prototypes/shape1/arm-b/gallery.html?fixture=plain&width=${WIDTH_EM}`);
    await page.locator("[data-gallery-ready]").waitFor({ state: "attached" });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout((SAMPLE_FRAMES / 60) * 1000 + 200);

    const samples = await collectSamples(page);
    const result = summarize(samples, "stacked");

    test.info().attach("arm-b-info4.json", {
      body: JSON.stringify({ widthEm: WIDTH_EM, samples, result }, null, 2),
      contentType: "application/json",
    });
  });
});
