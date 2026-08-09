// tracker/board (APP-2): items grouped by status into columns, a StatCard
// summary strip on top. Two regions, always shown together: no
// twoPaneIntent, matching resolver/PageDeclaration.ts's own header comment
// ("tracker/board's summary+board, always shown together") and the
// TRACKER_BOARD fixture tests/unit/resolver/test_resolvePage.test.ts
// already exercises. ZERO layout logic lives here: PageHost renders
// exactly resolvePage's plan, in the plan's own order; this file only
// declares the page and two region-render functions. Column arrangement
// (board.css) is a fixed page-level region arrangement, not a
// size-class-driven decision; adaptation to available width happens
// per-component, inside TrackerCard/StatCard's own container token, never
// here (build task: "arrangement comes from the resolver plan; component
// shape from container tokens").

import type { ReactElement } from "react";
import { PageHost, type PageRegionRenderers } from "../../../shell/PageHost";
import { StatCard } from "../../../components/stat-card";
import { TrackerCard } from "../../../components/tracker-card";
import {
  TRACKER_ITEMS,
  TRACKER_STATUSES,
  TRACKER_STATUS_LABELS,
  groupByStatus,
  summaryStats,
} from "../data";
import "./board.css";

// Declaration data lives in ../declarations.ts (CSS-free), re-exported
// here so runtime imports of this module keep working unchanged.
export { TRACKER_BOARD_PAGE } from "../declarations";
import { TRACKER_BOARD_PAGE } from "../declarations";

function renderSummary(): ReactElement {
  const stats = summaryStats(TRACKER_ITEMS);
  return (
    <div data-tracker-summary>
      {stats.map((stat) => (
        <StatCard key={stat.label} {...stat} />
      ))}
    </div>
  );
}

function renderBoard(): ReactElement {
  const grouped = groupByStatus(TRACKER_ITEMS);
  return (
    <div data-tracker-board>
      {TRACKER_STATUSES.map((status) => {
        const items = grouped.get(status) ?? [];
        return (
          <div key={status} data-tracker-column data-tracker-status={status}>
            <h2 data-tracker-column-heading>
              <span>{TRACKER_STATUS_LABELS[status]}</span>
              <span data-tracker-column-count>{items.length}</span>
            </h2>
            <div data-tracker-column-items>
              {items.map((item) => (
                <TrackerCard
                  key={item.id}
                  title={item.title}
                  status={item.status}
                  assignee={item.assignee}
                  points={item.points}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

const REGIONS: PageRegionRenderers = {
  summary: renderSummary,
  board: renderBoard,
};

export function TrackerBoardPage(): ReactElement {
  return (
    <div data-tracker-board-page>
      <PageHost declaration={TRACKER_BOARD_PAGE} regions={REGIONS} />
    </div>
  );
}

export default TrackerBoardPage;
