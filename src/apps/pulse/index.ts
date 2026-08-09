// Public surface of the pulse demo app (APP-2). A consumer (main.tsx's
// hash router) imports from here, never reaches into ./PulsePage.tsx or
// ./data.ts directly, same convention as src/apps/notes/index.ts and
// src/apps/tracker/index.ts.

export { PulsePage, PULSE_DASHBOARD_PAGE } from "./PulsePage";
export {
  PULSE_ACTIVITY,
  PULSE_CHART,
  PULSE_KPIS,
  type PulseActivityEntry,
  type PulseChartSeriesEntry,
  type PulseKpi,
} from "./data";
