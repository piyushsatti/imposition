// PageDeclaration value for the notes demo app (APP-2: notes/list).
// CSS-free by construction (no `import "./*.css"`), same convention as
// ./data.ts: the page component module re-exports this rather than
// declaring it inline, so a node-side consumer (no vite/CSS pipeline,
// e.g. tests/ct/workbench.spec.ts) can import the real declaration
// directly instead of hand-typing a duplicate fixture.

import type { PageDeclaration } from "../../resolver";

// Two regions: `list` and `preview`, two-pane capable like mail/inbox
// (02-Allocation.md twoPaneCapable veto).
export const NOTES_LIST_PAGE: PageDeclaration = {
  page: "notes/list",
  regions: [
    { role: "list", priority: 1 },
    { role: "preview", priority: 2 },
  ],
  twoPaneIntent: { primary: "list", secondary: "preview" },
};
