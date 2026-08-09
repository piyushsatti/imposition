// NoteCard's presentation set (03-Shape.md "Presentation sets are content
// contracts"). Written in the declarative-DSL style decided by SHAPE-2
// (arm-dsl, high confidence, 2026-08-09, src/prototypes/shape2/DECISION.md).
// One typed const object mapping every ladder band to a complete, data-only
// presentation declaration; NoteCard.tsx is the single small renderer that
// consumes it. No JSX lives here.

import type { Band } from "../../shape";
import type { NoteCardPresentation, NoteCardProps } from "./NoteCard.contract";

/** Every field name a presentation may show, constrained to the contract's
 * own props so an unknown/misspelled field name is a compile error, never
 * a silent no-op at runtime. */
export type NoteCardField = keyof NoteCardProps;

/** Which visual treatment a presentation's fields render under. Declared
 * data, not derived from line count, same reasoning as InboxCard's and
 * StatCard's `layout`. */
export type NoteCardLayout = "row" | "compact-row" | "stacked";

/** Gap/padding scale, a named token consumed by noteCard.css. Never a raw
 * em value inline in the declaration. */
export type NoteCardSpacing = "cozy" | "compact";

/** One visible field, and which line it renders on. `line` is 0-indexed. */
export interface NoteCardFieldPlacement {
  readonly field: NoteCardField;
  readonly line: number;
}

/** One band's complete presentation: everything NoteCard.tsx's renderer
 * needs and nothing it has to guess or hand-branch on. Pure data: no JSX,
 * no component reference, no function. */
export interface NoteCardPresentationDeclaration {
  readonly layout: NoteCardLayout;
  readonly spacing: NoteCardSpacing;
  readonly fields: readonly NoteCardFieldPlacement[];
}

/** The presentation set: full (title, snippet, date), stacked (title on
 * its own line, snippet on a second line, date dropped: p3 yields first),
 * minimal (title only: p2 yields next). Keying by
 * `Record<NoteCardPresentation, ...>` means TypeScript, not a runtime
 * check, refuses to compile if any of the three ladder bands is left out. */
export const NOTE_CARD_PRESENTATIONS: Record<NoteCardPresentation, NoteCardPresentationDeclaration> = {
  full: {
    layout: "row",
    spacing: "cozy",
    fields: [
      { field: "title", line: 0 },
      { field: "snippet", line: 0 },
      { field: "date", line: 0 },
    ],
  },
  stacked: {
    layout: "stacked",
    spacing: "compact",
    fields: [
      { field: "title", line: 0 },
      { field: "snippet", line: 1 },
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
 * InboxCard's and StatCard's ladders. Exported so a gallery/workbench mount
 * can pass the identical table NoteCard.tsx measures against. */
export const NOTE_CARD_BANDS = [
  { token: "full", minEm: 30 },
  { token: "stacked", minEm: 18 },
  { token: "minimal", minEm: 0 },
] as const satisfies readonly Band[];
