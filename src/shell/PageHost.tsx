// PageHost (04-Pages-and-Resolver.md, PAGE-1: "reference-app pages render
// through the resolver with no page-local media query", Phase 5 exit).
// This is the one place a resolvePage() plan becomes DOM: it takes a
// PageDeclaration plus one render function per declared region role, calls
// resolvePage with the shell's live size-class pair (useSizeClasses,
// 02-Allocation.md), and renders exactly the regions the plan marks
// visible, in the plan's own order. No page ever computes arrangement
// itself, and no page-local breakpoint or viewport media query exists
// anywhere in this file (05-Verification check:responsive gate).
//
// AppShell.tsx's nav (ShellNav, data-nav-pattern, data-width-class, etc.)
// is untouched by this module: PageHost is a standalone renderer a route
// mounts, not a replacement for the shell chrome
// (04-Pages-and-Resolver.md "Resolver output is the sole source of region
// visibility and order", Obligations table).

import type { ReactElement } from "react";
import { resolvePage, type PageDeclaration } from "../resolver";
import { useSizeClasses } from "./useSizeClasses";
import "./pageHost.css";

/**
 * One render function per region role declared on the page
 * (PageDeclaration.regions[].role). A role with no matching entry here is
 * a well-typed but wrong declaration, a mismatched region name: catching
 * that class of error is AGENT-2, open, not this component's job
 * (04-Pages-and-Resolver.md "AGENT-2: the oracle gap"). PageHost does not
 * validate the match at runtime; it renders nothing for that region
 * rather than throwing, the same "total, never throws" contract
 * resolvePage itself keeps for a malformed declaration.
 */
export type PageRegionRenderers = Readonly<Record<string, () => ReactElement>>;

export interface PageHostProps {
  readonly declaration: PageDeclaration;
  readonly regions: PageRegionRenderers;
}

/**
 * Renders one PageDeclaration through the resolver, at the shell's current
 * size-class pair. Two-pane and single-pane arrangements both render
 * through the same region loop below; only the wrapper's
 * `data-page-arrangement` attribute (and pageHost.css, which reads it)
 * differ, never the region-selection logic, which lives entirely in
 * resolvePage (04-Pages-and-Resolver.md "Resolver contract").
 *
 * `plan.regions` arrives from resolvePage already sorted ascending by
 * `order` (resolvePage.ts: `sorted.map((region, order) => ...)`), so this
 * component never re-sorts; it only filters to `visible` and maps.
 */
export function PageHost({ declaration, regions }: PageHostProps): ReactElement {
  const sizeClasses = useSizeClasses();
  const plan = resolvePage(declaration, sizeClasses);

  return (
    <div
      data-page-host
      data-page={plan.page}
      data-page-arrangement={plan.arrangement}
      data-nav-pattern={plan.navPattern}
    >
      {plan.regions
        .filter((region) => region.visible)
        .map((region) => {
          const render = regions[region.role];
          return (
            <div
              key={region.role}
              data-page-region={region.role}
              data-page-order={region.order}
            >
              {render ? render() : null}
            </div>
          );
        })}
    </div>
  );
}
