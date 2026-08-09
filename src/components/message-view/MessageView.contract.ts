// MessageView content contract (03-Shape.md "Presentation sets are content
// contracts": Table contract, ordered fields, each with a role and a
// priority). New component for the mail reference app (APP-2 mail/inbox's
// reading pane, mail/message's standalone detail): a message header plus a
// body. Self-contained, same convention as InboxCard.contract.ts and
// StatCard.contract.ts: no shared base file, no import from either sibling
// component.

export type MessageViewFieldRole =
  | "identifier"
  | "sender"
  | "recipient"
  | "timestamp"
  | "body";

export type MessageViewPriority = "p1" | "p2" | "p3";

export interface MessageViewFieldSpec {
  role: MessageViewFieldRole;
  priority: MessageViewPriority;
}

// Field set + roles/priority, authored once (03-Shape.md "Degradation
// ladders": "~5 lines, per instance"). This states what the fields ARE;
// which fields survive at which ladder step is
// MessageView.presentations.ts's job, never duplicated here.
export const MESSAGE_VIEW_FIELDS: Record<keyof MessageViewProps, MessageViewFieldSpec> = {
  subject: { role: "identifier", priority: "p1" },
  sender: { role: "sender", priority: "p1" },
  recipient: { role: "recipient", priority: "p3" },
  timestamp: { role: "timestamp", priority: "p2" },
  body: { role: "body", priority: "p1" },
};

export interface MessageViewProps {
  subject: string;
  sender: string;
  recipient: string;
  timestamp: string;
  body: string;
}

// Ladder presentation names, the shared vocabulary
// MessageView.presentations.ts declares against. Bands: full >= 30em (all
// header fields plus the body), stacked 18em-30em (header collapses to
// sender+subject, body stays), minimal < 18em (subject plus a
// single-line-truncated body excerpt only), per the build task's own band
// definitions. Same thresholds as InboxCard/StatCard's ladder.
export type MessageViewPresentation = "full" | "stacked" | "minimal";

// One canonical sample record, reused by the gallery/CT mount and by unit
// tests, so every band is proven against identical content.
export const SAMPLE_MESSAGE_VIEW: MessageViewProps = {
  subject: "Q3 budget review needs your sign-off",
  sender: "Priya Natarajan",
  recipient: "You",
  timestamp: "2026-08-09T14:05:00Z",
  body:
    "Attached is the finalized Q3 budget. Please review the highlighted deltas before Friday's close. Let me know if the marketing allocation needs another pass before it goes to the board.",
};
