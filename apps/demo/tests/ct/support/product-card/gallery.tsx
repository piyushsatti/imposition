// CT-only mount for src/components/product-card. Reads `?width=` (em,
// default 40) from the URL and renders ProductCard uncontrolled (no
// `token` prop), inside a stage of that width, so useContainerToken
// measures the stage exactly like it would in the real app. Never added
// to a build entry point: a standalone Vite dev-server page, reached
// directly by tests/ct/product-card.spec.ts via page.goto, mirroring
// tests/ct/support/components/gallery.tsx's mount convention.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ProductCard, SAMPLE_PRODUCT_CARD } from "../../../../src/components/product-card";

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
        <ProductCard {...SAMPLE_PRODUCT_CARD} />
      </div>
    </div>
  </StrictMode>,
);
