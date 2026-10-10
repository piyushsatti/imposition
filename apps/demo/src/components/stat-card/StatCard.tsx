// StatCard: the second real SHAPE-2 component (03-Shape.md, SHAPE-1 arm B
// mechanism, SHAPE-2 declarative-DSL presentation style). Same generic
// renderer shape as InboxCard.tsx: one function (renderFromDeclaration)
// walks STAT_CARD_PRESENTATIONS and produces DOM, the same code path for
// all three bands, never naming a band. Adding a fourth band never touches
// this file, only StatCard.presentations.ts needs a fourth entry.
//
// Two code paths, deliberately: the `token` prop, when present,
// short-circuits before any hook runs, so StatCard({ token: "stacked",
// ...data }) is callable directly with zero hooks (jsdom/gallery
// deterministic-mount requirement: same pattern the arm B prototype used).
//
// Imports useContainerToken from src/shape's index, never from
// src/shape/useContainerToken.ts directly, per that file's own header
// comment.

import { useRef, type ReactElement, type RefObject } from "react";
import { useContainerToken } from "imposition/react";
import { STAT_CARD_BANDS, STAT_CARD_PRESENTATIONS } from "./StatCard.presentations";
import type { StatCardField, StatCardPresentationDeclaration } from "./StatCard.presentations";
import {
  STAT_CARD_FIELDS,
  type StatCardPresentation,
  type StatCardProps,
  type StatCardTrend,
} from "./StatCard.contract";
import "./statCard.css";

export interface StatCardComponentProps extends StatCardProps {
  /** Explicit token: bypasses measurement entirely (controlled mode), the
   * path tests/gallery/workbench call directly for deterministic mounting.
   * Omit to let the component measure its own box via useContainerToken
   * (normal, uncontrolled mode). */
  token?: StatCardPresentation;
}

// Trend renders as a glyph, not the raw word (the build task's "trend
// glyph" requirement): the glyph is the visible content, the word survives
// as an aria-label so the field stays announced to assistive tech even
// though its text content is a single symbol.
const TREND_GLYPH: Record<StatCardTrend, string> = {
  up: "↑",
  down: "↓",
  flat: "→",
};

// Renders one field as a marker element carrying its own field name and
// declared role (STAT_CARD_FIELDS), so statCard.css can style by role
// without this file or that stylesheet ever branching on a band name.
// `trend` gets the glyph treatment above; every other field is a plain
// <span>.
function renderField(field: StatCardField, data: StatCardProps): ReactElement {
  const role = STAT_CARD_FIELDS[field].role;
  if (field === "trend") {
    return (
      <span key={field} data-stat-field={field} data-stat-role={role} aria-label={data.trend}>
        {TREND_GLYPH[data.trend]}
      </span>
    );
  }
  return (
    <span key={field} data-stat-field={field} data-stat-role={role}>
      {data[field]}
    </span>
  );
}

// The one generic renderer every band's declaration goes through. Groups
// `declaration.fields` by their declared `line`, then renders one
// `data-stat-line` wrapper per distinct line value, in ascending order.
// Nothing here reads `token` to decide what to render, only to label the
// root element for tests/CSS/debugging; the declaration alone decides
// content.
function renderFromDeclaration(
  token: StatCardPresentation,
  declaration: StatCardPresentationDeclaration,
  data: StatCardProps,
  ref?: RefObject<HTMLDivElement | null>,
): ReactElement {
  const lines = new Map<number, StatCardField[]>();
  for (const placement of declaration.fields) {
    const line = lines.get(placement.line) ?? [];
    line.push(placement.field);
    lines.set(placement.line, line);
  }
  const lineIndices = [...lines.keys()].sort((a, b) => a - b);

  return (
    <div
      ref={ref}
      data-stat-card
      data-presentation={token}
      data-trend={data.trend}
      data-layout={declaration.layout}
      data-spacing={declaration.spacing}
    >
      {lineIndices.map((lineIndex) => (
        <div key={lineIndex} data-stat-line={lineIndex}>
          {(lines.get(lineIndex) ?? []).map((field) => renderField(field, data))}
        </div>
      ))}
    </div>
  );
}

function StatCardMeasured(data: StatCardProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useContainerToken(containerRef, STAT_CARD_BANDS);

  // src/shape's useContainerToken returns null for exactly the one render
  // pass between mount and its layout effect (03-Shape.md INFO-4
  // mitigation): never guess a band for that pass, render an unstyled,
  // still-measurable placeholder instead. The ref must stay attached to
  // the very element being measured or the layout effect has nothing to
  // read.
  if (token === null) {
    return <div ref={containerRef} data-stat-card data-presentation="unmeasured" />;
  }
  return renderFromDeclaration(token, STAT_CARD_PRESENTATIONS[token], data, containerRef);
}

export function StatCard(props: StatCardComponentProps): ReactElement {
  const { token, ...data } = props;
  if (token !== undefined) {
    return renderFromDeclaration(token, STAT_CARD_PRESENTATIONS[token], data);
  }
  return <StatCardMeasured {...data} />;
}
