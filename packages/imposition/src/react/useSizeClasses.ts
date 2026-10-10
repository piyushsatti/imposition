import { useSyncExternalStore } from "react";
import { classify, type SizeClasses } from "../core/classify";
import { readLayoutViewportHeightPx, readLayoutViewportWidthPx } from "./layoutViewport";

function readRootFontSizePx(): number {
  return parseFloat(getComputedStyle(document.documentElement).fontSize);
}

let cached: SizeClasses | null = null;

function getSnapshot(): SizeClasses {
  const next = classify(
    readLayoutViewportWidthPx(),
    readLayoutViewportHeightPx(),
    readRootFontSizePx(),
  );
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

function subscribe(onStoreChange: () => void): () => void {
  window.addEventListener("resize", onStoreChange);
  return () => window.removeEventListener("resize", onStoreChange);
}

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
