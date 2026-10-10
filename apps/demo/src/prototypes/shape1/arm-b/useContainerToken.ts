// Arm B measurement hook (CRITERIA.md "Shared demo component"; spike Q5,
// Radix `useResizeObserver` precedent). Measures a container element's own
// inline size and buckets it into the shared InboxCard ladder token
// (InboxCardPresentation), rAF-batched so the observer callback never
// drives more than one setState per animation frame: the naive
// per-notification callback is exactly what produces the "ResizeObserver
// loop completed with undelivered notifications" warning under rapid
// resize (C3).

import { useEffect, useRef, useState, type RefObject } from "react";
import type { InboxCardPresentation } from "../shared/InboxCard.contract";

// Ladder em bands. Mirrored arm A's arm-a.css `@container (min-width: 18em)`
// / `(min-width: 30em)` rules and CRITERIA.md's shared ladder ("full >= 30em,
// stacked 18em-30em, minimal < 18em"): both arms hand-transcribed the same
// documented spec into their own mechanism's idiom (CSS custom property vs
// JS constant). Arm A was removed after the SHAPE-1 decision (see
// ../DECISION.md and commit c5e3d8e); this file remains the sole authority,
// still citing CRITERIA.md.
export const INBOX_CARD_FULL_MIN_EM = 30;
export const INBOX_CARD_STACKED_MIN_EM = 18;

function readRootFontSizePx(): number {
  return parseFloat(getComputedStyle(document.documentElement).fontSize);
}

// Pure bucketing, exported separately so it is unit-testable in vitest
// without a DOM/ResizeObserver at all (build task: "pure tests for the
// bucketing function at band boundaries"). rootFontSizePx is a parameter,
// never hardcoded 16, same convention as src/shell/classify.ts: the em
// conversion stays correct under a non-default root font-size.
export function bucketToken(widthPx: number, rootFontSizePx: number): InboxCardPresentation {
  const widthEm = widthPx / rootFontSizePx;
  if (widthEm >= INBOX_CARD_FULL_MIN_EM) return "full";
  if (widthEm >= INBOX_CARD_STACKED_MIN_EM) return "stacked";
  return "minimal";
}

// Definite-sizing default (house rule SUB-2): assume the narrowest
// presentation until the first real measurement lands, never the widest.
// The first ResizeObserver callback fires as a microtask right after
// `observe()`, replacing this before a user could act on the wrong
// default; INFO-4 (first-paint flash) is where that one-frame gap gets
// recorded, not fixed, since SHAPE-3 dropped SSR parity as exit-blocking.
const DEFAULT_TOKEN: InboxCardPresentation = "minimal";

/**
 * Measures `ref`'s element via ResizeObserver and returns the current
 * ladder token. Re-renders only on a band crossing, never per pixel: the
 * rAF-batched callback computes the token from the latest pending width
 * and only calls setState when it differs from the token already
 * committed.
 */
export function useContainerToken(ref: RefObject<HTMLElement | null>): InboxCardPresentation {
  const [token, setToken] = useState<InboxCardPresentation>(DEFAULT_TOKEN);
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
      const next = bucketToken(pendingWidthPx, readRootFontSizePx());
      if (next !== tokenRef.current) {
        setToken(next);
      }
    };

    // rAF-batched observer callback (spike Q5): ResizeObserver may deliver
    // more than one notification per frame during a fast resize; only the
    // latest pending width is kept, and at most one requestAnimationFrame
    // is ever in flight, so a storm of notifications collapses into at
    // most one state update per frame (C3).
    //
    // Reads borderBoxSize, not contentBoxSize: the card element itself
    // carries its own border and padding (arm-b.css), so its content box
    // is narrower than its actual laid-out box by that border+padding
    // amount. Bucketing off contentBoxSize shifted every boundary crossing
    // by ~1.6em (bug found by tests/ct/prototypes/arm-b.spec.ts's
    // atStacked/atFull boundary cases, exact-em widths landed one band
    // behind). borderBoxSize matches what C1's
    // `getBoundingClientRect().width` measures, so the ladder and the
    // zero-width sweep agree on what "the container's inline size" means.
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
