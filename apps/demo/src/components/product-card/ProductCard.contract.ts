// ProductCard content contract (03-Shape.md "Presentation sets are content
// contracts": Table contract, ordered fields, each with a role and a
// priority). A product tile is a different content shape from StatCard's
// single measure or InboxCard's list row (an image swatch plus a name,
// a price, and an optional call to action), so this is its own contract,
// not a reuse of either, same self-contained-component precedent
// src/components/stat-card/StatCard.contract.ts established.

export type ProductCardFieldRole = "image" | "name" | "price" | "cta";

export type ProductCardPriority = "p1" | "p2" | "p3";

export interface ProductCardFieldSpec {
  role: ProductCardFieldRole;
  priority: ProductCardPriority;
}

// Field set + roles/priority, authored once. This states what the fields
// ARE; which fields survive at which ladder step is
// ProductCard.presentations.ts's job, never duplicated here.
export const PRODUCT_CARD_FIELDS: Record<keyof ProductCardProps, ProductCardFieldSpec> = {
  name: { role: "name", priority: "p1" },
  price: { role: "price", priority: "p1" },
  imageLabel: { role: "image", priority: "p2" },
  ctaLabel: { role: "cta", priority: "p3" },
};

export interface ProductCardProps {
  name: string;
  price: string;
  imageLabel: string;
  ctaLabel: string;
}

// Ladder presentation names, the shared vocabulary ProductCard.presentations.ts
// declares against. Same three bands and thresholds as StatCard's and
// InboxCard's ladder (full >= 30em, stacked 18em-30em, minimal < 18em).
export type ProductCardPresentation = "full" | "stacked" | "minimal";

// One canonical sample record, reused by the gallery/CT mount and by unit
// tests, so every band is proven against identical content.
export const SAMPLE_PRODUCT_CARD: ProductCardProps = {
  name: "Field Notebook",
  price: "$14",
  imageLabel: "FN",
  ctaLabel: "Add to cart",
};
