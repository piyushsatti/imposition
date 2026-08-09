// PageDeclaration value for the shelf storefront demo app (APP-2:
// shelf/catalog). CSS-free by construction (no `import "./*.css"`), same
// convention as ./data.ts: the page component module re-exports this
// rather than declaring it inline, so a node-side consumer (no vite/CSS
// pipeline, e.g. tests/ct/workbench.spec.ts) can import the real
// declaration directly instead of hand-typing a duplicate fixture.

import type { PageDeclaration } from "../../resolver";

// Two regions: `products` (the catalog grid) and `filters` (a static
// filter rail), two-pane capable like mail/inbox and notes/list
// (02-Allocation.md twoPaneCapable veto): the rail exists only when the
// shell is twoPaneCapable, dropped entirely otherwise.
export const SHELF_CATALOG_PAGE: PageDeclaration = {
  page: "shelf/catalog",
  regions: [
    { role: "products", priority: 1 },
    { role: "filters", priority: 2 },
  ],
  twoPaneIntent: { primary: "products", secondary: "filters" },
};
