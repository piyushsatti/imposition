// React hook wrapping the pure classifier (SHELL-1/2) in a tear-free
// subscription to window resize. Components read size classes from this
// hook; they must never read window.innerWidth/innerHeight directly
// (02-Allocation.md R5).

import { useSyncExternalStore } from "react";
import { classify, type SizeClasses } from "./classify";

function readRootFontSizePx(): number {
  return parseFloat(getComputedStyle(document.documentElement).fontSize);
}

// getSnapshot must return a referentially stable value when nothing has
// changed: useSyncExternalStore calls it on every render (not only after a
// subscribe notification) to detect tearing, and a fresh object each call
// would make every render look like a change, looping forever. Cache and
// only replace the cached object when a field actually differs.
let cached: SizeClasses | null = null;

function getSnapshot(): SizeClasses {
  const next = classify(window.innerWidth, window.innerHeight, readRootFontSizePx());
  if (
    cached !== null &&
    cached.widthClass === next.widthClass &&
    cached.heightClass === next.heightClass &&
    cached.twoPaneCapable === next.twoPaneCapable
  ) {
    return cached;
  }
  cached = next;
  return cached;
}

// Gap (review finding, 2026-08-09): this only listens for window `resize`.
// classify()'s third input, root font-size, can change without a concurrent
// resize event (browser text-only zoom / OS font-boost accessibility
// features, or a future in-app font-size preference toggle), which would
// leave getSnapshot() returning a stale size-class pair until the next
// resize, silently breaking 02-Allocation.md R2. Currently latent only
// because src/index.css sets a static `html { font-size: 100%; }` with no
// dynamic font-size feature in the app yet. If one is added, also fire/listen
// for a signal on font-size change here, e.g. a ResizeObserver on
// document.documentElement, or a custom event dispatched by whatever sets
// font-size.
function subscribe(onStoreChange: () => void): () => void {
  window.addEventListener("resize", onStoreChange);
  return () => window.removeEventListener("resize", onStoreChange);
}

// A stable fallback for server/no-DOM rendering; this app has no SSR path
// today, but useSyncExternalStore requires a getServerSnapshot argument.
const SERVER_SNAPSHOT: SizeClasses = {
  widthClass: "compact",
  heightClass: "compact",
  twoPaneCapable: false,
};

function getServerSnapshot(): SizeClasses {
  return SERVER_SNAPSHOT;
}

export function useSizeClasses(): SizeClasses {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
