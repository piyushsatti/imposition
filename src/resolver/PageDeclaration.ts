// A page as data (04-Pages-and-Resolver.md "Page declaration", ~15 lines
// budget). This file is the type surface only, no logic: resolvePage.ts
// is the one pure function that consumes it. Nothing here can express a
// viewport condition on purpose: no width field, no breakpoint field
// exists anywhere on PageDeclaration, so a page has nothing to author a
// media-query-style check with even if it wanted to
// (04-Pages-and-Resolver.md R1, doctrine's own founding failure the
// doctrine exists to stop).
// Which layout appears at which size is resolvePage's job, never
// authored here (04-Pages-and-Resolver.md "The authoring ledger").

/**
 * One named layout slot a page offers. Authored once per page as plain
 * data: a role name and a degradation rank, nothing else.
 */
export interface PageRegionDeclaration {
  /**
   * Region role name, unique within the page (e.g. "list", "detail",
   * "summary", "board"). Purely descriptive: resolvePage never branches
   * on the string itself, only on `priority` and a page's `twoPaneIntent`.
   */
  readonly role: string;

  /**
   * Degradation rank: 1 is the region a page treats as essential. A
   * region named as the `secondary` half of `twoPaneIntent` is the one
   * that yields when the shell is not twoPaneCapable; a region outside
   * any twoPaneIntent is always visible regardless of its own priority
   * (04-Pages-and-Resolver.md "Region declaration": priority decides
   * yield order, not existence, and only twoPaneIntent gates existence
   * today). Priority still orders `PagePlan.regions`, so it is never a
   * no-op field even on a page with no two-pane pairing.
   *
   * Two regions may legally share a priority (a degenerate but valid
   * declaration): resolvePage breaks the tie by declaration order,
   * deterministically. PAGE-3 (decided 2026-08-09, see notes/TODO.md):
   * this declaration-order tie-break is the semantic rule, not just a
   * mechanical fallback, revisit at the first page with 3+ regions
   * sharing a priority.
   */
  readonly priority: number;
}

/**
 * Declares that two of a page's regions form a master-detail pair: shown
 * side by side only when the shell says twoPaneCapable, otherwise only
 * `primary` renders and `secondary` is understood to live on its own
 * page (02-Allocation.md's twoPaneCapable veto; e.g. mail/inbox's
 * reading pane vs. the standalone mail/message page). Both names should
 * match a `role` declared in the same page's `regions`; resolvePage does
 * not validate that they do; a mismatched name is a well-typed but wrong
 * declaration; catching that class of error is AGENT-2, open, not this
 * mechanism's job (04-Pages-and-Resolver.md "AGENT-2: the oracle gap").
 *
 * A page with no master-detail pairing (tracker/board's summary+board,
 * always shown together, or a single-region page like mail/message)
 * omits this field entirely rather than declaring a no-op intent.
 */
export interface TwoPaneIntent {
  readonly primary: string;
  readonly secondary: string;
}

/**
 * A page as data: named regions, a per-region priority, and an optional
 * two-pane intent. resolvePage(declaration, sizeClasses) is the only
 * thing that turns this into a concrete plan; nothing else interprets
 * it (04-Pages-and-Resolver.md "Resolver contract").
 */
export interface PageDeclaration {
  readonly page: string;
  readonly regions: readonly PageRegionDeclaration[];
  readonly twoPaneIntent?: TwoPaneIntent;
}
