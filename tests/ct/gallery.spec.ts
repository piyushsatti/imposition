import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { contactSheetFileName, GALLERY_ENTRIES, representativeWidthEm } from "../../src/gallery/registry";

// VERIFY-1 contact sheet: iterates src/gallery/registry.ts (the same
// registry src/gallery/gallery.tsx renders and scripts/gates/check-gallery.sh
// checks for completeness), screenshots every component x band cell into
// ../artifacts/contact-sheet/ (relative to this repo, the Studio-layout
// artifacts dir sibling to it), and writes that directory's index.html.
//
// Screenshots are evidence output, not assertions (05-Verification.md: "no
// standing pixel-diff pipeline exists"); the real assertion per cell is
// structural, that the registry's declared band actually rendered
// (data-rendered="true" on the labeled [data-gallery-item] wrapper), same
// "structure not pixels" rule tests/ct/components.spec.ts and
// tests/ct/shell.spec.ts already follow.

const __dirname = dirname(fileURLToPath(import.meta.url));
// tests/ct/gallery.spec.ts -> __dirname is <repo>/tests/ct, two levels
// below the repo root; three ".." reaches this repo's parent directory,
// where the Studio-layout artifacts/ dir lives as a sibling of the repo
// (see CLAUDE.md "Artifacts are reached by relative path").
const CONTACT_SHEET_DIR = resolve(__dirname, "../../../artifacts/contact-sheet");

mkdirSync(CONTACT_SHEET_DIR, { recursive: true });

async function gotoGallery(page: Page): Promise<void> {
  await page.goto("/src/gallery/gallery.html");
  await page.locator("[data-gallery-ready]").waitFor({ state: "attached" });
}

test.describe("VERIFY-1 gallery contact sheet: every registry entry renders every declared band", () => {
  for (const entry of GALLERY_ENTRIES) {
    entry.bands.forEach((band, index) => {
      const widthEm = representativeWidthEm(entry.bands, index);
      const label = `${entry.name}/${band.token}`;

      test(`${label} (${widthEm}em): renders and is captured`, async ({ page }) => {
        await gotoGallery(page);

        const item = page.locator(
          `[data-gallery-item][data-component="${entry.name}"][data-band="${band.token}"]`,
        );

        // Structural assertions: the declared cell exists, is visible, is
        // labeled as rendered, is framed at the width the registry itself
        // computed, and actually mounted content (not an empty shell).
        await expect(item).toBeVisible();
        await expect(item).toHaveAttribute("data-rendered", "true");
        await expect(item).toHaveAttribute("data-width-em", String(widthEm));
        await expect(item.locator("*").first()).toBeVisible();

        // Evidence output: one screenshot per cell, never asserted against.
        const fileName = contactSheetFileName(entry.name, band.token);
        await item.screenshot({ path: resolve(CONTACT_SHEET_DIR, fileName) });
      });
    });
  }

  test("writes the contact sheet index.html", () => {
    const figures = GALLERY_ENTRIES.flatMap((entry) =>
      entry.bands.map((band, index) => {
        const widthEm = representativeWidthEm(entry.bands, index);
        const fileName = contactSheetFileName(entry.name, band.token);
        const label = `${entry.name} / ${band.token} / ${widthEm}em`;
        return `    <figure>
      <img src="./${fileName}" alt="${label}" />
      <figcaption>${label}</figcaption>
    </figure>`;
      }),
    ).join("\n");

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Imposition contact sheet (VERIFY-1)</title>
<style>
  body { background: #f7f7f5; color: #1a1a18; font-family: system-ui, sans-serif; margin: 2rem; }
  .grid { display: grid; gap: 1.5rem; grid-template-columns: repeat(auto-fill, minmax(20rem, 1fr)); }
  figure { background: #fff; border: 1px solid #ddd; margin: 0; padding: 1rem; }
  figure img { border: 1px solid #eee; display: block; max-width: 100%; }
  figcaption { color: #444; font-size: 0.875rem; margin-top: 0.5rem; }
</style>
</head>
<body>
  <h1>Imposition contact sheet</h1>
  <p>Every registered component x band (src/gallery/registry.ts), captured by tests/ct/gallery.spec.ts.</p>
  <div class="grid">
${figures}
  </div>
</body>
</html>
`;

    writeFileSync(resolve(CONTACT_SHEET_DIR, "index.html"), html, "utf-8");
    expect(existsSync(resolve(CONTACT_SHEET_DIR, "index.html"))).toBe(true);
  });
});
