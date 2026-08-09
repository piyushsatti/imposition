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

// Preset em widths the stage row renders at: one per ladder band (minimal,
// stacked, full) plus the exact boundary pair either side of the two
// thresholds both InboxCard and StatCard declare (18em minimal/stacked,
// 30em stacked/full: src/components/*/*.presentations.ts's
// INBOX_CARD_BANDS / STAT_CARD_BANDS). Mirrored here as literal values, not
// imported: same convention Workbench v1's PRESETS uses for viewport
// boundaries, and the identical WIDTH_EM table tests/ct/components.spec.ts
// already anchors on (belowStacked/atStacked/midStacked/belowFull/atFull,
// plus one deep in "full"). The "just below" entries step back 0.0625em (1px
// at the default 16px root font-size), an off-by-one lives at a boundary,
// never a midpoint.
const LADDER_PRESET_WIDTHS_EM: readonly number[] = [17.9375, 18, 24, 29.9375, 30, 45];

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
