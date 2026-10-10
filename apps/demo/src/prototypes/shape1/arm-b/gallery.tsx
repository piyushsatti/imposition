// Test-only mount for arm B's fixtures (gallery.html). Reads `?fixture=`
// (plain|flex|grid|absolute, default plain) and `?width=` (em, default 40)
// from the URL and renders the matching fixture from fixtures.tsx. Mirrored
// arm A's gallery.tsx exactly; arm A was removed after the SHAPE-1
// decision (see ../DECISION.md and commit c5e3d8e). Never imported by
// src/main.tsx or App.tsx: this is a standalone Vite dev-server entry,
// reached directly by tests/ct/prototypes/arm-b.spec.ts via page.goto, the same way
// tests/ct/smoke.spec.ts reaches the real app through index.html.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  AbsoluteNoWidthFixture,
  DefaultFlexItemFixture,
  GridAutoFitFixture,
  PlainFixture,
} from "./fixtures";
import { SAMPLE_INBOX_CARD } from "../shared/InboxCard.contract";

const params = new URLSearchParams(window.location.search);
const fixture = params.get("fixture") ?? "plain";
const stageWidthEm = Number(params.get("width") ?? "40");

const fixtureProps = { card: SAMPLE_INBOX_CARD, stageWidthEm };

function GalleryFixture() {
  switch (fixture) {
    case "flex":
      return <DefaultFlexItemFixture {...fixtureProps} />;
    case "grid":
      return <GridAutoFitFixture {...fixtureProps} />;
    case "absolute":
      return <AbsoluteNoWidthFixture {...fixtureProps} />;
    default:
      return <PlainFixture {...fixtureProps} />;
  }
}

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(
  <StrictMode>
    {/* data-gallery-ready: the CT test's one wait condition, set after
        React has committed, so assertions never race the first paint. */}
    <div data-gallery-ready="true">
      <GalleryFixture />
    </div>
  </StrictMode>,
);
