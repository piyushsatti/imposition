// ChartPanel: the third real SHAPE-2 component (03-Shape.md, SHAPE-1 arm B
// mechanism, SHAPE-2 declarative-DSL presentation style). Same generic
// renderer shape as StatCard.tsx: one function (renderFromDeclaration)
// walks CHART_PANEL_PRESENTATIONS and produces DOM, the same code path for
// all three bands, never naming a band. Adding a fourth band never touches
// this file, only ChartPanel.presentations.ts needs a fourth entry.
//
// Two code paths, deliberately: the `token` prop, when present,
// short-circuits before any hook runs, so ChartPanel({ token: "stacked",
// ...data }) is callable directly with zero hooks (jsdom/gallery
// deterministic-mount requirement: same pattern StatCard.tsx uses).
//
// Imports useContainerToken from src/shape's index, never from
// src/shape/useContainerToken.ts directly, per that file's own header
// comment.

import { useRef, type ReactElement, type RefObject } from "react";
import { useContainerToken } from "imposition/react";
import { CHART_PANEL_BANDS, CHART_PANEL_PRESENTATIONS } from "./ChartPanel.presentations";
import type { ChartPanelPresentationDeclaration } from "./ChartPanel.presentations";
import { CHART_PANEL_FIELDS, type ChartPanelPresentation, type ChartPanelProps } from "./ChartPanel.contract";
import "./chartPanel.css";

export interface ChartPanelComponentProps extends ChartPanelProps {
  /** Explicit token: bypasses measurement entirely (controlled mode), the
   * path tests/gallery/workbench call directly for deterministic mounting.
   * Omit to let the component measure its own box via useContainerToken
   * (normal, uncontrolled mode). */
  token?: ChartPanelPresentation;
}

// Bar width is layout-proportional data, a percentage of the series' own
// max value, never a viewport conditional: the same number renders
// identically at every stage width, only the ladder band decides whether
// the bar row (and its legend) render at all.
function widthPercent(value: number, max: number): number {
  if (max <= 0) {
    return 0;
  }
  return Math.min(100, Math.max(0, (value / max) * 100));
}

function sumValues(series: ChartPanelProps["series"]): number {
  return series.reduce((total, entry) => total + entry.value, 0);
}

// The one generic renderer every band's declaration goes through. Reads
// only `declaration.layout`/`showLegend`/`showTotal`, never `token`, to
// decide what to render; `token` only labels the root element for
// tests/CSS/debugging.
function renderFromDeclaration(
  token: ChartPanelPresentation,
  declaration: ChartPanelPresentationDeclaration,
  data: ChartPanelProps,
  ref?: RefObject<HTMLDivElement | null>,
): ReactElement {
  const maxValue = Math.max(0, ...data.series.map((entry) => entry.value));
  const titleRole = CHART_PANEL_FIELDS.title.role;
  const unitRole = CHART_PANEL_FIELDS.unit.role;

  return (
    <div
      ref={ref}
      data-chart-panel
      data-presentation={token}
      data-layout={declaration.layout}
    >
      <div data-chart-field="title" data-chart-role={titleRole}>
        {data.title}
      </div>
      {declaration.showTotal ? (
        <div data-chart-total-row>
          <span data-chart-field="total" data-chart-role="total">
            {sumValues(data.series)}
          </span>
          <span data-chart-field="unit" data-chart-role={unitRole}>
            {data.unit}
          </span>
        </div>
      ) : (
        <div data-chart-bars>
          {data.series.map((entry) => (
            <div key={entry.label} data-chart-bar-row>
              <div data-chart-bar-track>
                <div data-chart-bar-fill style={{ width: `${widthPercent(entry.value, maxValue)}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
      {declaration.showLegend ? (
        <div data-chart-legend>
          {data.series.map((entry) => (
            <div key={entry.label} data-chart-legend-item>
              <span data-chart-legend-label>{entry.label}</span>
              <span data-chart-legend-value>{entry.value}</span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function ChartPanelMeasured(data: ChartPanelProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useContainerToken(containerRef, CHART_PANEL_BANDS);

  // src/shape's useContainerToken returns null for exactly the one render
  // pass between mount and its layout effect (03-Shape.md INFO-4
  // mitigation): never guess a band for that pass, render an unstyled,
  // still-measurable placeholder instead. The ref must stay attached to
  // the very element being measured or the layout effect has nothing to
  // read.
  if (token === null) {
    return <div ref={containerRef} data-chart-panel data-presentation="unmeasured" />;
  }
  return renderFromDeclaration(token, CHART_PANEL_PRESENTATIONS[token], data, containerRef);
}

export function ChartPanel(props: ChartPanelComponentProps): ReactElement {
  const { token, ...data } = props;
  if (token !== undefined) {
    return renderFromDeclaration(token, CHART_PANEL_PRESENTATIONS[token], data);
  }
  return <ChartPanelMeasured {...data} />;
}
