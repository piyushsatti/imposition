// Shared band table (03-Shape.md "Presentation sets are content
// contracts"). Every ladder-shaped component in src/components (InboxCard,
// MessageView, NoteCard, StatCard, TrackerCard) declares the identical
// three-band table: full >= 30em, stacked 18em-30em, minimal < 18em,
// catch-all minEm 0. Single-sourced here instead of five duplicated literal
// copies, one per *.presentations.ts (memory/workflow_pending_cleanup.md,
// 2026-08-09 entry). Zero behavior change: every consumer's band values are
// unchanged, this only removes the duplication.
//
// Not a forced default: `Band`'s own `Token` type parameter means any
// component that needs a different ladder still declares its own
// `Band[]`-typed table locally, exactly as before. This is a convenience
// export for the common case, not a constraint bucketToken or
// useContainerToken enforce.

import type { Band } from "./bucketToken";

export const STANDARD_BANDS = [
  { token: "full", minEm: 30 },
  { token: "stacked", minEm: 18 },
  { token: "minimal", minEm: 0 },
] as const satisfies readonly Band[];
