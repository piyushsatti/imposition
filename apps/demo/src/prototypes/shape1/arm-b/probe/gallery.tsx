// Authoring probe (arm B): test-only mount for StatCardB's uncontrolled
// (measured) mode, so the CT test can resize the stage live and observe
// real ResizeObserver bucketing, mirrors arm-b/gallery.tsx's role but
// mounts a single fixed fixture rather than reading `?fixture=`, since
// this probe's CT test only needs one sizing context (a plain definite-
// sized stage) to prove live bucketing, not the C1 zero-width sweep's
// three hazard contexts. Reads `?width=` (em, default 40) for the stage's
// starting width; the test then mutates the stage's inline width directly
// to cross ladder boundaries. Never imported by src/main.tsx or App.tsx:
// a standalone Vite dev-server entry, reached directly by
// tests/ct/prototypes/statCardB-probe.spec.ts via page.goto.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { StatCardB } from "./StatCardB";
import { SAMPLE_STAT_CARD } from "./StatCard.contract";

const params = new URLSearchParams(window.location.search);
const stageWidthEm = Number(params.get("width") ?? "40");

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(
  <StrictMode>
    {/* data-gallery-ready: the CT test's one wait condition, set after
        React has committed, so assertions never race the first paint. */}
    <div data-gallery-ready="true">
      <div data-probe-stage style={{ width: `${stageWidthEm}em` }}>
        <StatCardB {...SAMPLE_STAT_CARD} />
      </div>
    </div>
  </StrictMode>,
);
