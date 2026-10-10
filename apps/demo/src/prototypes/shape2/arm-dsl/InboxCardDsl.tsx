// SHAPE-2 arm dsl: the single small renderer that consumes
// InboxCard.presentations.ts. One generic function (renderFromDeclaration)
// walks a presentation declaration and produces DOM; unlike arm-b's
// InboxCardB.tsx (a hand-written switch with one JSX return per band), this
// file's renderer is the same code path for all three bands, and it never
// names a band. Adding a fourth band never touches this file (SHAPE-2 S1):
// it only ever needs a fourth entry in INBOX_CARD_PRESENTATIONS.
//
// Same two-code-path convention as arm-b's InboxCardB.tsx: the `token` prop,
// when present, short-circuits before any hook runs, so
// InboxCardDsl({ token: "stacked", ...data }) is callable directly with zero
// hooks (SHAPE-2 S3's reachability test relies on exactly this).
//
// Imports useContainerToken from src/shape's index (never from
// src/shape/useContainerToken.ts directly), per that file's own header
// comment: the index is the one place the shape mechanism's surface is
// reviewed when it changes.

import { useRef, type ReactElement, type RefObject } from "react";
import { useContainerToken } from "imposition/react";
import { INBOX_CARD_DSL_BANDS, INBOX_CARD_PRESENTATIONS } from "./InboxCard.presentations";
import type { InboxCardField, InboxCardPresentationDeclaration } from "./InboxCard.presentations";
import {
  INBOX_CARD_FIELDS,
  type InboxCardPresentation,
  type InboxCardProps,
} from "../../shape1/shared/InboxCard.contract";
import "./arm-dsl.css";

export interface InboxCardDslProps extends InboxCardProps {
  /** Explicit token: bypasses measurement entirely (controlled mode), the
   * path the S3 reachability test calls directly. Omit to let the
   * component measure its own box via useContainerToken (normal, uncontrolled
   * mode). */
  token?: InboxCardPresentation;
}

// Renders one field as a marker element carrying its own field name and
// declared role (INBOX_CARD_FIELDS, the shared contract), so arm-dsl.css can
// style by role without this file or that stylesheet ever branching on a
// band name. `timestamp` gets a semantic <time> element; every other field
// is a plain <span>, matching arm-b's own field-to-element choices.
function renderField(field: InboxCardField, data: InboxCardProps): ReactElement {
  const role = INBOX_CARD_FIELDS[field].role;
  if (field === "timestamp") {
    return (
      <time key={field} data-ib-dsl-field={field} data-ib-dsl-role={role} dateTime={data.timestamp}>
        {data.timestamp}
      </time>
    );
  }
  return (
    <span key={field} data-ib-dsl-field={field} data-ib-dsl-role={role}>
      {data[field]}
    </span>
  );
}

// The one generic renderer every band's declaration goes through. Groups
// `declaration.fields` by their declared `line`, then renders one
// `data-ib-dsl-line` wrapper per distinct line value, in ascending order.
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
      data-ib-dsl-card
      data-presentation={token}
      data-status={data.status}
      data-layout={declaration.layout}
      data-spacing={declaration.spacing}
    >
      {lineIndices.map((lineIndex) => (
        <div key={lineIndex} data-ib-dsl-line={lineIndex}>
          {(lines.get(lineIndex) ?? []).map((field) => renderField(field, data))}
        </div>
      ))}
    </div>
  );
}

function InboxCardDslMeasured(data: InboxCardProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useContainerToken(containerRef, INBOX_CARD_DSL_BANDS);

  // src/shape's useContainerToken returns null for exactly the one render
  // pass between mount and its layout effect (03-Shape.md INFO-4
  // mitigation, src/shape/useContainerToken.ts's own header comment): never
  // guess a band for that pass, render an unstyled, still-measurable
  // placeholder instead. The ref must stay attached to the very element
  // being measured or the layout effect has nothing to read.
  if (token === null) {
    return <div ref={containerRef} data-ib-dsl-card data-presentation="unmeasured" />;
  }
  return renderFromDeclaration(token, INBOX_CARD_PRESENTATIONS[token], data, containerRef);
}

export function InboxCardDsl(props: InboxCardDslProps): ReactElement {
  const { token, ...data } = props;
  if (token !== undefined) {
    return renderFromDeclaration(token, INBOX_CARD_PRESENTATIONS[token], data);
  }
  return <InboxCardDslMeasured {...data} />;
}
