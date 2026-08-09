// ChartPanel's presentation set (03-Shape.md "Presentation sets are content
// contracts"). Written in the declarative-DSL style explored at
// src/prototypes/shape2/arm-dsl/InboxCard.presentations.ts, applied here
// to a third real component (SHAPE-2 decided: DSL, high confidence,
// decided 2026-08-09, see src/prototypes/shape2/DECISION.md). One typed
// const object mapping every ladder band to a complete, data-only
// presentation declaration; ChartPanel.tsx is the single small renderer
// that consumes it. No JSX lives here.
//
// A chart panel's fields do not each drop independently the way StatCard's
// do (there is no case where the series survives but the title does not):
// the title always renders, and the ladder instead swaps how the series is
// rendered, bars-with-legend, bars-without-legend, or collapsed into one
// total. `layout` names that swap as declared data, never a band name
// branch in ChartPanel.tsx.

import { STANDARD_BANDS } from "../../shape";
import type { ChartPanelPresentation } from "./ChartPanel.contract";

/** How the series renders. "chart" and "chart-compact" both draw bars,
 * differing only in whether a legend row follows; "summary" collapses the
 * whole series into a single total. Declared data, never derived from
 * counting series entries. */
export type ChartPanelLayout = "chart" | "chart-compact" | "summary";

/** One band's complete presentation: everything ChartPanel.tsx's renderer
 * needs and nothing it has to guess or hand-branch on. Pure data. */
export interface ChartPanelPresentationDeclaration {
  readonly layout: ChartPanelLayout;
  readonly showLegend: boolean;
  readonly showTotal: boolean;
}

// The presentation set: full (bars + legend), stacked (bars only, no
// legend), minimal (title + total + unit, no bars), per the build task's
// band definitions. Keying by `Record<ChartPanelPresentation, ...>` means
// TypeScript, not a runtime check, refuses to compile if any of the three
// ladder bands is left out.
export const CHART_PANEL_PRESENTATIONS: Record<ChartPanelPresentation, ChartPanelPresentationDeclaration> = {
  full: {
    layout: "chart",
    showLegend: true,
    showTotal: false,
  },
  stacked: {
    layout: "chart-compact",
    showLegend: false,
    showTotal: false,
  },
  minimal: {
    layout: "summary",
    showLegend: false,
    showTotal: true,
  },
};

/** Band table for src/shape's `useContainerToken`: full >= 30em, stacked
 * 18em-30em, minimal < 18em, catch-all minEm 0. The single shared table
 * (src/shape/standardBands.ts), re-exported under this component's own
 * name so a gallery/workbench mount can pass the identical table
 * ChartPanel.tsx measures against. */
export const CHART_PANEL_BANDS = STANDARD_BANDS;
