// mail/inbox page (APP-2 page list). Master-detail: an InboxCard list in
// the "list" region; when the shell says twoPaneCapable, the resolver's
// own twoPaneIntent keeps a "detail" region visible beside it (a reading
// pane showing the selected message); otherwise the resolver drops
// "detail" entirely and selecting a row navigates to the standalone
// mail/message page instead (MailMessagePage.tsx).
//
// Declared regions and twoPaneIntent match
// tests/unit/resolver/test_resolvePage.test.ts's own MAIL_INBOX fixture
// verbatim (role names "list"/"detail"), so the resolver's first real
// fixture and this page's real declaration can never drift (PAGE-1: build
// the resolver early, against the reference app's first 1-2 pages).
//
// Zero layout logic here: which region is visible, and in what order,
// comes entirely from resolvePage's plan (PageHost.tsx); this file only
// supplies content per region and the navigate-vs-select behavior the
// mail/inbox spec itself calls for. twoPaneCapable is read once via the
// same useSizeClasses hook AppShell already reads directly
// (02-Allocation.md R5: the classifier, not window, is the only allowed
// size input), used only to choose which of the two declared behaviors
// applies, never to compute an arrangement of its own.

import { useState, type ReactElement } from "react";
import { PageHost, type PageRegionRenderers } from "../../shell/PageHost";
import { useSizeClasses } from "../../shell/useSizeClasses";
import type { PageDeclaration } from "../../resolver";
import { InboxCard } from "../../components/inbox-card";
import { MessageView } from "../../components/message-view";
import {
  DEFAULT_MAIL_MESSAGE_ID,
  MAIL_MESSAGES,
  findMailMessage,
  inboxCardPropsFor,
  messageViewPropsFor,
} from "./data";
import "./mail.css";

export const MAIL_INBOX_DECLARATION: PageDeclaration = {
  page: "mail/inbox",
  regions: [
    { role: "list", priority: 1 },
    { role: "detail", priority: 2 },
  ],
  twoPaneIntent: { primary: "list", secondary: "detail" },
};

export function MailInboxPage(): ReactElement {
  const { twoPaneCapable } = useSizeClasses();
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_MAIL_MESSAGE_ID);

  function handleSelect(id: string): void {
    if (twoPaneCapable) {
      // Two-pane: the "detail" region is already visible beside "list"
      // (resolvePage's own twoPaneIntent gating), so selecting just swaps
      // which message the reading pane shows.
      setSelectedId(id);
      return;
    }
    // Not two-pane: PageHost never renders the "detail" region at all
    // (resolvePage drops it), so there is nowhere local to show a
    // selection. Navigate to the standalone mail/message page instead.
    window.location.hash = `#/mail/message/${id}`;
  }

  const regions: PageRegionRenderers = {
    list: () => (
      <ul data-mail-inbox-list>
        {MAIL_MESSAGES.map((message) => (
          <li key={message.id}>
            <button
              type="button"
              data-mail-inbox-item
              data-message-id={message.id}
              data-selected={message.id === selectedId ? "true" : "false"}
              onClick={() => handleSelect(message.id)}
            >
              <InboxCard {...inboxCardPropsFor(message)} />
            </button>
          </li>
        ))}
      </ul>
    ),
    detail: () => <MessageView {...messageViewPropsFor(findMailMessage(selectedId))} />,
  };

  return <PageHost declaration={MAIL_INBOX_DECLARATION} regions={regions} />;
}

export default MailInboxPage;
