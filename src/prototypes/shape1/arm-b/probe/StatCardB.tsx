// Authoring probe (arm B): StatCardB, a second demo component beyond
// InboxCardB, same mechanism (token prop bypasses ResizeObserver
// measurement entirely) and the same three-step ladder from CRITERIA.md.
// Presentation is chosen in this file's plain JS switch (renderCard
// below), never in a stylesheet: same C2-style reachability contrast as
// InboxCardB.tsx.
//
// Two code paths, deliberately: the `token` prop, when present,
// short-circuits before any hook runs. Calling
// `StatCardB({ token: "stacked", ...SAMPLE_STAT_CARD })` as a plain
// function therefore executes zero hooks and returns a real element tree.

import { useRef, type ReactElement, type RefObject } from "react";
import type { StatCardPresentation, StatCardProps } from "./StatCard.contract";
import { useStatCardToken } from "./useStatCardToken";
import "./statCardB.css";

export interface StatCardBProps extends StatCardProps {
  /** Explicit token: bypasses measurement entirely (controlled mode), the
   * path the probe's unit test calls directly. Omit to let the component
   * measure its own box via ResizeObserver (arm B's normal mode). */
  token?: StatCardPresentation;
}

function renderCard(
  token: StatCardPresentation,
  data: StatCardProps,
  ref?: RefObject<HTMLDivElement | null>,
): ReactElement {
  const { label, value, delta, trend, updatedAt } = data;

  switch (token) {
    case "minimal":
      // minimal: label and value only, everything else dropped.
      return (
        <div ref={ref} data-stat-card data-presentation="minimal" data-trend={trend}>
          <span data-stat-label>{label}</span>
          <span data-stat-value>{value}</span>
        </div>
      );

    case "stacked":
      // stacked: line 1 label+value, line 2 delta+trend, updatedAt
      // dropped, no metadata column.
      return (
        <div ref={ref} data-stat-card data-presentation="stacked" data-trend={trend}>
          <div data-stat-row-primary>
            <span data-stat-label>{label}</span>
            <span data-stat-value>{value}</span>
          </div>
          <div data-stat-row-secondary>
            <span data-stat-delta>{delta}</span>
            <span data-stat-trend>{trend}</span>
          </div>
        </div>
      );

    case "full":
      // full: single row, metadata column (delta, trend, updatedAt)
      // alongside label/value.
      return (
        <div ref={ref} data-stat-card data-presentation="full" data-trend={trend}>
          <div data-stat-row-primary>
            <span data-stat-label>{label}</span>
            <span data-stat-value>{value}</span>
          </div>
          <div data-stat-row-secondary>
            <span data-stat-delta>{delta}</span>
            <span data-stat-trend>{trend}</span>
            <time data-stat-updated dateTime={updatedAt}>
              {updatedAt}
            </time>
          </div>
        </div>
      );
  }
}

function StatCardBMeasured(data: StatCardProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useStatCardToken(containerRef);
  return renderCard(token, data, containerRef);
}

export function StatCardB(props: StatCardBProps): ReactElement {
  const { token, ...data } = props;
  if (token !== undefined) {
    return renderCard(token, data);
  }
  return <StatCardBMeasured {...data} />;
}
