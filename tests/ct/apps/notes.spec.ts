import { test, expect, type Page } from "@playwright/test";
import { VIEWPORTS } from "../support/viewports";
import { NOTES } from "../../../src/apps/notes/data";

// notes/list (04-Pages-and-Resolver.md, APP-2). Same boundary-anchored
// viewports as tests/ct/shell.spec.ts and tests/ct/pagehost.spec.ts (this
// suite's own single source, tests/ct/support/viewports.ts): the claim
// under test is that notes/list's arrangement comes entirely from
// resolvePage's plan at the shell's live size-class pair, never a
// page-local breakpoint (05-Verification check:responsive gate), and that
// NoteCard's own presentation band comes entirely from its own measured
// container width, never from the window size class directly.
//
// "#/notes/list" is a standalone top-level route (src/main.tsx), same
// convention as "#/workbench" and "#/pagehost-demo": no ShellNav chrome on
// this route itself, reached from the app shell's own nav
// (src/shell/AppShell.tsx ROUTE_HREF).

const NOTES_LIST_URL = "/#/notes/list";
const PAGE_HOST = "[data-page-host]";
const LIST_REGION = '[data-page-region="list"]';
const PREVIEW_REGION = '[data-page-region="preview"]';
const NOTE_LIST_ITEM = "[data-note-list-item]";
const NOTE_CARD = "[data-note-card]";

async function gotoNotes(page: Page, viewport: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(viewport);
  await page.goto(NOTES_LIST_URL);
  await expect(page.locator(PAGE_HOST)).toHaveCount(1);
}

test.describe("notes/list: renders through PageHost, arrangement per resolvePage's plan", () => {
  test("w599: single-pane, preview region dropped, full note list rendered", async ({ page }) => {
    await gotoNotes(page, VIEWPORTS.w599);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page", "notes/list");
    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(page.locator(LIST_REGION)).toHaveCount(1);
    // Structural, not CSS-hidden: a dropped region is absent from the DOM
    // entirely, matching resolvePage's own contract.
    await expect(page.locator(PREVIEW_REGION)).toHaveCount(0);
    await expect(page.locator(NOTE_LIST_ITEM)).toHaveCount(NOTES.length);
  });

  test("w839: single-pane, one em below the expanded boundary", async ({ page }) => {
    await gotoNotes(page, VIEWPORTS.w839);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(page.locator(PREVIEW_REGION)).toHaveCount(0);
  });

  test("w840: two-pane, both regions present, list ordered before preview", async ({ page }) => {
    await gotoNotes(page, VIEWPORTS.w840);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "two-pane");
    await expect(page.locator(LIST_REGION)).toHaveCount(1);
    await expect(page.locator(PREVIEW_REGION)).toHaveCount(1);

    const listOrder = await page.locator(LIST_REGION).getAttribute("data-page-order");
    const previewOrder = await page.locator(PREVIEW_REGION).getAttribute("data-page-order");
    expect(Number(listOrder)).toBeLessThan(Number(previewOrder));
  });

  test("landscapePhone: expanded width vetoed by compact height, single-pane", async ({ page }) => {
    await gotoNotes(page, VIEWPORTS.landscapePhone);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(page.locator(PREVIEW_REGION)).toHaveCount(0);
  });
});

test.describe("notes/list: two-pane behavior per plan, selection wiring", () => {
  test("w840 two-pane: selecting a note fills the preview pane, the list stays visible beside it", async ({
    page,
  }) => {
    await gotoNotes(page, VIEWPORTS.w840);

    await page.locator(NOTE_LIST_ITEM).first().click();

    // Two-pane: `preview` is its own region (04-Pages-and-Resolver.md
    // twoPaneIntent), the list is never swapped out.
    await expect(page.locator(LIST_REGION).locator(NOTE_LIST_ITEM)).toHaveCount(NOTES.length);
    await expect(page.locator(`${PREVIEW_REGION} [data-note-preview-title]`)).toHaveText(
      NOTES[0]!.title,
    );
    await expect(page.locator(NOTE_LIST_ITEM).first()).toHaveAttribute("data-selected", "true");
  });

  test("w599 single-pane: selecting a note swaps the list region to the preview in place, no route change", async ({
    page,
  }) => {
    await gotoNotes(page, VIEWPORTS.w599);

    await page.locator(NOTE_LIST_ITEM).first().click();

    // `preview` never exists in single-pane at all (twoPaneIntent drops
    // it); the in-place swap happens entirely inside the `list` region.
    await expect(page.locator(PREVIEW_REGION)).toHaveCount(0);
    await expect(page.locator(NOTE_LIST_ITEM)).toHaveCount(0);
    await expect(page.locator(`${LIST_REGION} [data-note-preview-title]`)).toHaveText(
      NOTES[0]!.title,
    );
    expect(page.url()).toContain("#/notes/list");

    await page.locator("[data-note-preview-back]").click();
    await expect(page.locator(NOTE_LIST_ITEM)).toHaveCount(NOTES.length);
    await expect(page.locator("[data-note-preview-title]")).toHaveCount(0);
  });
});

test.describe("notes/list: NoteCard degrades by its own measured container band, never the window size class", () => {
  test("w840 two-pane: the list column halves, NoteCard measures ~25.75em and renders stacked", async ({
    page,
  }) => {
    await gotoNotes(page, VIEWPORTS.w840);
    const card = page.locator(NOTE_CARD).first();

    await expect(card).toHaveAttribute("data-presentation", "stacked", { timeout: 5000 });
    await expect(card.locator('[data-note-field="title"]')).toBeVisible();
    await expect(card.locator('[data-note-field="snippet"]')).toBeVisible();
    await expect(card.locator('[data-note-field="date"]')).toHaveCount(0);
  });

  test("w839 single-pane: the list column keeps the full window width, NoteCard renders full", async ({
    page,
  }) => {
    await gotoNotes(page, VIEWPORTS.w839);
    const card = page.locator(NOTE_CARD).first();

    await expect(card).toHaveAttribute("data-presentation", "full", { timeout: 5000 });
    for (const field of ["title", "snippet", "date"]) {
      await expect(card.locator(`[data-note-field="${field}"]`)).toBeVisible();
    }
  });

  test("wide two-pane (1280px default): the halved list column still clears the 30em full boundary", async ({
    page,
  }) => {
    await gotoNotes(page, { width: 1280, height: 800 });
    const card = page.locator(NOTE_CARD).first();

    await expect(card).toHaveAttribute("data-presentation", "full", { timeout: 5000 });
  });
});
