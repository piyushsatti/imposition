// Authoring probe (arm B): StatCardB's own measurement hook, cloned from
// arm-b/useContainerToken.ts's rAF-batched pattern (spike Q5) rather than
// imported, so this probe stays self-contained under arm-b/probe/ and
// does not couple StatCardB's presentation token to InboxCardPresentation
// from shared/InboxCard.contract.ts.

import { useEffect, useRef, useState, type RefObject } from "react";
import type { StatCardPresentation } from "./StatCard.contract";

// Same ladder em bands as CRITERIA.md's shared InboxCard ladder ("full >=
// 30em, stacked 18em-30em, minimal < 18em"), per this task's "same
// ladder" instruction.
export const STAT_CARD_FULL_MIN_EM = 30;
export const STAT_CARD_STACKED_MIN_EM = 18;

function readRootFontSizePx(): number {
  return parseFloat(getComputedStyle(document.documentElement).fontSize);
}

// Pure bucketing, exported separately so it is unit-testable without a
// DOM/ResizeObserver, same convention as useContainerToken.ts's
// bucketToken. rootFontSizePx is a parameter, never hardcoded 16.
export function bucketStatCardToken(
  widthPx: number,
  rootFontSizePx: number,
): StatCardPresentation {
  const widthEm = widthPx / rootFontSizePx;
  if (widthEm >= STAT_CARD_FULL_MIN_EM) return "full";
  if (widthEm >= STAT_CARD_STACKED_MIN_EM) return "stacked";
  return "minimal";
}

// Definite-sizing default (house rule SUB-2): assume the narrowest
// presentation until the first real measurement lands, never the widest.
const DEFAULT_TOKEN: StatCardPresentation = "minimal";

/**
 * Measures `ref`'s element via ResizeObserver and returns the current
 * ladder token. Re-renders only on a band crossing, never per pixel.
 */
export function useStatCardToken(
  ref: RefObject<HTMLElement | null>,
): StatCardPresentation {
  const [token, setToken] = useState<StatCardPresentation>(DEFAULT_TOKEN);
  const tokenRef = useRef(token);
  tokenRef.current = token;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let rafId: number | null = null;
    let pendingWidthPx: number | null = null;

    const flush = (): void => {
      rafId = null;
      if (pendingWidthPx === null) return;
      const next = bucketStatCardToken(pendingWidthPx, readRootFontSizePx());
      if (next !== tokenRef.current) {
        setToken(next);
      }
    };

    // rAF-batched observer callback (spike Q5): at most one
    // requestAnimationFrame in flight, so a resize storm collapses into at
    // most one state update per frame.
    //
    // Reads borderBoxSize, not contentBoxSize, matching
    // getBoundingClientRect().width and useContainerToken.ts's own
    // reasoning: the card carries its own border and padding, so bucketing
    // off contentBoxSize would shift every boundary crossing.
    const observer = new ResizeObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) return;
      const boxSize = entry.borderBoxSize?.[0];
      pendingWidthPx = boxSize ? boxSize.inlineSize : el.getBoundingClientRect().width;
      if (rafId === null) {
        rafId = requestAnimationFrame(flush);
      }
    });

    observer.observe(el, { box: "border-box" });

    return () => {
      observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [ref]);

  return token;
}
