// ChartPanel content contract (03-Shape.md "Presentation sets are content
// contracts": Table contract, ordered fields, each with a role and a
// priority). A chart panel is a different content shape from StatCard's
// single measure or InboxCard's list row: it carries a title plus an
// ordered series of label/value pairs, so this is its own contract, not a
// reuse of either, same self-contained-component precedent StatCard.contract.ts
// established.

export type ChartPanelFieldRole = "title" | "series" | "unit";

export type ChartPanelPriority = "p1" | "p2" | "p3";

export interface ChartPanelFieldSpec {
  role: ChartPanelFieldRole;
  priority: ChartPanelPriority;
}

// Field set + roles/priority, authored once. This states what the fields
// ARE; which fields survive at which ladder step is
// ChartPanel.presentations.ts's job, never duplicated here.
export const CHART_PANEL_FIELDS: Record<keyof ChartPanelProps, ChartPanelFieldSpec> = {
  title: { role: "title", priority: "p1" },
  series: { role: "series", priority: "p1" },
  unit: { role: "unit", priority: "p2" },
};

export interface ChartPanelSeriesEntry {
  label: string;
  value: number;
}

export interface ChartPanelProps {
  title: string;
  series: readonly ChartPanelSeriesEntry[];
  unit: string;
}

// Ladder presentation names, the shared vocabulary ChartPanel.presentations.ts
// declares against. Same three bands and thresholds as StatCard's and
// InboxCard's ladders (full >= 30em, stacked 18em-30em, minimal < 18em).
export type ChartPanelPresentation = "full" | "stacked" | "minimal";

// One canonical sample record, reused by the gallery/CT mount and by unit
// tests, so every band is proven against identical content.
export const SAMPLE_CHART_PANEL: ChartPanelProps = {
  title: "Weekly signups",
  unit: "signups",
  series: [
    { label: "Mon", value: 42 },
    { label: "Tue", value: 58 },
    { label: "Wed", value: 37 },
    { label: "Thu", value: 64 },
    { label: "Fri", value: 51 },
  ],
};
