// SHAPE-2 arm-cond: presentation declarations for InboxCardCond's ladder
// (imposition.wiki/03-Shape.md "Still open at the requirement level":
// SHAPE-2 asks whether a ladder is a data DSL or a plain conditional in
// component code; this arm answers with a plain conditional, see
// InboxCardCond.tsx's header comment). Same three em bands the shared
// content contract fixes (../../shape1/CRITERIA.md "Shared demo
// component", 03-Shape.md "Size token vocabulary"): full >= 30em, stacked
// 18em-30em, minimal < 18em.
//
// This is the one data structure the arm declares: a band table, the
// shape mechanism's own required input (../../../shape/bucketToken.ts's
// caller-supplied `bands` parameter), not an intermediate per-band
// JSX/field declaration object. The conditional arm's per-band rendering
// choice lives entirely in InboxCardCond.tsx's switch statement, never
// here.

import type { Band } from "../../../shape";
import type { InboxCardPresentation } from "../../shape1/shared/InboxCard.contract";

export const INBOX_CARD_COND_BANDS = [
  { token: "full", minEm: 30 },
  { token: "stacked", minEm: 18 },
  { token: "minimal", minEm: 0 },
] as const satisfies readonly Band<InboxCardPresentation>[];
