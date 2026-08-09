// PageDeclaration values for the tracker demo app (APP-2: tracker/board,
// tracker/table). CSS-free by construction (no `import "./*.css"`), same
// convention as ./data.ts: page component modules re-export these rather
// than declaring them inline, so a node-side consumer (no vite/CSS
// pipeline, e.g. tests/ct/workbench.spec.ts) can import the real
// declaration directly instead of hand-typing a duplicate fixture.

import type { PageDeclaration } from "../../resolver";

// tracker/board: summary+board, always shown together. No twoPaneIntent,
// matching the TRACKER_BOARD fixture
// tests/unit/resolver/test_resolvePage.test.ts already exercises.
export const TRACKER_BOARD_PAGE: PageDeclaration = {
  page: "tracker/board",
  regions: [
    { role: "summary", priority: 1 },
    { role: "board", priority: 2 },
  ],
};

// tracker/table: single region, no twoPaneIntent: a one-region page is
// always single-pane regardless of size class
// (tests/unit/resolver/test_resolvePage.test.ts "one region is always
// visible, order 0, single-pane even when twoPaneCapable").
export const TRACKER_TABLE_PAGE: PageDeclaration = {
  page: "tracker/table",
  regions: [{ role: "table", priority: 1 }],
};
