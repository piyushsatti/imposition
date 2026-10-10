// Synthetic PageHost fixture (04-Pages-and-Resolver.md, PAGE-1). Reached at
// the "#/pagehost-demo" hash route (main.tsx's Root(), same lightweight
// hash-routing pattern as "#/workbench", no router dependency added). Not
// one of the reference app's own pages (APP-2, a separate, later scope):
// this is the resolver-wiring proof itself, a two-region declaration with
// a twoPaneIntent, so the same boundary viewports that drive
// tests/ct/shell.spec.ts also prove tests/ct/pagehost.spec.ts's claim that
// arrangement/visibility come from resolvePage's plan, never a page-local
// breakpoint.

import type { ReactElement } from "react";
import { PageHost, type PageRegionRenderers } from "imposition/react";
import type { PageDeclaration } from "imposition";

const SYNTHETIC_PAGE: PageDeclaration = {
  page: "test/pagehost-demo",
  regions: [
    { role: "primary", priority: 1 },
    { role: "secondary", priority: 2 },
  ],
  twoPaneIntent: { primary: "primary", secondary: "secondary" },
};

const REGIONS: PageRegionRenderers = {
  primary: () => <div data-demo-region-content="primary">Primary region</div>,
  secondary: () => <div data-demo-region-content="secondary">Secondary region</div>,
};

export function PageHostDemo(): ReactElement {
  return (
    <div data-pagehost-demo-root>
      <PageHost declaration={SYNTHETIC_PAGE} regions={REGIONS} />
    </div>
  );
}

export default PageHostDemo;
