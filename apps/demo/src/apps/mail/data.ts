// Static demo data for the mail reference app (APP-2: mail/inbox,
// mail/message). No backend, no fetch: one record per message is the
// source for both mail/inbox's InboxCard list and mail/message's
// MessageView detail, so the two pages render the exact same records
// rather than each inventing its own fixture.

import type { InboxCardProps } from "../../components/inbox-card";
import type { MessageViewProps } from "../../components/message-view";

export interface MailMessage {
  readonly id: string;
  readonly subject: string;
  readonly sender: string;
  readonly recipient: string;
  readonly timestamp: string;
  readonly status: InboxCardProps["status"];
  readonly preview: string;
  readonly body: string;
}

export const MAIL_MESSAGES: readonly MailMessage[] = [
  {
    id: "m1",
    subject: "Q3 budget review needs your sign-off",
    sender: "Priya Natarajan",
    recipient: "You",
    timestamp: "2026-08-09T14:05:00Z",
    status: "unread",
    preview:
      "Attached is the finalized Q3 budget. Please review the highlighted deltas before Friday's close.",
    body:
      "Attached is the finalized Q3 budget. Please review the highlighted deltas before Friday's close. Let me know if the marketing allocation needs another pass before it goes to the board.",
  },
  {
    id: "m2",
    subject: "Re: Deploy window for Saturday",
    sender: "Owen Baxter",
    recipient: "You",
    timestamp: "2026-08-08T09:12:00Z",
    status: "read",
    preview: "Confirmed the 6am-8am window works on our end.",
    body:
      "Confirmed the 6am-8am window works on our end. Ops will have someone on call in case the migration needs a rollback; ping the incident channel if anything looks off.",
  },
  {
    id: "m3",
    subject: "Contract renewal, action needed by Friday",
    sender: "Legal (Dana Whitfield)",
    recipient: "You",
    timestamp: "2026-08-07T16:40:00Z",
    status: "flagged",
    preview: "The vendor contract auto-renews unless we respond by end of week.",
    body:
      "The vendor contract auto-renews unless we respond by end of week. I've flagged the clauses that changed since last year; the pricing tier moved but the termination notice period did not.",
  },
  {
    id: "m4",
    subject: "Design review notes from yesterday",
    sender: "Marcus Lee",
    recipient: "You",
    timestamp: "2026-08-06T11:20:00Z",
    status: "read",
    preview: "Notes and a couple of open questions from the walkthrough.",
    body:
      "Notes and a couple of open questions from the walkthrough: the empty state still needs a treatment, and we never settled whether the compact card should show the status dot at all.",
  },
  {
    id: "m5",
    subject: "Welcome to the team",
    sender: "People Ops",
    recipient: "You",
    timestamp: "2026-08-05T08:00:00Z",
    status: "unread",
    preview: "A few things to get set up in your first week.",
    body:
      "A few things to get set up in your first week: badge access, laptop provisioning, and a short intro call with your onboarding buddy. Reach out any time if something is unclear.",
  },
];

// noUncheckedIndexedAccess (tsconfig.json) types every indexed access as
// possibly undefined, including this literal, non-empty array; guard once
// here, via a return-type-annotated function rather than a bare if-check,
// so every other read of "the default message" (including from inside
// findMailMessage's closure below) sees a real MailMessage, never a
// MailMessage | undefined a caller has to re-narrow itself (same
// convention as registry.ts's representativeWidthEm band guard).
function firstMailMessageOrThrow(): MailMessage {
  const first = MAIL_MESSAGES[0];
  if (!first) {
    throw new Error("MAIL_MESSAGES must be non-empty");
  }
  return first;
}

const FIRST_MESSAGE = firstMailMessageOrThrow();

export const DEFAULT_MAIL_MESSAGE_ID = FIRST_MESSAGE.id;

export function inboxCardPropsFor(message: MailMessage): InboxCardProps {
  return {
    subject: message.subject,
    sender: message.sender,
    timestamp: message.timestamp,
    status: message.status,
    preview: message.preview,
  };
}

export function messageViewPropsFor(message: MailMessage): MessageViewProps {
  return {
    subject: message.subject,
    sender: message.sender,
    recipient: message.recipient,
    timestamp: message.timestamp,
    body: message.body,
  };
}

/** Total, never throws (same convention as resolvePage): an id that does
 * not match any message falls back to the first message rather than
 * rendering nothing. A mismatched id (a stale link, a typo'd hash route)
 * is a well-typed but wrong navigation, the same class of error
 * 04-Pages-and-Resolver.md's AGENT-2 already names as out of scope for a
 * mechanism to catch; this function's job is only to stay total. */
export function findMailMessage(id: string): MailMessage {
  return MAIL_MESSAGES.find((message) => message.id === id) ?? FIRST_MESSAGE;
}
