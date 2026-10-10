import { test, expect, type Page } from "@playwright/test";
import { VIEWPORTS } from "../support/viewports";

// mail app (APP-2): mail/inbox (master-detail) + mail/message (standalone
// detail). Boundary-anchored viewports, same single source as
// tests/ct/shell.spec.ts / tests/ct/pagehost.spec.ts
// (tests/ct/support/viewports.ts): the claim under test is that
// arrangement comes entirely from resolvePage's plan (PageHost.tsx), never
// a page-local breakpoint (check:responsive gate), that mail/inbox's
// select-vs-navigate behavior follows the shell's twoPaneCapable veto
// exactly as 02-Allocation.md defines it, and that InboxCard/MessageView
// each degrade to a real declared band (never "unmeasured") once mounted
// inside the app's real regions.

const PAGE_HOST = "[data-page-host]";
const LIST_REGION = '[data-page-region="list"]';
const DETAIL_REGION = '[data-page-region="detail"]';
const INBOX_ITEM = "[data-mail-inbox-item]";
const MESSAGE_VIEW = "[data-message-view]";

async function gotoInbox(page: Page, viewport: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(viewport);
  await page.goto("/#/mail/inbox");
  await expect(page.locator(PAGE_HOST)).toHaveAttribute("data-page", "mail/inbox");
}

test.describe("mail/inbox: two-pane appears only at the expanded/regular boundary (w840)", () => {
  test("w599: single-pane, no reading pane, selecting a message navigates to mail/message", async ({
    page,
  }) => {
    await gotoInbox(page, VIEWPORTS.w599);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(page.locator(LIST_REGION)).toHaveCount(1);
    // Structural, not CSS-hidden: a dropped region is absent from the DOM
    // entirely, matching resolvePage's own contract (same assertion style
    // as tests/ct/pagehost.spec.ts).
    await expect(page.locator(DETAIL_REGION)).toHaveCount(0);

    await page.locator(INBOX_ITEM).first().click();

    await expect(page).toHaveURL(/#\/mail\/message\//);
    await expect(page.locator(PAGE_HOST)).toHaveAttribute("data-page", "mail/message");
    await expect(page.locator(MESSAGE_VIEW)).toHaveCount(1);
  });

  test("w839: single-pane, one em below the expanded boundary", async ({ page }) => {
    await gotoInbox(page, VIEWPORTS.w839);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(page.locator(DETAIL_REGION)).toHaveCount(0);
  });

  test("w840: two-pane, list and reading pane both present, selecting swaps the pane without navigating", async ({
    page,
  }) => {
    await gotoInbox(page, VIEWPORTS.w840);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "two-pane");
    await expect(page.locator(LIST_REGION)).toHaveCount(1);
    await expect(page.locator(DETAIL_REGION)).toHaveCount(1);
    await expect(page.locator(MESSAGE_VIEW)).toHaveCount(1);

    const items = page.locator(INBOX_ITEM);
    const secondSubject = await items
      .nth(1)
      .locator('[data-inbox-field="subject"]')
      .textContent();
    await items.nth(1).click();

    // Selecting in two-pane never navigates: same page, same URL.
    await expect(page).toHaveURL(/#\/mail\/inbox$/);
    await expect(
      page.locator(`${MESSAGE_VIEW} [data-message-field="subject"]`).first(),
    ).toHaveText(secondSubject ?? "");
  });

  test("landscapePhone: expanded width vetoed by compact height, single-pane", async ({ page }) => {
    await gotoInbox(page, VIEWPORTS.landscapePhone);
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(page.locator(DETAIL_REGION)).toHaveCount(0);
  });
});

test.describe("mail/message: standalone detail, always single-pane regardless of size", () => {
  test("w599: renders the requested message via the hash route", async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.w599);
    await page.goto("/#/mail/message/m2");
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page", "mail/message");
    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(page.locator(MESSAGE_VIEW)).toHaveCount(1);
  });

  test("w840: still single-pane, this page declares no twoPaneIntent", async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.w840);
    await page.goto("/#/mail/message/m2");
    const host = page.locator(PAGE_HOST);

    await expect(host).toHaveAttribute("data-page-arrangement", "single-pane");
    await expect(page.locator(MESSAGE_VIEW)).toHaveCount(1);
  });

  test("back link returns to mail/inbox", async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.w599);
    await page.goto("/#/mail/message/m2");

    await page.locator("[data-mail-back-link]").click();

    await expect(page).toHaveURL(/#\/mail\/inbox$/);
    await expect(page.locator(PAGE_HOST)).toHaveAttribute("data-page", "mail/inbox");
  });
});

test.describe("InboxCard and MessageView degrade to a real band inside the mail app, never the unmeasured placeholder", () => {
  test("w599: single-pane list items are measured", async ({ page }) => {
    await gotoInbox(page, VIEWPORTS.w599);

    await expect(page.locator("[data-inbox-card]").first()).not.toHaveAttribute(
      "data-presentation",
      "unmeasured",
    );
  });

  test("w840: both the narrower list items and the reading pane are measured", async ({ page }) => {
    await gotoInbox(page, VIEWPORTS.w840);

    await expect(page.locator("[data-inbox-card]").first()).not.toHaveAttribute(
      "data-presentation",
      "unmeasured",
    );
    await expect(page.locator(MESSAGE_VIEW)).not.toHaveAttribute("data-presentation", "unmeasured");
  });
});
