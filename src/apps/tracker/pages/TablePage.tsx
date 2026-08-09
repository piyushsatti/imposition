// tracker/table (APP-2): the same TRACKER_ITEMS as a dense semantic table,
// a different system consuming the same data and vocabulary as
// tracker/board (build task). Single region, no twoPaneIntent: a
// one-region page is always single-pane regardless of size class
// (tests/unit/resolver/test_resolvePage.test.ts "one region is always
// visible, order 0, single-pane even when twoPaneCapable"). Plain <table>
// markup with em sizing, not a TrackerCard instance per row: the build
// task leaves table-row presentation to the page author's call, and a
// semantic table is the simpler, equally-valid choice here
// (04-Pages-and-Resolver.md "Region declaration" only requires the
// resolver decide arrangement, never the row markup inside a region), so
// no new bespoke shape logic lives here either.

import type { ReactElement } from "react";
import { PageHost, type PageRegionRenderers } from "../../../shell/PageHost";
import { TRACKER_ITEMS, TRACKER_STATUS_LABELS } from "../data";
import "./table.css";

// Declaration data lives in ../declarations.ts (CSS-free), re-exported
// here so runtime imports of this module keep working unchanged.
export { TRACKER_TABLE_PAGE } from "../declarations";
import { TRACKER_TABLE_PAGE } from "../declarations";

function renderTable(): ReactElement {
  return (
    <table data-tracker-table>
      <thead>
        <tr>
          <th scope="col">Title</th>
          <th scope="col">Status</th>
          <th scope="col">Assignee</th>
          <th scope="col">Points</th>
        </tr>
      </thead>
      <tbody>
        {TRACKER_ITEMS.map((item) => (
          <tr key={item.id} data-tracker-row data-tracker-status={item.status}>
            <td data-tracker-cell="title">{item.title}</td>
            <td data-tracker-cell="status">{TRACKER_STATUS_LABELS[item.status]}</td>
            <td data-tracker-cell="assignee">{item.assignee}</td>
            <td data-tracker-cell="points">{item.points}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const REGIONS: PageRegionRenderers = {
  table: renderTable,
};

export function TrackerTablePage(): ReactElement {
  return (
    <div data-tracker-table-page>
      <PageHost declaration={TRACKER_TABLE_PAGE} regions={REGIONS} />
    </div>
  );
}

export default TrackerTablePage;
