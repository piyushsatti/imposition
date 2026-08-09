// StatCard's presentation set (03-Shape.md "Presentation sets are content
// contracts"). Written in the declarative-DSL style explored at
// src/prototypes/shape2/arm-dsl/InboxCard.presentations.ts, applied here
// to a second component. SHAPE-2 (ladder representation: data DSL vs
// plain conditional) is decided: DSL, high confidence, decided
// 2026-08-09, see src/prototypes/shape2/DECISION.md. One typed const
// object mapping every ladder band to a complete, data-only presentation
// declaration; StatCard.tsx is the single small renderer that consumes
// it. No JSX lives here.

import type { Band } from "../../shape";
import type { StatCardPresentation, StatCardProps } from "./StatCard.contract";

/** Every field name a presentation may show, constrained to the contract's
 * own props so an unknown/misspelled field name is a compile error, never
 * a silent no-op at runtime. */
export type StatCardField = keyof StatCardProps;

/** Which visual treatment a presentation's fields render under. Declared
 * data, not derived from line count, same reasoning as InboxCard's
 * `layout`. */
export type StatCardLayout = "row" | "compact-row" | "stacked";

/** Gap/padding scale, a named token consumed by statCard.css. Never a raw
 * em value inline in the declaration. */
export type StatCardSpacing = "cozy" | "compact";

/** One visible field, and which line it renders on. `line` is 0-indexed. */
export interface StatCardFieldPlacement {
  readonly field: StatCardField;
  readonly line: number;
}

/** One band's complete presentation: everything StatCard.tsx's renderer
 * needs and nothing it has to guess or hand-branch on. Pure data. */
export interface StatCardPresentationDeclaration {
  readonly layout: StatCardLayout;
  readonly spacing: StatCardSpacing;
  readonly fields: readonly StatCardFieldPlacement[];
}

/** The presentation set: full (all fields), stacked (label+value+trend
 * glyph, delta dropped), minimal (value only), per the build task's band
 * definitions. Keying by `Record<StatCardPresentation, ...>` means
 * TypeScript, not a runtime check, refuses to compile if any of the three
 * ladder bands is left out. */
export const STAT_CARD_PRESENTATIONS: Record<StatCardPresentation, StatCardPresentationDeclaration> = {
  full: {
    layout: "row",
    spacing: "cozy",
    fields: [
      { field: "label", line: 0 },
      { field: "value", line: 0 },
      { field: "trend", line: 0 },
      { field: "delta", line: 0 },
    ],
  },
  stacked: {
    layout: "stacked",
    spacing: "compact",
    fields: [
      { field: "label", line: 0 },
      { field: "value", line: 0 },
      { field: "trend", line: 1 },
    ],
  },
  minimal: {
    layout: "compact-row",
    spacing: "compact",
    fields: [{ field: "value", line: 0 }],
  },
};

/** Band table for src/shape's `useContainerToken`: full >= 30em, stacked
 * 18em-30em, minimal < 18em, catch-all minEm 0, same thresholds as
 * InboxCard's ladder. Exported so a gallery/workbench mount can pass the
 * identical table StatCard.tsx measures against. */
export const STAT_CARD_BANDS = [
  { token: "full", minEm: 30 },
  { token: "stacked", minEm: 18 },
  { token: "minimal", minEm: 0 },
] as const satisfies readonly Band[];
