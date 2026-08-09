// The page resolver (04-Pages-and-Resolver.md, PAGE-1: build early). One
// pure function, (declaration, sizeClasses) -> arrangement: no DOM
// measurement, no ResizeObserver, no read of window dimensions
// (04-Pages-and-Resolver.md "Resolver contract": Pure, No DOM). It
// consumes SizeClasses exactly as src/shell/classify.ts produces it,
// verbatim, and never re-derives a size class from raw px
// (02-Allocation.md "Boundary rules": "Resolver must not re-derive size
// class from raw dimensions").

import { navPatternFor, type NavPattern, type SizeClasses } from "../shell/classify";
import type { PageDeclaration } from "./PageDeclaration";

/**
 * Whether a page's regions render side by side or one at a time. Only a
 * page with a `twoPaneIntent` can ever be "two-pane"; every other page is
 * always "single-pane" (its regions may still all be visible at once,
 * stacked, but they are not a shell-gated master-detail pair).
 */
export type Arrangement = "single-pane" | "two-pane";

/** Where one declared region landed. */
export interface RegionPlacement {
  readonly role: string;
  readonly visible: boolean;
  /**
   * 0-indexed rendering rank among ALL of the page's declared regions
   * (visible or not), sorted by ascending priority, ties broken by
   * declaration order. A consumer renders the `visible` entries in this
   * order; a hidden entry keeps an order value too, so the array stays
   * total and stable even for a page that hides nothing.
   */
  readonly order: number;
}

/** The resolver's total output: everything a page needs to render itself
 * at one size-class pair, and nothing it should compute on its own. */
export interface PagePlan {
  readonly page: string;
  readonly arrangement: Arrangement;
  /** Passed through from the shell's own nav-pattern mapping
   * (02-Allocation.md "Navigation, decided once"), never re-derived here:
   * both AppShell and resolvePage call the same `navPatternFor` so the
   * mapping is authored exactly once. */
  readonly navPattern: NavPattern;
  readonly regions: readonly RegionPlacement[];
}

/**
 * Turn a page declaration plus the shell's size-class pair into a
 * concrete arrangement. Pure: same (declaration, sizeClasses) always
 * returns a deep-equal plan; total: every declaration, including a
 * degenerate one (zero regions, one region, priority ties, or a
 * twoPaneIntent naming a role that is not actually declared) still
 * resolves to something rather than throwing (04-Pages-and-Resolver.md
 * "Resolver contract": Total).
 *
 * What this function does NOT do: validate that a declaration is
 * semantically right (a `priority` that should have been ranked
 * differently, a `twoPaneIntent` naming the wrong regions). It faithfully
 * arranges what it is told; catching a wrong-but-well-typed declaration
 * is AGENT-2, open, not a resolver-mechanism problem
 * (04-Pages-and-Resolver.md "AGENT-2: the oracle gap").
 */
export function resolvePage(declaration: PageDeclaration, sizeClasses: SizeClasses): PagePlan {
  const navPattern = navPatternFor(sizeClasses.widthClass, sizeClasses.heightClass);

  const { twoPaneIntent } = declaration;
  const showsBothPanes = twoPaneIntent !== undefined && sizeClasses.twoPaneCapable;
  const arrangement: Arrangement = showsBothPanes ? "two-pane" : "single-pane";

  // Only a declared twoPaneIntent can ever hide a region, and only when
  // the shell is not twoPaneCapable: a page with no twoPaneIntent (e.g.
  // tracker/board's summary+board) always shows every declared region,
  // stacked, regardless of size class (04-Pages-and-Resolver.md "Region
  // declaration").
  const hiddenRole =
    twoPaneIntent !== undefined && !sizeClasses.twoPaneCapable ? twoPaneIntent.secondary : null;

  // Array.prototype.sort is stable per ES2019+ (this project targets
  // ES2022, tsconfig.json), so two regions sharing a priority keep their
  // original declaration order rather than reordering nondeterministically.
  // PAGE-3 (decided 2026-08-09, see notes/TODO.md): declaration order IS
  // the semantic tie-break for the built scope. Revisit at the first page
  // with 3+ regions sharing a priority.
  const sorted = [...declaration.regions].sort((a, b) => a.priority - b.priority);

  const regions: RegionPlacement[] = sorted.map((region, order) => ({
    role: region.role,
    visible: region.role !== hiddenRole,
    order,
  }));

  return {
    page: declaration.page,
    arrangement,
    navPattern,
    regions,
  };
}
