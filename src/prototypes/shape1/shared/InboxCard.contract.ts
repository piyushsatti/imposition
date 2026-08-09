// Shared content contract for the SHAPE-1 InboxCard demo component
// (CRITERIA.md "Shared demo component"). One declaration, originally two
// mechanism-specific implementations: arm A's InboxCardA.tsx (CSS
// container queries, removed after the SHAPE-1 decision, see
// ../DECISION.md and commit c5e3d8e) and arm-b/InboxCardB.tsx
// (ResizeObserver token injection, the surviving mechanism). Every
// SHAPE-1 exit criterion is measured against the identical field set
// below, per 03-Shape.md's "Presentation sets are content contracts"
// (Table contract: ordered fields, each with a role and a priority).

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
// which fields survive at which ladder step is each arm's own presentation
// logic (arm A used CSS `@container` rules in arm-a.css, before its
// removal after the SHAPE-1 decision, see ../DECISION.md and commit
// c5e3d8e; arm b uses a token switch), never duplicated here.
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

// Ladder presentation names, the shared vocabulary both arms select from.
// Bands (CRITERIA.md "Shared demo component"): full >= 30em, stacked
// 18em-30em, minimal < 18em. Prototype-local em bands, distinct from
// SHELL's px thresholds (02-Allocation.md).
export type InboxCardPresentation = "full" | "stacked" | "minimal";

// One canonical sample record, reused by both arms' galleries and by the
// CT/unit test fixtures, so every criterion is proven against identical
// content.
export const SAMPLE_INBOX_CARD: InboxCardProps = {
  subject: "Q3 budget review needs your sign-off",
  sender: "Priya Natarajan",
  timestamp: "2026-08-09T14:05:00Z",
  status: "unread",
  preview:
    "Attached is the finalized Q3 budget. Please review the highlighted deltas before Friday's close.",
};
