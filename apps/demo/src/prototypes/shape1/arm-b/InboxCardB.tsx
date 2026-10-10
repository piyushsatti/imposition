// SHAPE-1 arm B: ResizeObserver token injection (CRITERIA.md,
// 03-Shape.md). Presentation is chosen by an injected token: either passed
// explicitly as a prop (controlled) or measured internally via
// useContainerToken (uncontrolled, arm B's normal mode). The component
// never reads a CSS custom property or container-query match state
// (03-Shape.md R1: read only the resolved token, never the viewport or any
// CSS-side signal).
//
// Same DOM field set as arm A's InboxCardA.tsx had (subject+sender primary
// row, preview+status+timestamp secondary row), so the two arms were a
// fair mechanism-only comparison, but the *decision* of what's visible
// lives in this file's plain JS switch (renderCard below), not in a
// stylesheet: that is the whole C2 contrast
// (tests/unit/prototypes/arm-b-reachability.test.ts walks the returned
// element tree and finds it directly; arm A's tree had nothing to find).
// Arm A was removed after the SHAPE-1 decision (see ../DECISION.md and
// commit c5e3d8e).
//
// Two code paths, deliberately: the `token` prop, when present,
// short-circuits before any hook runs. Calling
// `InboxCardB({ token: "stacked", ...SAMPLE_INBOX_CARD })` as a plain
// function therefore executes zero hooks and returns a real element tree,
// which is what makes the C2 reachability test possible without a
// renderer.

import { useRef, type ReactElement, type RefObject } from "react";
import type { InboxCardPresentation, InboxCardProps } from "../shared/InboxCard.contract";
import { useContainerToken } from "./useContainerToken";
import "./arm-b.css";

export interface InboxCardBProps extends InboxCardProps {
  /** Explicit token: bypasses measurement entirely (controlled mode), the
   * path CRITERIA.md's C2 test calls directly. Omit to let the component
   * measure its own box via ResizeObserver (arm B's normal mode). */
  token?: InboxCardPresentation;
}

function renderCard(
  token: InboxCardPresentation,
  data: InboxCardProps,
  ref?: RefObject<HTMLDivElement | null>,
): ReactElement {
  const { subject, sender, timestamp, status, preview } = data;

  switch (token) {
    case "minimal":
      // minimal: subject only, everything else dropped.
      return (
        <div ref={ref} data-ib-b-card data-presentation="minimal" data-status={status}>
          <span data-ib-b-subject>{subject}</span>
        </div>
      );

    case "stacked":
      // stacked: line 1 subject+sender, line 2 preview+status, timestamp
      // dropped, no metadata columns.
      return (
        <div ref={ref} data-ib-b-card data-presentation="stacked" data-status={status}>
          <div data-ib-b-row-primary>
            <span data-ib-b-subject>{subject}</span>
            <span data-ib-b-sender>{sender}</span>
          </div>
          <div data-ib-b-row-secondary>
            <span data-ib-b-preview>{preview}</span>
            <span data-ib-b-status>{status}</span>
          </div>
        </div>
      );

    case "full":
      // full: single row, metadata columns (sender, timestamp, status)
      // alongside subject/preview.
      return (
        <div ref={ref} data-ib-b-card data-presentation="full" data-status={status}>
          <div data-ib-b-row-primary>
            <span data-ib-b-subject>{subject}</span>
            <span data-ib-b-sender>{sender}</span>
          </div>
          <div data-ib-b-row-secondary>
            <span data-ib-b-preview>{preview}</span>
            <span data-ib-b-status>{status}</span>
            <time data-ib-b-timestamp dateTime={timestamp}>
              {timestamp}
            </time>
          </div>
        </div>
      );
  }
}

function InboxCardBMeasured(data: InboxCardProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useContainerToken(containerRef);
  return renderCard(token, data, containerRef);
}

export function InboxCardB(props: InboxCardBProps): ReactElement {
  const { token, ...data } = props;
  if (token !== undefined) {
    return renderCard(token, data);
  }
  return <InboxCardBMeasured {...data} />;
}
