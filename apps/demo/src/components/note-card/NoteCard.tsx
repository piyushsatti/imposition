// NoteCard: the third SHAPE-2 component (03-Shape.md, SHAPE-1 arm B
// mechanism, SHAPE-2 declarative-DSL presentation style), built for
// notes/list (APP-2). Same generic renderer shape as InboxCard.tsx and
// StatCard.tsx: one function (renderFromDeclaration) walks
// NOTE_CARD_PRESENTATIONS and produces DOM, the same code path for all
// three bands, never naming a band. Adding a fourth band never touches
// this file, only NoteCard.presentations.ts needs a fourth entry.
//
// Two code paths, deliberately: the `token` prop, when present,
// short-circuits before any hook runs, so NoteCard({ token: "stacked",
// ...data }) is callable directly with zero hooks (jsdom/gallery
// deterministic-mount requirement: same pattern InboxCard and StatCard use).
//
// Imports useContainerToken from src/shape's index, never from
// src/shape/useContainerToken.ts directly, per that file's own header
// comment.

import { useRef, type ReactElement, type RefObject } from "react";
import { useContainerToken } from "imposition/react";
import { NOTE_CARD_BANDS, NOTE_CARD_PRESENTATIONS } from "./NoteCard.presentations";
import type { NoteCardField, NoteCardPresentationDeclaration } from "./NoteCard.presentations";
import {
  NOTE_CARD_FIELDS,
  type NoteCardPresentation,
  type NoteCardProps,
} from "./NoteCard.contract";
import "./noteCard.css";

export interface NoteCardComponentProps extends NoteCardProps {
  /** Explicit token: bypasses measurement entirely (controlled mode), the
   * path tests/gallery/workbench call directly for deterministic mounting.
   * Omit to let the component measure its own box via useContainerToken
   * (normal, uncontrolled mode: the app's note list uses this path). */
  token?: NoteCardPresentation;
}

// Renders one field as a marker element carrying its own field name and
// declared role (NOTE_CARD_FIELDS), so noteCard.css can style by role
// without this file or that stylesheet ever branching on a band name.
// `date` gets a semantic <time> element; every other field is a plain
// <span>.
function renderField(field: NoteCardField, data: NoteCardProps): ReactElement {
  const role = NOTE_CARD_FIELDS[field].role;
  if (field === "date") {
    return (
      <time key={field} data-note-field={field} data-note-role={role} dateTime={data.date}>
        {data.date}
      </time>
    );
  }
  return (
    <span key={field} data-note-field={field} data-note-role={role}>
      {data[field]}
    </span>
  );
}

// The one generic renderer every band's declaration goes through. Groups
// `declaration.fields` by their declared `line`, then renders one
// `data-note-line` wrapper per distinct line value, in ascending order.
// Nothing here reads `token` to decide what to render, only to label the
// root element for tests/CSS/debugging; the declaration alone decides
// content.
function renderFromDeclaration(
  token: NoteCardPresentation,
  declaration: NoteCardPresentationDeclaration,
  data: NoteCardProps,
  ref?: RefObject<HTMLDivElement | null>,
): ReactElement {
  const lines = new Map<number, NoteCardField[]>();
  for (const placement of declaration.fields) {
    const line = lines.get(placement.line) ?? [];
    line.push(placement.field);
    lines.set(placement.line, line);
  }
  const lineIndices = [...lines.keys()].sort((a, b) => a - b);

  return (
    <div
      ref={ref}
      data-note-card
      data-presentation={token}
      data-layout={declaration.layout}
      data-spacing={declaration.spacing}
    >
      {lineIndices.map((lineIndex) => (
        <div key={lineIndex} data-note-line={lineIndex}>
          {(lines.get(lineIndex) ?? []).map((field) => renderField(field, data))}
        </div>
      ))}
    </div>
  );
}

function NoteCardMeasured(data: NoteCardProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useContainerToken(containerRef, NOTE_CARD_BANDS);

  // src/shape's useContainerToken returns null for exactly the one render
  // pass between mount and its layout effect (03-Shape.md INFO-4
  // mitigation): never guess a band for that pass, render an unstyled,
  // still-measurable placeholder instead. The ref must stay attached to
  // the very element being measured or the layout effect has nothing to
  // read.
  if (token === null) {
    return <div ref={containerRef} data-note-card data-presentation="unmeasured" />;
  }
  return renderFromDeclaration(token, NOTE_CARD_PRESENTATIONS[token], data, containerRef);
}

export function NoteCard(props: NoteCardComponentProps): ReactElement {
  const { token, ...data } = props;
  if (token !== undefined) {
    return renderFromDeclaration(token, NOTE_CARD_PRESENTATIONS[token], data);
  }
  return <NoteCardMeasured {...data} />;
}
