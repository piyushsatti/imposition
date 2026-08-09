// PageDeclaration value for the pulse demo app (APP-2: pulse/dashboard).
// CSS-free by construction (no `import "./*.css"`), same convention as
// ../notes/declarations.ts and ../tracker/declarations.ts: the page
// component module re-exports this rather than declaring it inline, so a
// node-side consumer (no vite/CSS pipeline, e.g. tests/ct/workbench.spec.ts)
// can import the real declaration directly instead of hand-typing a
// duplicate fixture.

import type { PageDeclaration } from "../../resolver";

// Three regions, always shown together: no twoPaneIntent, the same
// "always shown together" shape as tracker/board's summary+board
// (../tracker/declarations.ts), just three regions instead of two. Priority
// only orders PagePlan.regions here; nothing gates existence.
export const PULSE_DASHBOARD_PAGE: PageDeclaration = {
  page: "pulse/dashboard",
  regions: [
    { role: "kpis", priority: 1 },
    { role: "chart", priority: 2 },
    { role: "activity", priority: 3 },
  ],
};
