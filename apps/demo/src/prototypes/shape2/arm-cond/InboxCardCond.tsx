// SHAPE-2 arm-cond: conditional-JSX ladder representation
// (imposition.wiki/03-Shape.md "Still open at the requirement level":
// SHAPE-2 asks whether a ladder is a data DSL or a plain conditional in
// component code). Presentation is chosen by a switch statement directly
// on the injected token: each band's JSX is written out in full in its own
// case, no intermediate per-band declaration object sits between the token
// value and the JSX that renders it (S5: token -> bucketToken ->
// useContainerToken -> this switch -> JSX, nothing else in between).
//
// Same shape mechanism as production (../../../shape's useContainerToken,
// SHAPE-1 arm B, decided high confidence: ../../shape1/DECISION.md), same
// field set and ladder as the shared InboxCard content contract
// (../../shape1/shared/InboxCard.contract.ts): full >= 30em single row all
// fields; stacked 18em-30em two lines, timestamp dropped; minimal < 18em
// single line, subject only.
//
// Two code paths, deliberately, same convention as
// ../../shape1/arm-b/InboxCardB.tsx: the `token` prop, when present,
// short-circuits before any hook runs, so calling
// `InboxCardCond({ token: "stacked", ...SAMPLE_INBOX_CARD })` as a plain
// function executes zero hooks and returns a real element tree. This is
// what the S3 completeness test
// (tests/unit/prototypes/shape2-conditional.test.ts) calls directly: no
// renderer, no DOM, same C2-style reachability arm-b established.

import { useRef, type ReactElement, type RefObject } from "react";
import { useContainerToken } from "imposition/react";
import type {
  InboxCardPresentation,
  InboxCardProps,
} from "../../shape1/shared/InboxCard.contract";
import { INBOX_CARD_COND_BANDS } from "./InboxCardCond.bands";
import "./InboxCardCond.css";

export interface InboxCardCondProps extends InboxCardProps {
  /** Explicit token: bypasses measurement entirely (controlled mode), the
   * path the S3 completeness test calls directly. Omit to let the
   * component measure its own box via useContainerToken (uncontrolled,
   * this arm's normal mode). */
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
        <div ref={ref} data-ic-card data-presentation="minimal" data-status={status}>
          <span data-ic-subject>{subject}</span>
        </div>
      );

    case "stacked":
      // stacked: line 1 subject+sender, line 2 preview+status, timestamp
      // dropped, no metadata columns.
      return (
        <div ref={ref} data-ic-card data-presentation="stacked" data-status={status}>
          <div data-ic-row-primary>
            <span data-ic-subject>{subject}</span>
            <span data-ic-sender>{sender}</span>
          </div>
          <div data-ic-row-secondary>
            <span data-ic-preview>{preview}</span>
            <span data-ic-status>{status}</span>
          </div>
        </div>
      );

    case "full":
      // full: single row, metadata columns (sender, timestamp, status)
      // alongside subject/preview.
      return (
        <div ref={ref} data-ic-card data-presentation="full" data-status={status}>
          <div data-ic-row-primary>
            <span data-ic-subject>{subject}</span>
            <span data-ic-sender>{sender}</span>
          </div>
          <div data-ic-row-secondary>
            <span data-ic-preview>{preview}</span>
            <span data-ic-status>{status}</span>
            <time data-ic-timestamp dateTime={timestamp}>
              {timestamp}
            </time>
          </div>
        </div>
      );

    default: {
      // Exhaustiveness check (S4): if InboxCardPresentation ever gains or
      // loses a member without a matching `case` above, `token` fails to
      // narrow to `never` here and tsc errors at this line, not at
      // runtime. This arm lost SHAPE-2 (see ../DECISION.md) and is
      // retained as frozen experiment evidence.
      const exhaustive: never = token;
      throw new Error(`InboxCardCond: unhandled presentation token ${String(exhaustive)}`);
    }
  }
}

function InboxCardCondMeasured(data: InboxCardProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useContainerToken(containerRef, INBOX_CARD_COND_BANDS);
  // useContainerToken returns null for exactly zero rendered frames (the
  // production INFO-4 mitigation, ../../../shape/useContainerToken.ts's
  // header comment): render the container with no ladder content yet
  // rather than guess a band, same obligation that file's doc comment
  // states for every consumer.
  if (token === null) {
    return <div ref={containerRef} data-ic-card data-presentation="unmeasured" />;
  }
  return renderCard(token, data, containerRef);
}

export function InboxCardCond(props: InboxCardCondProps): ReactElement {
  const { token, ...data } = props;
  if (token !== undefined) {
    return renderCard(token, data);
  }
  return <InboxCardCondMeasured {...data} />;
}
