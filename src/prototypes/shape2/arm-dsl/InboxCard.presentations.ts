// SHAPE-2 arm dsl: declarative presentation set (03-Shape.md "Presentation
// sets are content contracts"). SHAPE-2 is decided: DSL, high confidence,
// decided 2026-08-09, see ../DECISION.md. This file is the DSL half of
// that fork (originally imposition.wiki/03-Shape.md "Still open at the
// requirement level": "Ladder representation: a data DSL or a plain
// conditional in component code"): one typed const object mapping every
// InboxCard ladder band to a complete, data-only presentation
// declaration. No JSX lives here;
// InboxCardDsl.tsx is the single small renderer that consumes it. Same field
// set/roles and same three band names as
// ../../shape1/shared/InboxCard.contract.ts and CRITERIA.md's ladder (full
// >= 30em, stacked 18em-30em, minimal < 18em); this file adds no new fields
// and no new bands of its own, only a declarative shape for choosing among
// the existing ones.

import type { Band } from "../../../shape";
import type { InboxCardPresentation, InboxCardProps } from "../../shape1/shared/InboxCard.contract";

/** Every field name a presentation may show, constrained to the shared
 * contract's own props so an unknown/misspelled field name is a compile
 * error (SHAPE-2 S4), never a silent no-op at runtime. */
export type InboxCardField = keyof InboxCardProps;

/** Which visual treatment a presentation's fields render under. Declared
 * data, not derived from how many lines a presentation happens to use: two
 * presentations with the same line count could still choose different
 * layouts on purpose, so `layout` stays an explicit, authored choice. */
export type InboxCardLayout = "row" | "compact-row" | "stacked";

/** Gap/padding scale, a named token consumed by arm-dsl.css. Never a raw em
 * value inline in the declaration: that would smuggle a styling decision
 * into the data layer instead of the stylesheet. */
export type InboxCardSpacing = "cozy" | "compact";

/** One visible field, and which line it renders on. `line` is 0-indexed; how
 * many distinct line values a presentation's field list uses is what
 * actually decides how many line rows render, not `layout` above. */
export interface InboxCardFieldPlacement {
  readonly field: InboxCardField;
  readonly line: number;
}

/** One band's complete presentation: everything InboxCardDsl.tsx's renderer
 * needs and nothing it has to guess or hand-branch on. Pure data: no JSX, no
 * component reference, no function. */
export interface InboxCardPresentationDeclaration {
  readonly layout: InboxCardLayout;
  readonly spacing: InboxCardSpacing;
  readonly fields: readonly InboxCardFieldPlacement[];
}

/** The presentation set. Keying by `Record<InboxCardPresentation, ...>`
 * (rather than a partial `Partial<Record<...>>` or a plain array) is what
 * gives SHAPE-2 S4's "missing band" failure its shape: TypeScript, not a
 * runtime check, refuses to compile if any of the three shared ladder bands
 * is left out. */
export const INBOX_CARD_PRESENTATIONS: Record<InboxCardPresentation, InboxCardPresentationDeclaration> = {
  full: {
    layout: "row",
    spacing: "cozy",
    fields: [
      { field: "subject", line: 0 },
      { field: "sender", line: 0 },
      { field: "preview", line: 0 },
      { field: "status", line: 0 },
      { field: "timestamp", line: 0 },
    ],
  },
  stacked: {
    layout: "stacked",
    spacing: "compact",
    fields: [
      { field: "subject", line: 0 },
      { field: "sender", line: 0 },
      { field: "preview", line: 1 },
      { field: "status", line: 1 },
    ],
  },
  minimal: {
    layout: "compact-row",
    spacing: "compact",
    fields: [{ field: "subject", line: 0 }],
  },
};

/** Band table for src/shape's `useContainerToken`: the same three em
 * thresholds CRITERIA.md's ladder and InboxCard.contract.ts's
 * InboxCardPresentation type both name (full >= 30em, stacked 18em-30em,
 * minimal < 18em, catch-all minEm 0). Sorted descending per bucketToken's
 * own contract. */
export const INBOX_CARD_DSL_BANDS = [
  { token: "full", minEm: 30 },
  { token: "stacked", minEm: 18 },
  { token: "minimal", minEm: 0 },
] as const satisfies readonly Band[];
