// SHAPE-1 arm A authoring probe: StatCardA (AGENT-1, CRITERIA.md,
// 03-Shape.md). A stat tile (big number, label, trend), authored against
// arm A's mechanism the same way ../InboxCardA.tsx is: presentation is
// selected entirely by CSS (`@container` rules in statcard-a.css), this
// component renders one DOM shape, always, and lets the container query
// pick what's visible. Same ladder bands as InboxCard (CRITERIA.md "Shared
// demo component": full >= 30em, stacked 18em-30em, minimal < 18em), per
// this probe's brief: a 3-step ladder at the same bands.
//
// The wrapper carries `container-type: inline-size`; the card is a child
// of the wrapper, never the container itself, same self-query constraint
// InboxCardA documents (spike Q2: a container cannot query itself).
import type { ReactElement } from "react";
import type { StatCardProps } from "./StatCard.contract";
import "./statcard-a.css";

const TREND_GLYPH: Record<StatCardProps["trend"]["direction"], string> = {
  up: "↑",
  down: "↓",
  flat: "→",
};

export function StatCardA(props: StatCardProps): ReactElement {
  const { label, value, trend } = props;

  return (
    <div data-sc-a-wrapper>
      <article data-sc-a-card data-trend-direction={trend.direction}>
        <span data-sc-a-label>{label}</span>
        <span data-sc-a-value>{value}</span>
        <span data-sc-a-trend>
          <span data-sc-a-trend-glyph>{TREND_GLYPH[trend.direction]}</span>
          <span data-sc-a-trend-delta>{trend.delta}</span>
        </span>
      </article>
    </div>
  );
}
