// ProductCard's presentation set (03-Shape.md "Presentation sets are content
// contracts"). Written in the same declarative-DSL style as
// StatCard.presentations.ts (SHAPE-2 is decided: DSL, high confidence,
// see src/prototypes/shape2/DECISION.md). One typed const object mapping
// every ladder band to a complete, data-only presentation declaration;
// ProductCard.tsx is the single small renderer that consumes it. No JSX
// lives here.

import { STANDARD_BANDS } from "../../shape";
import type { ProductCardPresentation, ProductCardProps } from "./ProductCard.contract";

/** Every field name a presentation may show, constrained to the contract's
 * own props so an unknown/misspelled field name is a compile error, never
 * a silent no-op at runtime. */
export type ProductCardField = keyof ProductCardProps;

/** Which visual treatment a presentation's fields render under. Declared
 * data, not derived from line count, same reasoning as StatCard's
 * `layout`: "block" carries the large image swatch plus a cta,
 * "compact-block" the smaller image swatch with no cta, "row" drops the
 * image entirely for a single text line. */
export type ProductCardLayout = "block" | "compact-block" | "row";

/** Gap/padding scale, a named token consumed by productCard.css. Never a
 * raw em value inline in the declaration. */
export type ProductCardSpacing = "cozy" | "compact";

/** One visible field, and which line it renders on. `line` is 0-indexed. */
export interface ProductCardFieldPlacement {
  readonly field: ProductCardField;
  readonly line: number;
}

/** One band's complete presentation: everything ProductCard.tsx's renderer
 * needs and nothing it has to guess or hand-branch on. Pure data. */
export interface ProductCardPresentationDeclaration {
  readonly layout: ProductCardLayout;
  readonly spacing: ProductCardSpacing;
  readonly fields: readonly ProductCardFieldPlacement[];
}

/** The presentation set: full (image, name+price, cta), stacked (smaller
 * image, name+price, cta dropped), minimal (name+price only, image
 * dropped), per the build task's ladder semantics. Keying by
 * `Record<ProductCardPresentation, ...>` means TypeScript, not a runtime
 * check, refuses to compile if any of the three ladder bands is left out. */
export const PRODUCT_CARD_PRESENTATIONS: Record<ProductCardPresentation, ProductCardPresentationDeclaration> = {
  full: {
    layout: "block",
    spacing: "cozy",
    fields: [
      { field: "imageLabel", line: 0 },
      { field: "name", line: 1 },
      { field: "price", line: 1 },
      { field: "ctaLabel", line: 2 },
    ],
  },
  stacked: {
    layout: "compact-block",
    spacing: "compact",
    fields: [
      { field: "imageLabel", line: 0 },
      { field: "name", line: 1 },
      { field: "price", line: 1 },
    ],
  },
  minimal: {
    layout: "row",
    spacing: "compact",
    fields: [
      { field: "name", line: 0 },
      { field: "price", line: 0 },
    ],
  },
};

/** Band table for src/shape's `useContainerToken`: full >= 30em, stacked
 * 18em-30em, minimal < 18em, catch-all minEm 0. The single shared table
 * (src/shape/standardBands.ts), re-exported under this component's own
 * name so a gallery/workbench mount can pass the identical table
 * ProductCard.tsx measures against. */
export const PRODUCT_CARD_BANDS = STANDARD_BANDS;
