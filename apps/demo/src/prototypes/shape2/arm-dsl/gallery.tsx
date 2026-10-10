// SHAPE-2 arm dsl: manual/dev gallery, not a build entry point (mirrors
// SHAPE-1's src/prototypes/shape1/arm-b/gallery.tsx precedent). Reads
// ?width= (em, default 40) from the URL and renders InboxCardDsl inside a
// stage of that width, letting a human resize by editing the query string.
// Never imported by src/main.tsx or App.tsx.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { InboxCardDsl } from "./InboxCardDsl";
import { SAMPLE_INBOX_CARD } from "../../shape1/shared/InboxCard.contract";

const params = new URLSearchParams(window.location.search);
const stageWidthEm = Number(params.get("width") ?? "40");

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(
  <StrictMode>
    {/* data-gallery-ready: set after React has committed, so any future CT
        assertion never races the first paint (same convention as arm-b's
        gallery.tsx). */}
    <div data-gallery-ready="true" style={{ width: `${stageWidthEm}em` }}>
      <InboxCardDsl {...SAMPLE_INBOX_CARD} />
    </div>
  </StrictMode>,
);
