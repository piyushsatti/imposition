// Test-only mount for StatCardA (AGENT-1 probe). Reads `?width=` (em,
// default 40) from the URL and renders StatCardA inside a definite-width
// stage, same pattern as ../gallery.tsx. Never imported by src/main.tsx or
// App.tsx: this is a standalone Vite dev-server entry, reached directly by
// tests/ct/prototypes/probe-statcard-a.spec.ts via page.goto.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { StatCardA } from "./StatCardA";
import { SAMPLE_STAT_CARD } from "./StatCard.contract";

const params = new URLSearchParams(window.location.search);
const stageWidthEm = Number(params.get("width") ?? "40");

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(
  <StrictMode>
    {/* data-gallery-ready: the CT test's one wait condition, same
        convention as ../gallery.tsx, set after React has committed so
        assertions never race the first paint. */}
    <div data-gallery-ready="true" style={{ width: `${stageWidthEm}em` }}>
      <StatCardA {...SAMPLE_STAT_CARD} />
    </div>
  </StrictMode>,
);
