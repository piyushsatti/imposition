// VERIFY-1 (bespoke gallery, gated entry: 05-Verification.md "Gallery
// completeness" gate table, notes/TODO.md VERIFY-1). The one typed list of
// every component's name and band table; scripts/gates/check-gallery.sh
// greps this file's `name:` field against every directory under
// src/components/, so a component without an entry here fails the gate
// with a loud message.
//
// Pure data on purpose, zero component imports: InboxCard.tsx/StatCard.tsx
// and their public index.ts both carry a `import "./*.css"` side-effect
// that only Vite's browser pipeline can resolve, and this module is
// imported directly by tests/ct/gallery.spec.ts under plain Node
// (Playwright's Node-side test loader has no CSS transform, so that import
// chain fails collection outright if reached from here). This file reaches
// only each component's own *.presentations.ts, the pure, type-only-import
// leaf every component already exports its band table from, never that
// component's index.ts. src/gallery/mount.tsx pairs this data with the
// browser-only render functions gallery.tsx needs; the split mirrors this
// codebase's own contract/presentations-vs-component separation, one level
// up (data module vs. render module), not a departure from it.

import { CHART_PANEL_BANDS } from "../components/chart-panel/ChartPanel.presentations";
import { INBOX_CARD_BANDS } from "../components/inbox-card/InboxCard.presentations";
import { MESSAGE_VIEW_BANDS } from "../components/message-view/MessageView.presentations";
import { NOTE_CARD_BANDS } from "../components/note-card/NoteCard.presentations";
import { PRODUCT_CARD_BANDS } from "../components/product-card/ProductCard.presentations";
import { STAT_CARD_BANDS } from "../components/stat-card/StatCard.presentations";
import { TRACKER_CARD_BANDS } from "../components/tracker-card/TrackerCard.presentations";
import type { Band } from "imposition";

/** The literal band-token vocabulary every component's own Presentation
 * alias (e.g. InboxCard.contract.ts's InboxCardPresentation) already
 * resolves to, structurally: `"full" | "stacked" | "minimal"`, character
 * for character, in all five contracts. Named here once so GalleryEntry's
 * `bands` and mount.tsx's GalleryMount both key off the same concrete
 * Token type end to end, instead of either falling back to Band's generic
 * `string` default (the fallback that forced mount.tsx's former
 * `token as XxxPresentation` casts). Not a re-declaration of the band
 * *table* (thresholds still live per component, one entry each below);
 * only the token union is shared. */
export type GalleryPresentationToken = "full" | "stacked" | "minimal";

/** One component's gallery entry. `name` matches its directory under
 * src/components/ exactly, character for character: that identity is the
 * gate's own matching key (scripts/gates/check-gallery.sh). `bands` is the
 * component's own band table, sorted descending by `minEm` (bucketToken's
 * contract, unchanged here). */
export interface GalleryEntry {
  readonly name: string;
  readonly bands: readonly Band<GalleryPresentationToken>[];
}

export const GALLERY_ENTRIES: readonly GalleryEntry[] = [
  { name: "inbox-card", bands: INBOX_CARD_BANDS },
  { name: "stat-card", bands: STAT_CARD_BANDS },
  { name: "note-card", bands: NOTE_CARD_BANDS },
  { name: "tracker-card", bands: TRACKER_CARD_BANDS },
  { name: "message-view", bands: MESSAGE_VIEW_BANDS },
  { name: "chart-panel", bands: CHART_PANEL_BANDS },
  { name: "product-card", bands: PRODUCT_CARD_BANDS },
];

/**
 * A representative inline width, in em, for the band at `bands[index]`
 * (`bands` sorted descending by `minEm`, bucketToken's own contract): the
 * gallery frames each cell at this width purely as a visual label, since
 * every cell mounts controlled (mount.tsx's `token` prop bypasses
 * measurement entirely, so this number never drives which presentation
 * actually renders).
 *
 * Widest band (`index === 0`): its own `minEm` plus headroom, so the frame
 * reads clearly wider than the threshold it sits above. Any narrower band:
 * the midpoint between its own `minEm` and the next-wider band's `minEm`,
 * landing inside the exact range that band owns (same arithmetic
 * tests/ct/components.spec.ts's WIDTH_EM.midStacked, 24em for the
 * 18-30em stacked band, already exercises at the boundary level).
 */
export function representativeWidthEm(bands: readonly Band[], index: number): number {
  const band = bands[index];
  if (!band) {
    throw new Error(`representativeWidthEm: index ${index} out of range for a ${bands.length}-band table`);
  }
  const nextWider = bands[index - 1];
  if (!nextWider) {
    return band.minEm + 5;
  }
  return (band.minEm + nextWider.minEm) / 2;
}

/** Contact-sheet screenshot filename for one component/band cell: the one
 * naming rule both tests/ct/gallery.spec.ts's capture step and its
 * index.html writer call, so the two can never drift apart. */
export function contactSheetFileName(component: string, band: string): string {
  return `${component}--${band}.png`;
}
