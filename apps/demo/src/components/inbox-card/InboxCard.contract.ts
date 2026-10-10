// InboxCard content contract (03-Shape.md "Presentation sets are content
// contracts": Table contract, ordered fields, each with a role and a
// priority). Field set, roles, priority, and ladder bands intentionally
// match src/prototypes/shape1/shared/InboxCard.contract.ts's semantics
// (same five fields, same full >= 30em / stacked 18em-30em / minimal <
// 18em bands), but this file is its own copy, not an import: src/
// components must never depend on src/prototypes (prototype code is
// removed once its fork is decided, the way arm A's was after SHAPE-1,
// see src/prototypes/shape1/DECISION.md), and the arm-b/probe/
// StatCard.contract.ts precedent already established staying
// self-contained rather than reusing another contract file's shape.

export type InboxCardFieldRole =
  | "identifier"
  | "sender"
  | "timestamp"
  | "status"
  | "preview";

export type InboxCardPriority = "p1" | "p2" | "p3";

export interface InboxCardFieldSpec {
  role: InboxCardFieldRole;
  priority: InboxCardPriority;
}

// Field set + roles/priority, authored once (03-Shape.md "Degradation
// ladders": "~5 lines, per instance"). This states what the fields ARE;
// which fields survive at which ladder step is InboxCard.presentations.ts's
// job, never duplicated here.
export const INBOX_CARD_FIELDS: Record<keyof InboxCardProps, InboxCardFieldSpec> = {
  subject: { role: "identifier", priority: "p1" },
  sender: { role: "sender", priority: "p1" },
  preview: { role: "preview", priority: "p2" },
  status: { role: "status", priority: "p2" },
  timestamp: { role: "timestamp", priority: "p3" },
};

export type InboxCardStatus = "unread" | "read" | "flagged";

export interface InboxCardProps {
  subject: string;
  sender: string;
  timestamp: string;
  status: InboxCardStatus;
  preview: string;
}

// Ladder presentation names, the shared vocabulary InboxCard.presentations.ts
// declares against. Bands: full >= 30em, stacked 18em-30em, minimal < 18em,
// same thresholds as the SHAPE-1 prototype's shared InboxCard ladder.
export type InboxCardPresentation = "full" | "stacked" | "minimal";

// One canonical sample record, reused by the gallery/CT mount and by unit
// tests, so every band is proven against identical content.
export const SAMPLE_INBOX_CARD: InboxCardProps = {
  subject: "Q3 budget review needs your sign-off",
  sender: "Priya Natarajan",
  timestamp: "2026-08-09T14:05:00Z",
  status: "unread",
  preview:
    "Attached is the finalized Q3 budget. Please review the highlighted deltas before Friday's close.",
};
