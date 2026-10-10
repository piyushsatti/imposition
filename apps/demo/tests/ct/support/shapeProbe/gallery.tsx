// CT-only mount for ShapeProbe. Reads `?width=` (em, default 40) for the
// stage's starting width; tests/ct/shape.spec.ts then mutates the stage's
// inline width directly to cross band boundaries. Never added to a build
// entry point: a standalone Vite dev-server page, reached directly by
// shape.spec.ts via page.goto. Mirrors the SHAPE-1 prototype's
// arm-b/probe/gallery.tsx mount convention.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ShapeProbe } from "./Probe";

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
        <ShapeProbe />
      </div>
    </div>
  </StrictMode>,
);
