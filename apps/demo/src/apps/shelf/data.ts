// Static demo data for shelf/catalog (APP-2: three thin demo apps sharing
// one component vocabulary, shelf reusing ProductCard's own contract). No
// API, no persistence, no fixtures shared with mail/notes/tracker: eight
// products for the grid, plus a handful of static filter groups for the
// rail.

import type { ProductCardProps } from "../../components/product-card";

export const PRODUCTS: readonly ProductCardProps[] = [
  { name: "Field Notebook", price: "$14", imageLabel: "FN", ctaLabel: "Add to cart" },
  { name: "Ceramic Mug", price: "$18", imageLabel: "CM", ctaLabel: "Add to cart" },
  { name: "Trail Socks", price: "$12", imageLabel: "TS", ctaLabel: "Add to cart" },
  { name: "Canvas Tote", price: "$22", imageLabel: "CT", ctaLabel: "Add to cart" },
  { name: "Enamel Pin Set", price: "$9", imageLabel: "EP", ctaLabel: "Add to cart" },
  { name: "Wool Beanie", price: "$26", imageLabel: "WB", ctaLabel: "Add to cart" },
  { name: "Steel Water Bottle", price: "$28", imageLabel: "SW", ctaLabel: "Add to cart" },
  { name: "Linen Tea Towel", price: "$11", imageLabel: "LT", ctaLabel: "Add to cart" },
];

export interface FilterGroup {
  readonly heading: string;
  readonly options: readonly string[];
}

// Plain, non-functional filter groups: headings plus checkbox-looking rows,
// no laddered component, no shape/band logic (Shelf spec: "no new laddered
// component" for the filters region).
export const FILTER_GROUPS: readonly FilterGroup[] = [
  { heading: "Category", options: ["Stationery", "Drinkware", "Apparel", "Bags"] },
  { heading: "Price", options: ["Under $15", "$15 to $25", "Over $25"] },
  { heading: "Availability", options: ["In stock", "Backorder"] },
];
