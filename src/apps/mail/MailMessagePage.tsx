// mail/message page (APP-2 page list): the standalone detail page a
// non-two-pane shell navigates to from mail/inbox
// (MailInboxPage.tsx's handleSelect). Single "detail" region, no
// twoPaneIntent declared, so resolvePage always marks it visible
// regardless of size class (04-Pages-and-Resolver.md "Region
// declaration": a page outside any twoPaneIntent is always visible; this
// page is always single-pane, at every viewport, by construction).

import type { ReactElement } from "react";
import { PageHost, type PageRegionRenderers } from "../../shell/PageHost";
import { MessageView } from "../../components/message-view";
import { findMailMessage, messageViewPropsFor } from "./data";
import "./mail.css";

// Declaration data lives in ./declarations.ts (CSS-free), re-exported here
// so runtime imports of this module keep working unchanged.
export { MAIL_MESSAGE_DECLARATION } from "./declarations";
import { MAIL_MESSAGE_DECLARATION } from "./declarations";

export interface MailMessagePageProps {
  readonly messageId: string;
}

export function MailMessagePage({ messageId }: MailMessagePageProps): ReactElement {
  const message = findMailMessage(messageId);

  const regions: PageRegionRenderers = {
    detail: () => (
      <div data-mail-message-detail>
        <a data-mail-back-link href="#/mail/inbox">
          Back to inbox
        </a>
        <MessageView {...messageViewPropsFor(message)} />
      </div>
    ),
  };

  return <PageHost declaration={MAIL_MESSAGE_DECLARATION} regions={regions} />;
}

export default MailMessagePage;
