// VERIFY-1 gallery: renders every registry.ts entry at every declared band,
// each cell labeled "component / band / width" and framed at a
// band-representative em width (registry.ts's representativeWidthEm),
// mounted via mount.tsx's per-entry render function. Every component mounts
// controlled (the `token` prop), never measured: this page's job is to show
// what each declared presentation looks like, not to re-prove
// useContainerToken's boundary math (tests/ct/components.spec.ts already
// owns that).
//
// Reached directly via gallery.html at the Vite dev server, never added to
// a build entry point: same standalone-page convention as
// src/prototypes/shape1/arm-b/gallery.tsx and
// tests/ct/support/components/gallery.tsx. tests/ct/gallery.spec.ts is this
// page's one consumer: it screenshots every [data-gallery-item] cell into
// ../artifacts/contact-sheet/ (the review surface 05-Verification.md names)
// and asserts each one actually rendered its declared band
// (data-rendered="true"), the "gated entry" half of VERIFY-1.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { GALLERY_ENTRIES, representativeWidthEm } from "./registry";
import { GALLERY_MOUNTS } from "./mount";
import "./gallery.css";

function GalleryGrid() {
  return (
    <div data-gallery-grid>
      {GALLERY_ENTRIES.map((entry) => {
        const mount = GALLERY_MOUNTS[entry.name];
        if (!mount) {
          throw new Error(`No mount function registered for gallery entry "${entry.name}" (src/gallery/mount.tsx)`);
        }
        return entry.bands.map((band, index) => {
          const widthEm = representativeWidthEm(entry.bands, index);
          const label = `${entry.name} / ${band.token} / ${widthEm}em`;
          return (
            <figure key={`${entry.name}-${band.token}`} data-gallery-cell>
              <figcaption data-gallery-label>{label}</figcaption>
              <div
                data-gallery-item
                data-component={entry.name}
                data-band={band.token}
                data-width-em={widthEm}
                data-rendered="true"
                style={{ width: `${widthEm}em` }}
              >
                {mount(band.token)}
              </div>
            </figure>
          );
        });
      })}
    </div>
  );
}

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(
  <StrictMode>
    {/* data-gallery-ready: the CT test's one wait condition, set after
        React has committed, same convention as every other gallery.tsx in
        this repo. */}
    <div data-gallery-ready="true">
      <GalleryGrid />
    </div>
  </StrictMode>,
);
