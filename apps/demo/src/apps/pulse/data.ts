// Static demo data for pulse/dashboard (APP-2: three thin demo apps sharing
// one component vocabulary). No API, no persistence, no fixtures shared
// with mail, notes, or tracker: enough distinct content to exercise the
// KPI strip, the chart panel, and the recent-activity list at every ladder
// band. Pure data only, no rendering and no layout decision lives here
// (build task: "ZERO layout logic in the app"; arrangement comes from the
// resolver plan, component shape from container tokens), same boundary as
// ../tracker/data.ts.

export interface PulseKpi {
  readonly label: string;
  readonly value: string;
  readonly trend: "up" | "down" | "flat";
  readonly delta: string;
}

// Four entries, fed straight into StatCard (../../components/stat-card),
// uncontrolled: same shape as StatCardProps, authored here rather than
// derived, since there is no underlying item list to summarize (contrast
// tracker/data.ts's summaryStats, which derives its four stats from
// TRACKER_ITEMS).
export const PULSE_KPIS: readonly PulseKpi[] = [
  { label: "Active users", value: "8,412", trend: "up", delta: "+4.6%" },
  { label: "Sessions today", value: "2,038", trend: "up", delta: "+1.2%" },
  { label: "Avg. session length", value: "6m 12s", trend: "flat", delta: "steady" },
  { label: "Error rate", value: "0.38%", trend: "down", delta: "-0.05pp" },
];

export interface PulseChartSeriesEntry {
  readonly label: string;
  readonly value: number;
}

// One ChartPanel record (../../components/chart-panel): a week of daily
// signups, the same shape ChartPanel.contract.ts's SAMPLE_CHART_PANEL uses,
// distinct content so this page never reuses the component's own sample
// fixture.
export const PULSE_CHART: {
  readonly title: string;
  readonly unit: string;
  readonly series: readonly PulseChartSeriesEntry[];
} = {
  title: "Daily active users",
  unit: "users",
  series: [
    { label: "Mon", value: 7180 },
    { label: "Tue", value: 7560 },
    { label: "Wed", value: 7910 },
    { label: "Thu", value: 8240 },
    { label: "Fri", value: 8412 },
    { label: "Sat", value: 6320 },
    { label: "Sun", value: 5980 },
  ],
};

export interface PulseActivityEntry {
  readonly id: string;
  readonly actor: string;
  readonly action: string;
  readonly time: string;
}

// Five rows, plain markup in PulsePage.tsx: no new laddered component for
// this region (build task: "plain, no new laddered component").
export const PULSE_ACTIVITY: readonly PulseActivityEntry[] = [
  { id: "act-1", actor: "Priya Natarajan", action: "deployed build 4821 to production", time: "2m ago" },
  { id: "act-2", actor: "Marcus Webb", action: "resolved the checkout latency alert", time: "18m ago" },
  { id: "act-3", actor: "Sana Iqbal", action: "opened a new A/B test: onboarding-v3", time: "41m ago" },
  { id: "act-4", actor: "Priya Natarajan", action: "updated the weekly retention dashboard", time: "1h ago" },
  { id: "act-5", actor: "Marcus Webb", action: "acknowledged the elevated error-rate page", time: "2h ago" },
];
