// SHAPE-1 arm A: CSS container queries (CRITERIA.md, 03-Shape.md).
//
// Presentation is selected entirely by CSS (`@container` rules in
// arm-a.css): this component renders one DOM shape, always, and lets the
// container query pick what's visible and how it's arranged. That is the
// C2 "no" case by construction: nothing in the returned React element tree
// names which presentation is active
// (tests/unit/prototypes/arm-a-reachability.test.ts demonstrates this
// directly by walking the tree and finding no such prop).
//
// The wrapper carries `container-type: inline-size`; the card is a child
// of the wrapper, never the container itself, because a container cannot
// query itself (CRITERIA.md, spike Q2: `CSSContainerRule` only exposes
// declared query text, never live match state, and self-querying would be
// circular for any property that could affect the container's own size).
import type { ReactElement } from "react";
import type { InboxCardProps } from "../shared/InboxCard.contract";
import "./arm-a.css";

export function InboxCardA(props: InboxCardProps): ReactElement {
  const { subject, sender, timestamp, status, preview } = props;

  return (
    <div data-ib-a-wrapper>
      <article data-ib-a-card data-status={status}>
        <div data-ib-a-row-primary>
          <span data-ib-a-subject>{subject}</span>
          <span data-ib-a-sender>{sender}</span>
        </div>
        <div data-ib-a-row-secondary>
          <span data-ib-a-preview>{preview}</span>
          <span data-ib-a-status>{status}</span>
          <time data-ib-a-timestamp dateTime={timestamp}>
            {timestamp}
          </time>
        </div>
      </article>
    </div>
  );
}
