// MessageView's presentation set (03-Shape.md "Presentation sets are
// content contracts"). Written in the declarative-DSL style established by
// InboxCard.presentations.ts / StatCard.presentations.ts. SHAPE-2 (ladder
// representation: data DSL vs plain conditional) is decided: DSL, high
// confidence, 2026-08-09, see src/prototypes/shape2/DECISION.md. One typed
// const object mapping every ladder band to a complete, data-only
// presentation declaration; MessageView.tsx is the single small renderer
// that consumes it. No JSX lives here.

import type { Band } from "../../shape";
import type { MessageViewPresentation, MessageViewProps } from "./MessageView.contract";

/** Every field name a presentation may show, constrained to the contract's
 * own props so an unknown/misspelled field name is a compile error, never
 * a silent no-op at runtime. */
export type MessageViewField = keyof MessageViewProps;

/** Root-level arrangement: "block" stacks each declared line vertically (a
 * header block above a wrapping body paragraph, used by full and stacked);
 * "inline" renders the single declared line as one row with the body field
 * truncated to a one-line excerpt (minimal band only). Declared data, not
 * derived from line count, same reasoning as InboxCard's `layout`. */
export type MessageViewLayout = "block" | "inline";

/** Gap/padding scale, a named token consumed by messageView.css. Never a
 * raw em value inline in the declaration. */
export type MessageViewSpacing = "cozy" | "compact";

/** One visible field, and which line it renders on. `line` is 0-indexed;
 * how many distinct line values a presentation's field list uses is what
 * actually decides how many line rows render, not `layout` above. */
export interface MessageViewFieldPlacement {
  readonly field: MessageViewField;
  readonly line: number;
}

/** One band's complete presentation: everything MessageView.tsx's
 * renderer needs and nothing it has to guess or hand-branch on. Pure data:
 * no JSX, no component reference, no function. */
export interface MessageViewPresentationDeclaration {
  readonly layout: MessageViewLayout;
  readonly spacing: MessageViewSpacing;
  readonly fields: readonly MessageViewFieldPlacement[];
}

/** The presentation set: full shows every header field plus the body,
 * stacked collapses the header to sender+subject (body stays), minimal
 * keeps only subject plus the body rendered as a single-line excerpt (per
 * the build task's band definitions). Keying by
 * `Record<MessageViewPresentation, ...>` means TypeScript, not a runtime
 * check, refuses to compile if any of the three ladder bands is left
 * out. */
export const MESSAGE_VIEW_PRESENTATIONS: Record<MessageViewPresentation, MessageViewPresentationDeclaration> = {
  full: {
    layout: "block",
    spacing: "cozy",
    fields: [
      { field: "subject", line: 0 },
      { field: "sender", line: 1 },
      { field: "recipient", line: 1 },
      { field: "timestamp", line: 1 },
      { field: "body", line: 2 },
    ],
  },
  stacked: {
    layout: "block",
    spacing: "compact",
    fields: [
      { field: "subject", line: 0 },
      { field: "sender", line: 0 },
      { field: "body", line: 1 },
    ],
  },
  minimal: {
    layout: "inline",
    spacing: "compact",
    fields: [
      { field: "subject", line: 0 },
      { field: "body", line: 0 },
    ],
  },
};

/** Band table for src/shape's `useContainerToken`: full >= 30em, stacked
 * 18em-30em, minimal < 18em, catch-all minEm 0, same thresholds as
 * InboxCard/StatCard's ladder. Exported so a gallery/workbench mount can
 * pass the identical table MessageView.tsx measures against, rather than
 * re-declaring the thresholds a second place. */
export const MESSAGE_VIEW_BANDS = [
  { token: "full", minEm: 30 },
  { token: "stacked", minEm: 18 },
  { token: "minimal", minEm: 0 },
] as const satisfies readonly Band[];
