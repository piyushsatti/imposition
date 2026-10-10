// MessageView: a third real SHAPE-2 component (03-Shape.md, SHAPE-1 arm B
// mechanism, SHAPE-2 declarative-DSL presentation style), built for the
// mail reference app (APP-2). Same generic-renderer shape as
// InboxCard.tsx/StatCard.tsx: one function (renderFromDeclaration) walks
// MESSAGE_VIEW_PRESENTATIONS and produces DOM, the same code path for all
// three bands, never naming a band. Adding a fourth band never touches
// this file, only MessageView.presentations.ts needs a fourth entry.
//
// Two code paths, deliberately: the `token` prop, when present,
// short-circuits before any hook runs, so MessageView({ token: "stacked",
// ...data }) is callable directly with zero hooks (jsdom/gallery
// deterministic-mount requirement: same pattern InboxCard/StatCard use).
//
// Imports useContainerToken from src/shape's index, never from
// src/shape/useContainerToken.ts directly, per that file's own header
// comment.

import { useRef, type ReactElement, type RefObject } from "react";
import { useContainerToken } from "imposition/react";
import { MESSAGE_VIEW_BANDS, MESSAGE_VIEW_PRESENTATIONS } from "./MessageView.presentations";
import type { MessageViewField, MessageViewPresentationDeclaration } from "./MessageView.presentations";
import {
  MESSAGE_VIEW_FIELDS,
  type MessageViewPresentation,
  type MessageViewProps,
} from "./MessageView.contract";
import "./messageView.css";

export interface MessageViewComponentProps extends MessageViewProps {
  /** Explicit token: bypasses measurement entirely (controlled mode), the
   * path tests/gallery/workbench call directly for deterministic mounting.
   * Omit to let the component measure its own box via useContainerToken
   * (normal, uncontrolled mode). */
  token?: MessageViewPresentation;
}

// Renders one field as a marker element carrying its own field name and
// declared role (MESSAGE_VIEW_FIELDS), so messageView.css can style by
// role without this file or that stylesheet ever branching on a band
// name. `timestamp` gets a semantic <time> element, `body` a <p> so it can
// wrap as a real paragraph; every other field is a plain <span>.
function renderField(field: MessageViewField, data: MessageViewProps): ReactElement {
  const role = MESSAGE_VIEW_FIELDS[field].role;
  if (field === "timestamp") {
    return (
      <time key={field} data-message-field={field} data-message-role={role} dateTime={data.timestamp}>
        {data.timestamp}
      </time>
    );
  }
  if (field === "body") {
    return (
      <p key={field} data-message-field={field} data-message-role={role}>
        {data.body}
      </p>
    );
  }
  return (
    <span key={field} data-message-field={field} data-message-role={role}>
      {data[field]}
    </span>
  );
}

// The one generic renderer every band's declaration goes through. Groups
// `declaration.fields` by their declared `line`, then renders one
// `data-message-line` wrapper per distinct line value, in ascending
// order. Nothing here reads `token` to decide what to render, only to
// label the root element for tests/CSS/debugging; the declaration alone
// decides content.
function renderFromDeclaration(
  token: MessageViewPresentation,
  declaration: MessageViewPresentationDeclaration,
  data: MessageViewProps,
  ref?: RefObject<HTMLDivElement | null>,
): ReactElement {
  const lines = new Map<number, MessageViewField[]>();
  for (const placement of declaration.fields) {
    const line = lines.get(placement.line) ?? [];
    line.push(placement.field);
    lines.set(placement.line, line);
  }
  const lineIndices = [...lines.keys()].sort((a, b) => a - b);

  return (
    <div
      ref={ref}
      data-message-view
      data-presentation={token}
      data-layout={declaration.layout}
      data-spacing={declaration.spacing}
    >
      {lineIndices.map((lineIndex) => (
        <div key={lineIndex} data-message-line={lineIndex}>
          {(lines.get(lineIndex) ?? []).map((field) => renderField(field, data))}
        </div>
      ))}
    </div>
  );
}

function MessageViewMeasured(data: MessageViewProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useContainerToken(containerRef, MESSAGE_VIEW_BANDS);

  // src/shape's useContainerToken returns null for exactly the one render
  // pass between mount and its layout effect (03-Shape.md INFO-4
  // mitigation): never guess a band for that pass, render an unstyled,
  // still-measurable placeholder instead. The ref must stay attached to
  // the very element being measured or the layout effect has nothing to
  // read.
  if (token === null) {
    return <div ref={containerRef} data-message-view data-presentation="unmeasured" />;
  }
  return renderFromDeclaration(token, MESSAGE_VIEW_PRESENTATIONS[token], data, containerRef);
}

export function MessageView(props: MessageViewComponentProps): ReactElement {
  const { token, ...data } = props;
  if (token !== undefined) {
    return renderFromDeclaration(token, MESSAGE_VIEW_PRESENTATIONS[token], data);
  }
  return <MessageViewMeasured {...data} />;
}
