// TrackerCard: the third real SHAPE-2 component (03-Shape.md, SHAPE-1 arm B
// mechanism, SHAPE-2 declarative-DSL presentation style). Same generic
// renderer shape as InboxCard.tsx/StatCard.tsx: one function
// (renderFromDeclaration) walks TRACKER_CARD_PRESENTATIONS and produces
// DOM, the same code path for all three bands, never naming a band. Adding
// a fourth band never touches this file, only TrackerCard.presentations.ts
// needs a fourth entry.
//
// Two code paths, deliberately: the `token` prop, when present,
// short-circuits before any hook runs, so TrackerCard({ token: "stacked",
// ...data }) is callable directly with zero hooks (jsdom/gallery
// deterministic-mount requirement: same pattern InboxCard/StatCard use).
//
// Imports useContainerToken from src/shape's index, never from
// src/shape/useContainerToken.ts directly, per that file's own header
// comment.

import { useRef, type ReactElement, type RefObject } from "react";
import { useContainerToken } from "imposition/react";
import { TRACKER_CARD_BANDS, TRACKER_CARD_PRESENTATIONS } from "./TrackerCard.presentations";
import type { TrackerCardField, TrackerCardPresentationDeclaration } from "./TrackerCard.presentations";
import {
  TRACKER_CARD_FIELDS,
  type TrackerCardPresentation,
  type TrackerCardProps,
  type TrackerCardStatus,
} from "./TrackerCard.contract";
import "./trackerCard.css";

export interface TrackerCardComponentProps extends TrackerCardProps {
  /** Explicit token: bypasses measurement entirely (controlled mode), the
   * path tests/gallery/apps call directly for deterministic mounting. Omit
   * to let the component measure its own box via useContainerToken
   * (normal, uncontrolled mode). */
  token?: TrackerCardPresentation;
}

// Status renders as a short label, not the raw hyphenated status value
// ("in-progress" reads worse than "In progress"): the label is the visible
// content, the raw status survives on the card root as `data-status` so
// trackerCard.css can key color off it without a second copy of the
// mapping anywhere else.
const STATUS_LABEL: Record<TrackerCardStatus, string> = {
  todo: "To do",
  "in-progress": "In progress",
  done: "Done",
};

// Renders one field as a marker element carrying its own field name and
// declared role (TRACKER_CARD_FIELDS), so trackerCard.css can style by role
// without this file or that stylesheet ever branching on a band name.
// `status` gets the label treatment above and `points` gets a "N pts"
// suffix; every other field is a plain <span>.
function renderField(field: TrackerCardField, data: TrackerCardProps): ReactElement {
  const role = TRACKER_CARD_FIELDS[field].role;
  if (field === "status") {
    return (
      <span key={field} data-tracker-field={field} data-tracker-role={role}>
        {STATUS_LABEL[data.status]}
      </span>
    );
  }
  if (field === "points") {
    return (
      <span key={field} data-tracker-field={field} data-tracker-role={role}>
        {data.points} pts
      </span>
    );
  }
  return (
    <span key={field} data-tracker-field={field} data-tracker-role={role}>
      {data[field]}
    </span>
  );
}

// The one generic renderer every band's declaration goes through. Groups
// `declaration.fields` by their declared `line`, then renders one
// `data-tracker-line` wrapper per distinct line value, in ascending order.
// Nothing here reads `token` to decide what to render, only to label the
// root element for tests/CSS/debugging; the declaration alone decides
// content.
function renderFromDeclaration(
  token: TrackerCardPresentation,
  declaration: TrackerCardPresentationDeclaration,
  data: TrackerCardProps,
  ref?: RefObject<HTMLDivElement | null>,
): ReactElement {
  const lines = new Map<number, TrackerCardField[]>();
  for (const placement of declaration.fields) {
    const line = lines.get(placement.line) ?? [];
    line.push(placement.field);
    lines.set(placement.line, line);
  }
  const lineIndices = [...lines.keys()].sort((a, b) => a - b);

  return (
    <div
      ref={ref}
      data-tracker-card
      data-presentation={token}
      data-status={data.status}
      data-layout={declaration.layout}
      data-spacing={declaration.spacing}
    >
      {lineIndices.map((lineIndex) => (
        <div key={lineIndex} data-tracker-line={lineIndex}>
          {(lines.get(lineIndex) ?? []).map((field) => renderField(field, data))}
        </div>
      ))}
    </div>
  );
}

function TrackerCardMeasured(data: TrackerCardProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useContainerToken(containerRef, TRACKER_CARD_BANDS);

  // src/shape's useContainerToken returns null for exactly the one render
  // pass between mount and its layout effect (03-Shape.md INFO-4
  // mitigation): never guess a band for that pass, render an unstyled,
  // still-measurable placeholder instead. The ref must stay attached to
  // the very element being measured or the layout effect has nothing to
  // read.
  if (token === null) {
    return <div ref={containerRef} data-tracker-card data-presentation="unmeasured" />;
  }
  return renderFromDeclaration(token, TRACKER_CARD_PRESENTATIONS[token], data, containerRef);
}

export function TrackerCard(props: TrackerCardComponentProps): ReactElement {
  const { token, ...data } = props;
  if (token !== undefined) {
    return renderFromDeclaration(token, TRACKER_CARD_PRESENTATIONS[token], data);
  }
  return <TrackerCardMeasured {...data} />;
}
