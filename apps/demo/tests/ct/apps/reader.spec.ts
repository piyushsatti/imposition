import { test, expect, type Page } from "@playwright/test";
import { VIEWPORTS } from "../support/viewports";
import { ARTICLE } from "../../../src/apps/reader/data";

// reader/article (04-Pages-and-Resolver.md, APP-2 page list). Same
// boundary-anchored viewports as tests/ct/shell.spec.ts,
// tests/ct/pagehost.spec.ts, and the other apps/*.spec.ts suites (this
// suite's own single source, tests/ct/support/viewports.ts): the claim
// under test is that reader/article's arrangement comes entirely from
// resolvePage's plan at the shell's live size-class pair, never a
// page-local breakpoint (05-Verification check:responsive gate).
//
// Mounted via tests/ct/support/reader/gallery.html rather than a
// "#/reader/article" main.tsx route: that route does not exist yet
// (parallel agents own src/main.tsx, out of scope here). The gallery
// fixture mounts the real ReaderPage component, so PageHost still
// resolves against the shell's real, live useSizeClasses/classify
// pipeline; only the entry point differs from tests/ct/apps/notes.spec.ts,
// never the resolver mechanism under test.

const READER_GALLERY_URL = "/tests/ct/support/reader/gallery.html";
const PAGE_HOST = "[data-page-host]";
const ARTICLE_REGION = '[data-page-region="article"]';
const TOC_REGION = '[data-page-region="toc"]';

async function gotoReader(page: Page, viewport: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(viewport);
  await page.goto(READER_GALLERY_URL);
  await page.locator("[data-gallery-ready]").waitFor({ state: "attached" });
  await expect(page.locator(PAGE_HOST)).toHaveCount(1);
}

test.describe("reader/article: renders through PageHost, arrangement per resolvePage's plan", () => {
  test("w599: single-pane, toc region dropped, article region present", async ({ page }) => {
    await gotoReader(page, VIEWPORTS.w599);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page", "reader/article");
    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(page.locator(ARTICLE_REGION)).toHaveCount(1);
    // Structural, not CSS-hidden: a dropped region is absent from the DOM
    // entirely, matching resolvePage's own contract (same assertion style
    // as tests/ct/pagehost.spec.ts / tests/ct/apps/notes.spec.ts).
    await expect(page.locator(TOC_REGION)).toHaveCount(0);
  });

  test("w600: single-pane, medium width does not clear the expanded boundary", async ({ page }) => {
    await gotoReader(page, VIEWPORTS.w600);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(page.locator(ARTICLE_REGION)).toHaveCount(1);
    await expect(page.locator(TOC_REGION)).toHaveCount(0);
  });

  test("w839: single-pane, one em below the expanded boundary", async ({ page }) => {
    await gotoReader(page, VIEWPORTS.w839);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(page.locator(ARTICLE_REGION)).toHaveCount(1);
    await expect(page.locator(TOC_REGION)).toHaveCount(0);
  });

  test("w840: two-pane, both regions present, article ordered before toc", async ({ page }) => {
    await gotoReader(page, VIEWPORTS.w840);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "two-pane");
    await expect(page.locator(ARTICLE_REGION)).toHaveCount(1);
    await expect(page.locator(TOC_REGION)).toHaveCount(1);

    const articleOrder = await page.locator(ARTICLE_REGION).getAttribute("data-page-order");
    const tocOrder = await page.locator(TOC_REGION).getAttribute("data-page-order");
    expect(Number(articleOrder)).toBeLessThan(Number(tocOrder));
  });

  test("landscapePhone: expanded width vetoed by compact height, single-pane, toc region dropped", async ({
    page,
  }) => {
    await gotoReader(page, VIEWPORTS.landscapePhone);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(page.locator(ARTICLE_REGION)).toHaveCount(1);
    await expect(page.locator(TOC_REGION)).toHaveCount(0);
  });
});

test.describe("reader/article: pure content, no laddered component, article and toc match the data", () => {
  test("w840 two-pane: article region renders the article body, toc region renders one link per section", async ({
    page,
  }) => {
    await gotoReader(page, VIEWPORTS.w840);

    await expect(page.locator(`${ARTICLE_REGION} [data-reader-article-title]`)).toHaveText(
      ARTICLE.title,
    );
    await expect(page.locator(`${ARTICLE_REGION} [data-reader-section]`)).toHaveCount(
      ARTICLE.sections.length,
    );
    await expect(page.locator(`${TOC_REGION} [data-reader-toc-item]`)).toHaveCount(
      ARTICLE.sections.length,
    );

    const firstSection = ARTICLE.sections[0]!;
    await expect(page.locator(`${TOC_REGION} [data-reader-toc-link]`).first()).toHaveAttribute(
      "href",
      `#${firstSection.id}`,
    );
  });

  test("w599 single-pane: toc is entirely absent from the DOM, article still renders every section", async ({
    page,
  }) => {
    await gotoReader(page, VIEWPORTS.w599);

    await expect(page.locator("[data-reader-toc]")).toHaveCount(0);
    await expect(page.locator(`${ARTICLE_REGION} [data-reader-section]`)).toHaveCount(
      ARTICLE.sections.length,
    );
  });
});
