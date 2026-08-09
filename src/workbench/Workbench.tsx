// Workbench shell (07-Showcase.md). Owns [data-workbench-root] and the view
// nav; the three views themselves (v1 allocation, v2 ladder, v3 resolver)
// live in AllocationView.tsx / LadderView.tsx / ResolverView.tsx. Navigation
// between views is internal React state, not a hash sub-route: main.tsx's
// Root() only special-cases the exact "#/workbench" hash, so a
// "#/workbench/ladder" URL would fall through to the app shell instead
// (same class of bug the shell nav's own "#workbench" vs "#/workbench"
// review finding caught, 2026-08-09; see shell/AppShell.tsx's ShellNav
// comment). Switching views inside the workbench never touches the URL, so
// that mismatch cannot recur here.

import { useState, type ReactElement } from "react";
import AllocationView from "./AllocationView";
import LadderView from "./LadderView";
import ResolverView from "./ResolverView";
import "./workbench.css";

type WorkbenchView = "allocation" | "ladder" | "resolver";

const WORKBENCH_VIEWS: readonly { id: WorkbenchView; label: string }[] = [
  { id: "allocation", label: "Allocation" },
  { id: "ladder", label: "Ladder" },
  { id: "resolver", label: "Resolver" },
];

function Workbench(): ReactElement {
  const [view, setView] = useState<WorkbenchView>("allocation");

  return (
    <div data-workbench-root data-workbench-view={view}>
      <nav data-workbench-view-nav aria-label="Workbench view">
        {WORKBENCH_VIEWS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-workbench-view-tab
            data-view={tab.id}
            aria-pressed={tab.id === view}
            onClick={() => setView(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {view === "allocation" ? (
        <AllocationView />
      ) : view === "ladder" ? (
        <LadderView />
      ) : (
        <ResolverView />
      )}
    </div>
  );
}

export default Workbench;
