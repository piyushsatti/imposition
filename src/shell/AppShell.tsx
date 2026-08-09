// App-wide nav shell (SHELL-2, 02-Allocation.md). Reads the window size
// classes exactly once, here, and publishes the allocation decision as data
// attributes on the shell root: components never read the window
// themselves (02-Allocation.md R5), and the attributes are the
// CT-testable structural surface (07-Showcase.md).

import type { ReactElement } from "react";
import type { HeightClass, WidthClass } from "./classify";
import { useSizeClasses } from "./useSizeClasses";
import "./shell.css";

type NavPattern = "bottom-bar" | "drawer" | "inline-row";

interface NavDestination {
  id: string;
  label: string;
}

// Placeholder destinations; nav is dumb chrome, not a router.
const NAV_DESTINATIONS: readonly NavDestination[] = [
  { id: "home", label: "Home" },
  { id: "workbench", label: "Workbench" },
];

// Navigation, decided once (02-Allocation.md "Navigation, decided once"):
// compact = bottom bar, medium = drawer, expanded = inline row, expanded
// vetoed by compact height = drawer. No page ever names a pattern itself.
function navPatternFor(widthClass: WidthClass, heightClass: HeightClass): NavPattern {
  switch (widthClass) {
    case "compact":
      return "bottom-bar";
    case "medium":
      return "drawer";
    case "expanded":
      return heightClass === "compact" ? "drawer" : "inline-row";
  }
}

function ShellNav({ pattern }: { pattern: NavPattern }): ReactElement {
  return (
    <nav data-shell-nav data-nav-pattern={pattern} aria-label="Primary">
      {NAV_DESTINATIONS.map((dest) => (
        // href must match main.tsx's Root() route match exactly (currently
        // the literal string "#/workbench"), not just `#${dest.id}`: a nav
        // href of "#workbench" silently fails to route (review finding,
        // 2026-08-09). Keep the two in sync by hand until a shared route
        // vocabulary is introduced (Design Gate: naming that contract is a
        // human decision, not an inline fix).
        <a
          key={dest.id}
          data-nav-item
          href={dest.id === "workbench" ? "#/workbench" : `#${dest.id}`}
        >
          {dest.label}
        </a>
      ))}
    </nav>
  );
}

export function AppShell(): ReactElement {
  // Read once, at the shell level; everything below consumes the
  // published attributes, never the hook itself (02-Allocation.md R5).
  const { widthClass, heightClass, twoPaneCapable } = useSizeClasses();
  // Derived once here, published on the root as `data-nav-pattern` (the
  // CT-testable surface) and passed down to ShellNav, never re-derived.
  const navPattern = navPatternFor(widthClass, heightClass);

  return (
    <div
      id="app"
      data-app-root
      data-width-class={widthClass}
      data-height-class={heightClass}
      data-two-pane={twoPaneCapable ? "true" : "false"}
      data-nav-pattern={navPattern}
    >
      <ShellNav pattern={navPattern} />
      <main data-shell-main>
        {/* Two-pane scaffold (02-Allocation.md, twoPaneCapable veto).
            Placeholder content only; real components arrive Phase 4. */}
        <div data-pane="list">List</div>
        {twoPaneCapable ? <div data-pane="detail">Detail</div> : null}
      </main>
    </div>
  );
}
