// SHAPE-2 arm-cond gallery: mount page for InboxCardCond, mirrors
// ../../shape1/arm-b/probe/gallery.tsx's pattern (single resizable stage,
// uncontrolled/measured mode, `data-gallery-ready` set after commit so a
// driving test never races the first paint). Adds one controlled
// reference card per band, since this is a manual/visual gallery rather
// than a CT probe with a single sizing context: all three presentations
// are visible without resizing anything. Reads `?width=` (em, default 40)
// for the resizable stage's starting width.
//
// Never imported by src/main.tsx or App.tsx: a standalone Vite dev-server
// entry, for manual/visual inspection only, never added to a build entry
// point, so it never ships.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { InboxCardCond } from "./InboxCardCond";
import { SAMPLE_INBOX_CARD } from "../../shape1/shared/InboxCard.contract";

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
      <section>
        <h2>Resizable (measured, useContainerToken)</h2>
        <div
          data-probe-stage
          style={{ width: `${stageWidthEm}em`, resize: "horizontal", overflow: "auto" }}
        >
          <InboxCardCond {...SAMPLE_INBOX_CARD} />
        </div>
      </section>
      <section>
        <h2>Controlled reference, one per band</h2>
        <div style={{ width: "32em" }}>
          <InboxCardCond token="full" {...SAMPLE_INBOX_CARD} />
        </div>
        <div style={{ width: "20em" }}>
          <InboxCardCond token="stacked" {...SAMPLE_INBOX_CARD} />
        </div>
        <div style={{ width: "12em" }}>
          <InboxCardCond token="minimal" {...SAMPLE_INBOX_CARD} />
        </div>
      </section>
    </div>
  </StrictMode>,
);
