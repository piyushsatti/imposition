// ProductCard: a third real SHAPE-2 component (03-Shape.md, SHAPE-1 arm B
// mechanism, SHAPE-2 declarative-DSL presentation style). Same generic
// renderer shape as StatCard.tsx: one function (renderFromDeclaration)
// walks PRODUCT_CARD_PRESENTATIONS and produces DOM, the same code path
// for all three bands, never naming a band. Adding a fourth band never
// touches this file, only ProductCard.presentations.ts needs a fourth
// entry.
//
// Two code paths, deliberately: the `token` prop, when present,
// short-circuits before any hook runs, so ProductCard({ token: "stacked",
// ...data }) is callable directly with zero hooks (jsdom/gallery
// deterministic-mount requirement: same pattern StatCard.tsx uses).
//
// Imports useContainerToken from src/shape's index, never from
// src/shape/useContainerToken.ts directly, per that file's own header
// comment.

import { useRef, type ReactElement, type RefObject } from "react";
import { useContainerToken } from "imposition/react";
import { PRODUCT_CARD_BANDS, PRODUCT_CARD_PRESENTATIONS } from "./ProductCard.presentations";
import type { ProductCardField, ProductCardPresentationDeclaration } from "./ProductCard.presentations";
import {
  PRODUCT_CARD_FIELDS,
  type ProductCardPresentation,
  type ProductCardProps,
} from "./ProductCard.contract";
import "./productCard.css";

export interface ProductCardComponentProps extends ProductCardProps {
  /** Explicit token: bypasses measurement entirely (controlled mode), the
   * path tests/gallery/workbench call directly for deterministic mounting.
   * Omit to let the component measure its own box via useContainerToken
   * (normal, uncontrolled mode). */
  token?: ProductCardPresentation;
}

// Renders one field as a marker element carrying its own field name and
// declared role (PRODUCT_CARD_FIELDS), so productCard.css can style by
// role without this file or that stylesheet ever branching on a band
// name. `imageLabel` gets a div swatch (no external assets, no img tags,
// the label text itself is the swatch content); `ctaLabel` gets a real
// button element; every other field is a plain <span>.
function renderField(field: ProductCardField, data: ProductCardProps): ReactElement {
  const role = PRODUCT_CARD_FIELDS[field].role;
  if (field === "imageLabel") {
    return (
      <div key={field} data-product-field={field} data-product-role={role}>
        {data.imageLabel}
      </div>
    );
  }
  if (field === "ctaLabel") {
    return (
      <button key={field} type="button" data-product-field={field} data-product-role={role}>
        {data.ctaLabel}
      </button>
    );
  }
  return (
    <span key={field} data-product-field={field} data-product-role={role}>
      {data[field]}
    </span>
  );
}

// The one generic renderer every band's declaration goes through. Groups
// `declaration.fields` by their declared `line`, then renders one
// `data-product-line` wrapper per distinct line value, in ascending order.
// Nothing here reads `token` to decide what to render, only to label the
// root element for tests/CSS/debugging; the declaration alone decides
// content.
function renderFromDeclaration(
  token: ProductCardPresentation,
  declaration: ProductCardPresentationDeclaration,
  data: ProductCardProps,
  ref?: RefObject<HTMLDivElement | null>,
): ReactElement {
  const lines = new Map<number, ProductCardField[]>();
  for (const placement of declaration.fields) {
    const line = lines.get(placement.line) ?? [];
    line.push(placement.field);
    lines.set(placement.line, line);
  }
  const lineIndices = [...lines.keys()].sort((a, b) => a - b);

  return (
    <div
      ref={ref}
      data-product-card
      data-presentation={token}
      data-layout={declaration.layout}
      data-spacing={declaration.spacing}
    >
      {lineIndices.map((lineIndex) => (
        <div key={lineIndex} data-product-line={lineIndex}>
          {(lines.get(lineIndex) ?? []).map((field) => renderField(field, data))}
        </div>
      ))}
    </div>
  );
}

function ProductCardMeasured(data: ProductCardProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useContainerToken(containerRef, PRODUCT_CARD_BANDS);

  // src/shape's useContainerToken returns null for exactly the one render
  // pass between mount and its layout effect (03-Shape.md INFO-4
  // mitigation): never guess a band for that pass, render an unstyled,
  // still-measurable placeholder instead. The ref must stay attached to
  // the very element being measured or the layout effect has nothing to
  // read.
  if (token === null) {
    return <div ref={containerRef} data-product-card data-presentation="unmeasured" />;
  }
  return renderFromDeclaration(token, PRODUCT_CARD_PRESENTATIONS[token], data, containerRef);
}

export function ProductCard(props: ProductCardComponentProps): ReactElement {
  const { token, ...data } = props;
  if (token !== undefined) {
    return renderFromDeclaration(token, PRODUCT_CARD_PRESENTATIONS[token], data);
  }
  return <ProductCardMeasured {...data} />;
}
