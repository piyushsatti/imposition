// PageDeclaration values for the mail reference app (APP-2: mail/inbox,
// mail/message). CSS-free by construction (no `import "./*.css"`), same
// convention as ./data.ts: page component modules re-export these rather
// than declaring them inline, so a node-side consumer (no vite/CSS
// pipeline, e.g. tests/ct/workbench.spec.ts) can import the real
// declaration directly instead of hand-typing a duplicate fixture.

import type { PageDeclaration } from "../../resolver";

// Declared regions and twoPaneIntent match
// tests/unit/resolver/test_resolvePage.test.ts's own MAIL_INBOX fixture
// verbatim (role names "list"/"detail"), so the resolver's first real
// fixture and this page's real declaration can never drift (PAGE-1: build
// the resolver early, against the reference app's first 1-2 pages).
export const MAIL_INBOX_DECLARATION: PageDeclaration = {
  page: "mail/inbox",
  regions: [
    { role: "list", priority: 1 },
    { role: "detail", priority: 2 },
  ],
  twoPaneIntent: { primary: "list", secondary: "detail" },
};

// Single "detail" region, no twoPaneIntent declared, so resolvePage
// always marks it visible regardless of size class
// (04-Pages-and-Resolver.md "Region declaration": a page outside any
// twoPaneIntent is always visible; this page is always single-pane, at
// every viewport, by construction).
export const MAIL_MESSAGE_DECLARATION: PageDeclaration = {
  page: "mail/message",
  regions: [{ role: "detail", priority: 1 }],
};
