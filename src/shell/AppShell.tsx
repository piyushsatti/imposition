// App-wide nav shell (SHELL-2, 02-Allocation.md). Reads the window size
// classes exactly once, here, and publishes the allocation decision as data
// attributes on the shell root: components never read the window
// themselves (02-Allocation.md R5), and the attributes are the
// CT-testable structural surface (07-Showcase.md).

import type { ReactElement } from "react";
import { navPatternFor, type NavPattern } from "./classify";
import { useSizeClasses } from "./useSizeClasses";
import "./shell.css";

interface NavDestination {
  id: string;
  label: string;
}

// Placeholder destinations; nav is dumb chrome, not a router.
const NAV_DESTINATIONS: readonly NavDestination[] = [
  { id: "home", label: "Home" },
  { id: "workbench", label: "Workbench" },
  { id: "mail", label: "Mail" },
  { id: "notes", label: "Notes" },
  { id: "tracker-board", label: "Tracker Board" },
  { id: "tracker-table", label: "Tracker Table" },
];

// href must match main.tsx's Root() route match exactly, not just
// `#${dest.id}`: a nav href of "#workbench" silently failed to route
// (review finding, 2026-08-09, regression-tested in tests/ct/shell.spec.ts
// "clicking the Workbench nav item routes to the workbench"). This map is
// the one place a destination id's real route lives; every id absent here
// falls back to the plain `#${id}` guess. Keep it in sync with main.tsx's
// Root() by hand until a shared route vocabulary is introduced (Design
// Gate: naming that contract is a human decision, not an inline fix).
const ROUTE_HREF: Readonly<Record<string, string>> = {
  workbench: "#/workbench",
  mail: "#/mail/inbox",
  notes: "#/notes/list",
  "tracker-board": "#/tracker/board",
  "tracker-table": "#/tracker/table",
};

function ShellNav({ pattern }: { pattern: NavPattern }): ReactElement {
  return (
    <nav data-shell-nav data-nav-pattern={pattern} aria-label="Primary">
      {NAV_DESTINATIONS.map((dest) => (
        <a key={dest.id} data-nav-item href={ROUTE_HREF[dest.id] ?? `#${dest.id}`}>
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
