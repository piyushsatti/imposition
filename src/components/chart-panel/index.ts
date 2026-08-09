// Public surface of the ChartPanel component. A consumer imports from here,
// never reaches into ./ChartPanel.tsx, ./ChartPanel.presentations.ts, or
// ./ChartPanel.contract.ts directly, so this file is the one place the
// surface is reviewed when it changes (same convention as
// src/components/stat-card/index.ts).

export { ChartPanel, type ChartPanelComponentProps } from "./ChartPanel";
export {
  CHART_PANEL_BANDS,
  CHART_PANEL_PRESENTATIONS,
  type ChartPanelLayout,
  type ChartPanelPresentationDeclaration,
} from "./ChartPanel.presentations";
export {
  CHART_PANEL_FIELDS,
  SAMPLE_CHART_PANEL,
  type ChartPanelFieldRole,
  type ChartPanelFieldSpec,
  type ChartPanelPresentation,
  type ChartPanelPriority,
  type ChartPanelProps,
  type ChartPanelSeriesEntry,
} from "./ChartPanel.contract";
