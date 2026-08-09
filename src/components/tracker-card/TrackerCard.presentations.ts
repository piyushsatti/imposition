// TrackerCard's presentation set (03-Shape.md "Presentation sets are
// content contracts"). Written in the declarative-DSL style SHAPE-2
// decided (src/prototypes/shape2/DECISION.md), same shape as
// InboxCard.presentations.ts and StatCard.presentations.ts. One typed
// const object mapping every ladder band to a complete, data-only
// presentation declaration; TrackerCard.tsx is the single small renderer
// that consumes it. No JSX lives here.

import type { Band } from "../../shape";
import type { TrackerCardPresentation, TrackerCardProps } from "./TrackerCard.contract";

/** Every field name a presentation may show, constrained to the contract's
 * own props so an unknown/misspelled field name is a compile error, never
 * a silent no-op at runtime. */
export type TrackerCardField = keyof TrackerCardProps;

/** Which visual treatment a presentation's fields render under. Declared
 * data, not derived from line count, same reasoning as InboxCard/StatCard's
 * `layout`. */
export type TrackerCardLayout = "row" | "compact-row" | "stacked";

/** Gap/padding scale, a named token consumed by trackerCard.css. Never a
 * raw em value inline in the declaration. */
export type TrackerCardSpacing = "cozy" | "compact";

/** One visible field, and which line it renders on. `line` is 0-indexed. */
export interface TrackerCardFieldPlacement {
  readonly field: TrackerCardField;
  readonly line: number;
}

/** One band's complete presentation: everything TrackerCard.tsx's renderer
 * needs and nothing it has to guess or hand-branch on. Pure data: no JSX,
 * no component reference, no function. */
export interface TrackerCardPresentationDeclaration {
  readonly layout: TrackerCardLayout;
  readonly spacing: TrackerCardSpacing;
  readonly fields: readonly TrackerCardFieldPlacement[];
}

/** The presentation set: full (all four fields, one row), stacked (title +
 * status on line 0, assignee on line 1, points dropped as the sole p3
 * field), minimal (title only, the p1 identifier). Keying by
 * `Record<TrackerCardPresentation, ...>` means TypeScript, not a runtime
 * check, refuses to compile if any of the three ladder bands is left out. */
export const TRACKER_CARD_PRESENTATIONS: Record<TrackerCardPresentation, TrackerCardPresentationDeclaration> = {
  full: {
    layout: "row",
    spacing: "cozy",
    fields: [
      { field: "title", line: 0 },
      { field: "status", line: 0 },
      { field: "assignee", line: 0 },
      { field: "points", line: 0 },
    ],
  },
  stacked: {
    layout: "stacked",
    spacing: "compact",
    fields: [
      { field: "title", line: 0 },
      { field: "status", line: 0 },
      { field: "assignee", line: 1 },
    ],
  },
  minimal: {
    layout: "compact-row",
    spacing: "compact",
    fields: [{ field: "title", line: 0 }],
  },
};

/** Band table for src/shape's `useContainerToken`: full >= 30em, stacked
 * 18em-30em, minimal < 18em, catch-all minEm 0, same thresholds as
 * InboxCard's and StatCard's ladders (the project's one shared band
 * vocabulary). Exported so a gallery/CT mount can pass the identical table
 * TrackerCard.tsx measures against. */
export const TRACKER_CARD_BANDS = [
  { token: "full", minEm: 30 },
  { token: "stacked", minEm: 18 },
  { token: "minimal", minEm: 0 },
] as const satisfies readonly Band[];
