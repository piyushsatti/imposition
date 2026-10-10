// CT-only mount for src/components/chart-panel. Reads `?width=` (em,
// default 40) from the URL and renders ChartPanel uncontrolled (no `token`
// prop) inside a stage of that width, so useContainerToken measures the
// stage exactly like it would in the real app. Never added to a build
// entry point: a standalone Vite dev-server page, reached directly by
// tests/ct/chart-panel.spec.ts via page.goto, a dedicated mount kept
// separate from tests/ct/support/components/gallery.tsx (in-flight parallel
// work touches that shared file) but mirroring its mounting technique
// exactly, same as tests/ct/support/shapeProbe/gallery.tsx mirrors it for
// src/shape/useContainerToken.ts.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ChartPanel, SAMPLE_CHART_PANEL } from "../../../../src/components/chart-panel";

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
      <div data-component-stage style={{ width: `${stageWidthEm}em` }}>
        <ChartPanel {...SAMPLE_CHART_PANEL} />
      </div>
    </div>
  </StrictMode>,
);
