// CT-only mount for src/apps/shelf's ShelfPage. Renders the real page at
// full viewport (no stage/width param: PageHost/resolvePage read the
// shell's live size-class pair off window.innerWidth/innerHeight via
// useSizeClasses, not a container width), so tests/ct/apps/shelf.spec.ts
// drives arrangement purely with page.setViewportSize, the same technique
// tests/ct/pagehost.spec.ts uses against "#/pagehost-demo". Never added to
// a build entry point: a standalone Vite dev-server page, reached directly
// by the spec via page.goto, mirroring tests/ct/support/product-card/
// gallery.tsx's mount convention.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ShelfPage } from "../../../../src/apps/shelf";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(
  <StrictMode>
    {/* data-gallery-ready: the CT test's one wait condition, set after
        React has committed, so assertions never race the first paint. */}
    <div data-gallery-ready="true">
      <ShelfPage />
    </div>
  </StrictMode>,
);
