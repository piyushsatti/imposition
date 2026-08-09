// Workbench v1 view (07-Showcase.md, staged to Phase 2: allocation only). A
// live, resizable frame around the real app plus a debug overlay outside
// the frame (R2, "overlay must not render inside the measured tree").
//
// The overlay never re-derives size classes: it reads the app's own
// classify() output straight off [data-app-root]'s data attributes
// (published once by AppShell.tsx). Recomputing thresholds here would be
// the exact second-source-of-truth failure 07-Showcase R1 forbids.
//
// Extracted out of Workbench.tsx unchanged when workbench v2 (03-Shape.md,
// ladder view) added a second view alongside this one: Workbench.tsx now
// owns [data-workbench-root] and the view nav, this file owns everything
// v1 always owned.

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { HeightClass, WidthClass } from "../shell/classify";

const FRAME_MIN_WIDTH_PX = 320;
const FRAME_MAX_WIDTH_PX = 1400;
const FRAME_MIN_HEIGHT_PX = 300;
const FRAME_MAX_HEIGHT_PX = 1000;

// Boundary viewports the CT suite anchors on. Mirrored here, not imported,
// on purpose: tests/ct/support/viewports.ts lives under tests/, and src
// must never depend on the tests tree (dependency direction runs the other
// way). Citation, not a second authority: the values themselves come from
// 02-Allocation.md's "Size classes" and "Height veto" tables, same as
// tests/ct/support/viewports.ts and tests/ct/shell.spec.ts already assert.
const PRESETS: readonly { label: string; width: number; height: number }[] = [
  { label: "599 x 800", width: 599, height: 800 },
  { label: "600 x 800", width: 600, height: 800 },
  { label: "839 x 800", width: 839, height: 800 },
  { label: "840 x 800", width: 840, height: 800 },
  { label: "852 x 393", width: 852, height: 393 },
];

interface OverlayState {
  widthPx: number;
  heightPx: number;
  rootFontSizePx: number;
  widthClass: WidthClass | "";
  heightClass: HeightClass | "";
  twoPane: boolean;
}

function overlaysEqual(a: OverlayState | null, b: OverlayState): boolean {
  if (a === null) return false;
  return (
    a.widthPx === b.widthPx &&
    a.heightPx === b.heightPx &&
    a.rootFontSizePx === b.rootFontSizePx &&
    a.widthClass === b.widthClass &&
    a.heightClass === b.heightClass &&
    a.twoPane === b.twoPane
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function AllocationView() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [frameWidth, setFrameWidth] = useState(840);
  const [frameHeight, setFrameHeight] = useState(800);
  const [overlay, setOverlay] = useState<OverlayState | null>(null);

  function setFrameSize(width: number, height: number): void {
    setFrameWidth(Math.round(clamp(width, FRAME_MIN_WIDTH_PX, FRAME_MAX_WIDTH_PX)));
    setFrameHeight(Math.round(clamp(height, FRAME_MIN_HEIGHT_PX, FRAME_MAX_HEIGHT_PX)));
  }

  // ---- overlay: read the iframe's own classifier output, never recompute it ----
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    let mutationObserver: MutationObserver | null = null;
    let resizeObserver: ResizeObserver | null = null;

    // Arrow function expressions, not function declarations: TS keeps the
    // `iframe`-is-non-null narrowing from the guard above only across
    // expressions assigned in place, not into hoisted function bodies.
    const readOverlay = (): void => {
      const doc = iframe.contentDocument;
      const appRoot = doc?.querySelector("[data-app-root]") as HTMLElement | null;
      if (!doc || !appRoot) return;

      const rootFontSizePx = parseFloat(getComputedStyle(doc.documentElement).fontSize);

      const next: OverlayState = {
        widthPx: iframe.clientWidth,
        heightPx: iframe.clientHeight,
        rootFontSizePx,
        widthClass: (appRoot.dataset.widthClass ?? "") as WidthClass | "",
        heightClass: (appRoot.dataset.heightClass ?? "") as HeightClass | "",
        twoPane: appRoot.dataset.twoPane === "true",
      };

      setOverlay((prev) => (overlaysEqual(prev, next) ? prev : next));
    };

    // Fires once the iframe document (and its first paint of the app) is
    // in place. Same-origin ("/#/"), so contentDocument is reachable.
    const onIframeLoad = (): void => {
      const doc = iframe.contentDocument;
      const appRoot = doc?.querySelector("[data-app-root]");
      if (!doc || !appRoot) return;

      // MutationObserver on the attributes, not setInterval: the
      // classifier output only ever changes when the app's own attributes
      // change (07-Showcase.md: "poll via requestAnimationFrame or
      // MutationObserver on the attributes").
      mutationObserver = new MutationObserver(readOverlay);
      mutationObserver.observe(appRoot, {
        attributes: true,
        attributeFilter: ["data-width-class", "data-height-class", "data-two-pane"],
      });

      // ResizeObserver on the iframe element itself: the frame's own box
      // size is a separate signal (drag/preset/input driven) from the
      // app's attributes, and can change before the app inside re-renders.
      resizeObserver = new ResizeObserver(readOverlay);
      resizeObserver.observe(iframe);

      readOverlay();
    };

    iframe.addEventListener("load", onIframeLoad);
    // Covers the (rare) case the iframe already finished loading before
    // this effect ran, e.g. a fast cache hit.
    if (iframe.contentDocument?.readyState === "complete") {
      onIframeLoad();
    }

    return () => {
      iframe.removeEventListener("load", onIframeLoad);
      mutationObserver?.disconnect();
      resizeObserver?.disconnect();
    };
  }, []);

  // ---- drag-resize handle (pointer events, bottom-right corner) ----
  function onHandlePointerDown(ev: ReactPointerEvent<HTMLDivElement>): void {
    const handle = ev.currentTarget;
    const startX = ev.clientX;
    const startY = ev.clientY;
    const startWidth = frameWidth;
    const startHeight = frameHeight;
    handle.setPointerCapture(ev.pointerId);

    function onMove(moveEv: PointerEvent): void {
      setFrameSize(startWidth + (moveEv.clientX - startX), startHeight + (moveEv.clientY - startY));
    }
    function onUp(): void {
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onUp);
      handle.removeEventListener("pointercancel", onUp);
    }

    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onUp);
    handle.addEventListener("pointercancel", onUp);
  }

  const widthEm = overlay ? (overlay.widthPx / overlay.rootFontSizePx).toFixed(2) : null;
  const heightEm = overlay ? (overlay.heightPx / overlay.rootFontSizePx).toFixed(2) : null;
  // Re-expresses the documented combinator (02-Allocation.md "Height
  // veto"), not a threshold: the widthClass/heightClass strings come from
  // the app's own classify() output above, this only names the formula.
  const widthOk = overlay?.widthClass === "expanded";
  const heightOk = overlay ? overlay.heightClass !== "compact" && overlay.heightClass !== "" : false;

  return (
    <>
      <div data-workbench-controls>
        <div data-workbench-presets>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              data-preset
              onClick={() => setFrameSize(preset.width, preset.height)}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <label data-workbench-input-group>
          W
          <input
            type="number"
            data-width-input
            value={frameWidth}
            min={FRAME_MIN_WIDTH_PX}
            max={FRAME_MAX_WIDTH_PX}
            onChange={(ev) => setFrameSize(Number(ev.target.value), frameHeight)}
          />
        </label>
        <label data-workbench-input-group>
          H
          <input
            type="number"
            data-height-input
            value={frameHeight}
            min={FRAME_MIN_HEIGHT_PX}
            max={FRAME_MAX_HEIGHT_PX}
            onChange={(ev) => setFrameSize(frameWidth, Number(ev.target.value))}
          />
        </label>
        <span data-workbench-readout>
          {frameWidth} x {frameHeight}
        </span>
      </div>

      <div data-workbench-body>
        <div data-workbench-frame-wrap>
          <div
            data-workbench-frame
            style={{ width: `${frameWidth}px`, height: `${frameHeight}px` }}
          >
            <iframe ref={iframeRef} src="/#/" title="Imposition app, workbench frame" />
            <div data-resize-handle onPointerDown={onHandlePointerDown} />
          </div>
        </div>

        <div data-workbench-overlay>
          <h2>Debug overlay</h2>
          {overlay ? (
            <>
              <dl data-workbench-dims>
                <dt>Frame width</dt>
                <dd>
                  {overlay.widthPx}px, {widthEm}em
                </dd>
                <dt>Frame height</dt>
                <dd>
                  {overlay.heightPx}px, {heightEm}em
                </dd>
                <dt>Width class</dt>
                <dd>{overlay.widthClass || "(unknown)"}</dd>
                <dt>Height class</dt>
                <dd>{overlay.heightClass || "(unknown)"}</dd>
              </dl>

              <div data-workbench-verdict>
                <p>twoPaneCapable, per 02-Allocation.md's height veto:</p>
                <p>(widthClass === "expanded") -&gt; {String(widthOk)}</p>
                <p>and (heightClass !== "compact") -&gt; {String(heightOk)}</p>
                <p data-workbench-verdict-result>=&gt; {String(overlay.twoPane)}</p>
              </div>
            </>
          ) : (
            <p data-workbench-overlay-waiting>Waiting for the frame to load...</p>
          )}
        </div>
      </div>
    </>
  );
}

export default AllocationView;
