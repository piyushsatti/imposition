// Public surface of the ProductCard component. A consumer imports from
// here, never reaches into ./ProductCard.tsx, ./ProductCard.presentations.ts,
// or ./ProductCard.contract.ts directly, so this file is the one place
// the surface is reviewed when it changes (same convention as
// src/components/stat-card/index.ts).

export { ProductCard, type ProductCardComponentProps } from "./ProductCard";
export {
  PRODUCT_CARD_BANDS,
  PRODUCT_CARD_PRESENTATIONS,
  type ProductCardField,
  type ProductCardFieldPlacement,
  type ProductCardLayout,
  type ProductCardPresentationDeclaration,
  type ProductCardSpacing,
} from "./ProductCard.presentations";
export {
  PRODUCT_CARD_FIELDS,
  SAMPLE_PRODUCT_CARD,
  type ProductCardFieldRole,
  type ProductCardFieldSpec,
  type ProductCardPresentation,
  type ProductCardPriority,
  type ProductCardProps,
} from "./ProductCard.contract";
