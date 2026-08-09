// PageDeclaration value for the reader demo app (APP-2: reader/article).
// CSS-free by construction (no `import "./*.css"`), same convention as
// ../notes/declarations.ts: the page component module re-exports this
// rather than declaring it inline, so a node-side consumer (no vite/CSS
// pipeline, e.g. tests/ct/workbench.spec.ts) can import the real
// declaration directly instead of hand-typing a duplicate fixture.

import type { PageDeclaration } from "../../resolver";

// Two regions: `article` (the long-form body) and `toc` (a nested heading
// list), two-pane capable like mail/inbox and notes/list (02-Allocation.md
// twoPaneCapable veto): the toc rail exists only when the shell is
// twoPaneCapable, dropped entirely by the resolver otherwise.
export const READER_ARTICLE_PAGE: PageDeclaration = {
  page: "reader/article",
  regions: [
    { role: "article", priority: 1 },
    { role: "toc", priority: 2 },
  ],
  twoPaneIntent: { primary: "article", secondary: "toc" },
};
