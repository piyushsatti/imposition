// CT-only mount for src/components/inbox-card and src/components/stat-card.
// Reads `?component=` (inbox-card|stat-card, default inbox-card) and
// `?width=` (em, default 40) from the URL and renders the matching
// component, uncontrolled (no `token` prop), inside a stage of that width,
// so useContainerToken measures the stage exactly like it would in the
// real app. Never added to a build entry point: a standalone Vite
// dev-server page, reached directly by tests/ct/components.spec.ts via
// page.goto, mirroring src/prototypes/shape1/arm-b/gallery.tsx's
// mount convention.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { InboxCard, SAMPLE_INBOX_CARD } from "../../../../src/components/inbox-card";
import { SAMPLE_STAT_CARD, StatCard } from "../../../../src/components/stat-card";

const params = new URLSearchParams(window.location.search);
const component = params.get("component") ?? "inbox-card";
const stageWidthEm = Number(params.get("width") ?? "40");

function GalleryComponent() {
  if (component === "stat-card") {
    return <StatCard {...SAMPLE_STAT_CARD} />;
  }
  return <InboxCard {...SAMPLE_INBOX_CARD} />;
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
      <div data-component-stage style={{ width: `${stageWidthEm}em` }}>
        <GalleryComponent />
      </div>
    </div>
  </StrictMode>,
);
