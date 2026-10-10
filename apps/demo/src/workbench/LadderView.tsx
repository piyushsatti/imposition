// Workbench v2 view (07-Showcase.md v2, 03-Shape.md "Degradation ladders").
// Mounts a real, uncontrolled component (no `token` prop, so it measures
// itself the normal way via useContainerToken) inside a row of stages, each
// stage a definite-width em box (containment rule, 03-Shape.md: "size
// comes from the parent... safe"). Nothing here recomputes bucketToken or
// a band table: the live presentation shown per stage is read straight off
// the mounted component's own `data-presentation` attribute, the same
// "read the app's own output, never re-derive it" rule AllocationView's
// overlay already follows for the classifier (07-Showcase R1/R2). Purely
// display: SHELL-3, the workbench never writes anything back into the app.

import {
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type RefObject,
} from "react";
import { InboxCard, SAMPLE_INBOX_CARD } from "../components/inbox-card";
import { StatCard, SAMPLE_STAT_CARD } from "../components/stat-card";
import { STANDARD_BANDS, type Band } from "imposition";

// Small, local, hardcoded component list ("workbench v2, hardcoding the
// two components is fine" per the build task). A future version may read
// this from a shared component catalog; until one exists this is not a
// second source of truth for anything, just a picker's option list.
type LadderComponentId = "inbox-card" | "stat-card";

const LADDER_COMPONENTS: Record<LadderComponentId, { label: string; render: () => ReactElement }> = {
  "inbox-card": {
    label: "InboxCard",
    render: () => <InboxCard {...SAMPLE_INBOX_CARD} />,
  },
  "stat-card": {
    label: "StatCard",
    render: () => <StatCard {...SAMPLE_STAT_CARD} />,
  },
};

const LADDER_COMPONENT_IDS: readonly LadderComponentId[] = ["inbox-card", "stat-card"];

// One pixel, expressed in em at the default 16px root font-size: the "just
// below a boundary" step, so an off-by-one always lives at a boundary,
// never a midpoint (same convention the identical WIDTH_EM table in
// tests/ct/components.spec.ts anchors on).
const BOUNDARY_EPSILON_EM = 0.0625;

// Wide preset beyond the top threshold, expressed as a multiplier so it
// scales with whatever the top band's minEm happens to be, rather than a
// second hardcoded width.
const WIDE_PRESET_MULTIPLIER = 1.5;

// Derives the ladder's preset em widths from a band table instead of
// hand-mirroring them (memory/workflow_pending_cleanup.md, 2026-08-09
// entry: this literal used to drift from InboxCard/StatCard's own
// INBOX_CARD_BANDS / STAT_CARD_BANDS). For each threshold, ascending,
// emits the boundary just-below it and the boundary exactly at it; between
// two consecutive thresholds it also emits their mid-band width; after the
// last (topmost) threshold it emits one wide preset. `bands`' own catch-all
// entry (the narrowest, minEm 0) is never a boundary to probe, so it is
// dropped before deriving thresholds.
function derivePresetWidthsEm(bands: readonly Band[]): readonly number[] {
  const thresholds = bands
    .map((band) => band.minEm)
    .filter((minEm) => minEm > 0)
    .sort((a, b) => a - b);

  const widths: number[] = [];
  thresholds.forEach((threshold, index) => {
    widths.push(threshold - BOUNDARY_EPSILON_EM, threshold);
    const next = thresholds[index + 1];
    if (next !== undefined) {
      widths.push((threshold + next) / 2);
    }
  });

  const top = thresholds[thresholds.length - 1];
  if (top !== undefined) {
    widths.push(top * WIDE_PRESET_MULTIPLIER);
  }

  return widths;
}

// Preset em widths the stage row renders at: one per ladder band (minimal,
// stacked, full) plus the exact boundary pair either side of every
// threshold, derived from src/shape's shared STANDARD_BANDS (the same
// table InboxCard.presentations.ts / StatCard.presentations.ts re-export as
// INBOX_CARD_BANDS / STAT_CARD_BANDS), so this preset list cannot silently
// desync from the components it stages.
const LADDER_PRESET_WIDTHS_EM: readonly number[] = derivePresetWidthsEm(STANDARD_BANDS);

// Reads the live token straight off the mounted component's own
// data-presentation attribute. useContainerToken commits its first real
// measurement synchronously in a layout effect, before paint (03-Shape.md
// INFO-4 mitigation), and child effects run before parent effects, so this
// component's own layout effect already sees the settled value on mount;
// the MutationObserver is a safety net (StrictMode's double-invoke, a
// future resize), not the primary read path.
function useLiveToken(containerRef: RefObject<HTMLDivElement | null>): string | null {
  const [token, setToken] = useState<string | null>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const readToken = (): void => {
      const el = container.querySelector<HTMLElement>("[data-presentation]");
      setToken(el?.getAttribute("data-presentation") ?? null);
    };

    readToken();

    const observer = new MutationObserver(readToken);
    observer.observe(container, {
      attributes: true,
      attributeFilter: ["data-presentation"],
      subtree: true,
    });

    return () => observer.disconnect();
  }, [containerRef]);

  return token;
}

function LadderStage({
  widthEm,
  children,
}: {
  widthEm: number;
  children: ReactElement;
}): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useLiveToken(containerRef);

  return (
    <div data-ladder-stage data-width-em={widthEm}>
      <div data-ladder-stage-header>
        <span data-ladder-stage-width>{widthEm}em</span>
        <span data-ladder-stage-token data-token={token ?? ""}>
          {token ?? "measuring..."}
        </span>
      </div>
      {/* Definite width from the parent (containment rule, 03-Shape.md):
          this box is the container InboxCard/StatCard's useContainerToken
          measures, exactly like a real allocation-resolved region would be. */}
      <div data-ladder-stage-box ref={containerRef} style={{ width: `${widthEm}em` }}>
        {children}
      </div>
    </div>
  );
}

function LadderView(): ReactElement {
  const [componentId, setComponentId] = useState<LadderComponentId>("inbox-card");
  const entry = LADDER_COMPONENTS[componentId];

  return (
    <div data-ladder-root>
      <div data-workbench-controls>
        <span data-ladder-controls-label>Component</span>
        <div data-ladder-component-picker>
          {LADDER_COMPONENT_IDS.map((id) => (
            <button
              key={id}
              type="button"
              data-ladder-component-option
              data-component={id}
              aria-pressed={id === componentId}
              onClick={() => setComponentId(id)}
            >
              {LADDER_COMPONENTS[id].label}
            </button>
          ))}
        </div>
      </div>

      <div data-ladder-stages>
        {LADDER_PRESET_WIDTHS_EM.map((widthEm) => (
          // key by width, not index: each stage mounts its own component
          // instance, so React must never reuse one stage's DOM/state for
          // another width when the component picker changes.
          <LadderStage key={widthEm} widthEm={widthEm}>
            {entry.render()}
          </LadderStage>
        ))}
      </div>
    </div>
  );
}

export default LadderView;
