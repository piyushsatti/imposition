// shelf/catalog (04-Pages-and-Resolver.md, APP-2 page list). Two regions:
// `products` (an 8-item ProductCard grid) and `filters` (a static, plain
// filter rail), two-pane capable like mail/inbox and notes/list
// (02-Allocation.md twoPaneCapable veto): at two-pane, `products` and
// `filters` render side by side; at single-pane, resolvePage drops the
// `filters` region entirely (PageDeclaration's own twoPaneIntent
// mechanism), and nothing in this file re-adds or emulates it.
//
// Unlike notes/list, neither region's own content varies by size class
// here (the grid always shows the same 8 products; the rail, when
// visible, always shows the same static groups), so this file has no
// occasion to read useSizeClasses at all: region existence and order come
// only from PageHost/resolvePage. Zero breakpoints or media queries are
// authored in this file; ZERO layout arrangement logic lives here.

import type { ReactElement } from "react";
import { PageHost, type PageRegionRenderers } from "../../shell/PageHost";
import { ProductCard } from "../../components/product-card";
import { PRODUCTS, FILTER_GROUPS } from "./data";
import "./shelfPage.css";

// Declaration data lives in ./declarations.ts (CSS-free), re-exported here
// so runtime imports of this module keep working unchanged.
export { SHELF_CATALOG_PAGE } from "./declarations";
import { SHELF_CATALOG_PAGE } from "./declarations";

function ProductGrid(): ReactElement {
  return (
    <div data-shelf-product-grid>
      {PRODUCTS.map((product) => (
        // No `token` prop: each instance measures its own box via
        // useContainerToken, same uncontrolled path NoteCard/InboxCard
        // take in real (non-gallery) usage.
        <ProductCard key={product.name} {...product} />
      ))}
    </div>
  );
}

function FilterRail(): ReactElement {
  return (
    <div data-shelf-filter-rail>
      {FILTER_GROUPS.map((group) => (
        <div key={group.heading} data-shelf-filter-group>
          <h3 data-shelf-filter-heading>{group.heading}</h3>
          <ul data-shelf-filter-options>
            {group.options.map((option) => (
              <li key={option} data-shelf-filter-option>
                <span data-shelf-filter-checkbox aria-hidden="true" />
                {option}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

const REGIONS: PageRegionRenderers = {
  products: () => <ProductGrid />,
  filters: () => <FilterRail />,
};

export function ShelfPage(): ReactElement {
  return (
    <div data-shelf-page>
      <PageHost declaration={SHELF_CATALOG_PAGE} regions={REGIONS} />
    </div>
  );
}

export default ShelfPage;
