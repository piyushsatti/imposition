// pulse/dashboard (APP-2): a KPI strip, a chart panel, and a recent-activity
// list, always shown together. Three regions, no twoPaneIntent, the same
// "always shown together" shape as tracker/board's summary+board
// (../tracker/pages/BoardPage.tsx) and its own header comment
// (../../resolver/PageDeclaration.ts). ZERO layout arrangement logic lives
// here: PageHost renders exactly resolvePage's plan, in the plan's own
// order; this file only declares the page and three region-render
// functions. Region arrangement (pulsePage.css) is a fixed page-level
// layout, not a size-class-driven decision; adaptation to available width
// happens per-component, inside StatCard/ChartPanel's own container token,
// never here (same "arrangement from the resolver plan; component shape
// from container tokens" split tracker/board's header comment states).

import type { ReactElement } from "react";
import { PageHost, type PageRegionRenderers } from "../../shell/PageHost";
import { StatCard } from "../../components/stat-card";
import { ChartPanel } from "../../components/chart-panel";
import { PULSE_ACTIVITY, PULSE_CHART, PULSE_KPIS } from "./data";
import "./pulsePage.css";

// Declaration data lives in ./declarations.ts (CSS-free), re-exported here
// so runtime imports of this module keep working unchanged.
export { PULSE_DASHBOARD_PAGE } from "./declarations";
import { PULSE_DASHBOARD_PAGE } from "./declarations";

function renderKpis(): ReactElement {
  return (
    <div data-pulse-kpis>
      {PULSE_KPIS.map((kpi) => (
        // No `token` prop: each instance measures its own box via
        // useContainerToken, the same uncontrolled path StatCard takes in
        // real (non-gallery) usage (tracker/board's own renderSummary).
        <StatCard key={kpi.label} label={kpi.label} value={kpi.value} trend={kpi.trend} delta={kpi.delta} />
      ))}
    </div>
  );
}

function renderChart(): ReactElement {
  return (
    <div data-pulse-chart>
      {/* Uncontrolled, same as ChartPanel's own real usage: no `token`
          prop, it measures its own box. */}
      <ChartPanel title={PULSE_CHART.title} series={PULSE_CHART.series} unit={PULSE_CHART.unit} />
    </div>
  );
}

function renderActivity(): ReactElement {
  return (
    <ul data-pulse-activity>
      {PULSE_ACTIVITY.map((entry) => (
        <li key={entry.id} data-pulse-activity-item>
          <span data-pulse-activity-field="actor">{entry.actor}</span>
          <span data-pulse-activity-field="action">{entry.action}</span>
          <span data-pulse-activity-field="time">{entry.time}</span>
        </li>
      ))}
    </ul>
  );
}

const REGIONS: PageRegionRenderers = {
  kpis: renderKpis,
  chart: renderChart,
  activity: renderActivity,
};

export function PulsePage(): ReactElement {
  return (
    <div data-pulse-page>
      <PageHost declaration={PULSE_DASHBOARD_PAGE} regions={REGIONS} />
    </div>
  );
}

export default PulsePage;
