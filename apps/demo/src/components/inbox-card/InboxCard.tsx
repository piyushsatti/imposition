// InboxCard: the first real SHAPE-2 component (03-Shape.md, SHAPE-1 arm B
// mechanism, SHAPE-2 declarative-DSL presentation style). One generic
// function (renderFromDeclaration) walks INBOX_CARD_PRESENTATIONS and
// produces DOM; the same code path runs for all three bands, and it never
// names a band. Adding a fourth band never touches this file, only
// InboxCard.presentations.ts needs a fourth entry.
//
// Two code paths, deliberately: the `token` prop, when present,
// short-circuits before any hook runs, so InboxCard({ token: "stacked",
// ...data }) is callable directly with zero hooks (jsdom/gallery
// deterministic-mount requirement: same pattern the arm B prototype used).
//
// Imports useContainerToken from src/shape's index (never from
// src/shape/useContainerToken.ts directly), per that file's own header
// comment: the index is the one place the shape mechanism's surface is
// reviewed when it changes.

import { useRef, type ReactElement, type RefObject } from "react";
import { useContainerToken } from "imposition/react";
import { INBOX_CARD_BANDS, INBOX_CARD_PRESENTATIONS } from "./InboxCard.presentations";
import type { InboxCardField, InboxCardPresentationDeclaration } from "./InboxCard.presentations";
import {
  INBOX_CARD_FIELDS,
  type InboxCardPresentation,
  type InboxCardProps,
} from "./InboxCard.contract";
import "./inboxCard.css";

export interface InboxCardComponentProps extends InboxCardProps {
  /** Explicit token: bypasses measurement entirely (controlled mode), the
   * path tests/gallery/workbench call directly for deterministic mounting.
   * Omit to let the component measure its own box via useContainerToken
   * (normal, uncontrolled mode). */
  token?: InboxCardPresentation;
}

// Renders one field as a marker element carrying its own field name and
// declared role (INBOX_CARD_FIELDS), so inboxCard.css can style by role
// without this file or that stylesheet ever branching on a band name.
// `timestamp` gets a semantic <time> element; every other field is a plain
// <span>.
function renderField(field: InboxCardField, data: InboxCardProps): ReactElement {
  const role = INBOX_CARD_FIELDS[field].role;
  if (field === "timestamp") {
    return (
      <time key={field} data-inbox-field={field} data-inbox-role={role} dateTime={data.timestamp}>
        {data.timestamp}
      </time>
    );
  }
  return (
    <span key={field} data-inbox-field={field} data-inbox-role={role}>
      {data[field]}
    </span>
  );
}

// The one generic renderer every band's declaration goes through. Groups
// `declaration.fields` by their declared `line`, then renders one
// `data-inbox-line` wrapper per distinct line value, in ascending order.
// Nothing here reads `token` to decide what to render, only to label the
// root element for tests/CSS/debugging; the declaration alone decides
// content.
function renderFromDeclaration(
  token: InboxCardPresentation,
  declaration: InboxCardPresentationDeclaration,
  data: InboxCardProps,
  ref?: RefObject<HTMLDivElement | null>,
): ReactElement {
  const lines = new Map<number, InboxCardField[]>();
  for (const placement of declaration.fields) {
    const line = lines.get(placement.line) ?? [];
    line.push(placement.field);
    lines.set(placement.line, line);
  }
  const lineIndices = [...lines.keys()].sort((a, b) => a - b);

  return (
    <div
      ref={ref}
      data-inbox-card
      data-presentation={token}
      data-status={data.status}
      data-layout={declaration.layout}
      data-spacing={declaration.spacing}
    >
      {lineIndices.map((lineIndex) => (
        <div key={lineIndex} data-inbox-line={lineIndex}>
          {(lines.get(lineIndex) ?? []).map((field) => renderField(field, data))}
        </div>
      ))}
    </div>
  );
}

function InboxCardMeasured(data: InboxCardProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useContainerToken(containerRef, INBOX_CARD_BANDS);

  // src/shape's useContainerToken returns null for exactly the one render
  // pass between mount and its layout effect (03-Shape.md INFO-4
  // mitigation): never guess a band for that pass, render an unstyled,
  // still-measurable placeholder instead. The ref must stay attached to
  // the very element being measured or the layout effect has nothing to
  // read.
  if (token === null) {
    return <div ref={containerRef} data-inbox-card data-presentation="unmeasured" />;
  }
  return renderFromDeclaration(token, INBOX_CARD_PRESENTATIONS[token], data, containerRef);
}

export function InboxCard(props: InboxCardComponentProps): ReactElement {
  const { token, ...data } = props;
  if (token !== undefined) {
    return renderFromDeclaration(token, INBOX_CARD_PRESENTATIONS[token], data);
  }
  return <InboxCardMeasured {...data} />;
}
