// Public surface of the page resolver (04-Pages-and-Resolver.md, PAGE-1).
// A page declaration and resolvePage import from here, never reach into
// ./PageDeclaration or ./resolvePage directly, same barrel convention as
// src/shape/index.ts.

export type { PageDeclaration, PageRegionDeclaration, TwoPaneIntent } from "./PageDeclaration";
export { resolvePage, type Arrangement, type PagePlan, type RegionPlacement } from "./resolvePage";
