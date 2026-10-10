// CT-only mount for src/apps/reader/ReaderPage. Renders the real page
// component directly: reader/article has no main.tsx hash route yet
// (parallel agents own that file, out of scope here), so PageHost still
// resolves against the shell's live size-class pair (useSizeClasses /
// classify) exactly like every other app page. A standalone Vite
// dev-server page, reached directly by tests/ct/apps/reader.spec.ts via
// page.goto, mirroring tests/ct/support/product-card/gallery.tsx's mount
// convention.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ReaderPage } from "../../../../src/apps/reader";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(
  <StrictMode>
    {/* data-gallery-ready: the CT test's one wait condition, set after
        React has committed, so assertions never race the first paint. */}
    <div data-gallery-ready="true">
      <ReaderPage />
    </div>
  </StrictMode>,
);
