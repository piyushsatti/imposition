// Public surface of the tracker demo app (APP-2). A consumer (main.tsx's
// hash router) imports from here, never reaches into ./pages/BoardPage.tsx,
// ./pages/TablePage.tsx, or ./data.ts directly, same convention as
// src/apps/notes/index.ts.

export { TrackerBoardPage, TRACKER_BOARD_PAGE } from "./pages/BoardPage";
export { TrackerTablePage, TRACKER_TABLE_PAGE } from "./pages/TablePage";
export {
  TRACKER_ITEMS,
  TRACKER_STATUSES,
  TRACKER_STATUS_LABELS,
  groupByStatus,
  summaryStats,
  type TrackerItem,
  type TrackerSummaryStat,
} from "./data";
