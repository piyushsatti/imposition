// Shape mechanism (03-Shape.md, SHAPE-1 arm B, decided high confidence:
// ../prototypes/shape1/DECISION.md). Production copy of the prototype's
// arm-b/useContainerToken.ts: generalized to any caller-supplied band
// table (see ./bucketToken.ts), and with the INFO-4 flash mitigation the
// prototype's DECISION.md recorded as a Phase 4 TODO applied.
//
// The prototype defaulted to the narrowest token before any measurement
// landed, then replaced it in the first ResizeObserver callback. That
// default is a guess, not a real value, and a guess can be wrong: INFO-4
// recorded a one-commit flash of the wrong presentation on first paint
// when it was. This version never renders a guessed band: the return
// type is `Token | null`, and it is `null` for exactly zero rendered
// frames, because the first real measurement happens synchronously in a
// layout effect before the browser paints, not inside the first
// ResizeObserver callback (whose async delivery timing INFO-4 exposed).

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { bucketToken, type Band } from "./bucketToken";

function readFontSizePx(el: Element): number {
  return parseFloat(getComputedStyle(el).fontSize);
}

/**
 * Measures `ref`'s element and returns the current band token from
 * `bands`, bucketed against the element's own computed font-size (a real
 * CSS `em`, not a root-relative `rem`): two instances of the same
 * component with different local font-sizes cross their band boundaries
 * at different pixel widths, which is the point of authoring thresholds
 * in `em` rather than `px` at all.
 *
 * Pre-first-measure handling (INFO-4 mitigation, see the file header):
 * returns `null` until the first synchronous measurement completes.
 * Consumers must treat `null` as "not yet measured" and render nothing,
 * a skeleton, or otherwise defer presentation choice, never fall back to
 * guessing a band themselves. The first non-null value is committed in a
 * layout effect, which React guarantees runs (and can `setState` to flush
 * a re-render) before the browser's first paint, so `null` is never
 * visible on screen; it exists only as a type-level "not measured yet"
 * state for the one synchronous render pass between mount and layout
 * effect.
 *
 * After mount, re-renders only on a band crossing, never per pixel: the
 * ResizeObserver callback is rAF-batched (at most one pending
 * `requestAnimationFrame` at a time), so a resize storm collapses into at
 * most one state update per frame (SHAPE-1 C3).
 */
export function useContainerToken<const Bands extends readonly Band[]>(
  ref: RefObject<HTMLElement | null>,
  bands: Bands,
): Bands[number]["token"] | null {
  type Token = Bands[number]["token"];
  const [token, setToken] = useState<Token | null>(null);
  const tokenRef = useRef<Token | null>(null);
  tokenRef.current = token;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const measureAndSet = (widthPx: number): void => {
      const next = bucketToken(widthPx, readFontSizePx(el), bands);
      if (next !== tokenRef.current) {
        tokenRef.current = next;
        setToken(next);
      }
    };

    // Synchronous measurement, in the layout effect body itself, before
    // the ResizeObserver below is even constructed. This call, not the
    // observer's first callback, is what makes the first committed token
    // a real measurement instead of a guess (INFO-4 mitigation).
    measureAndSet(el.getBoundingClientRect().width);

    let rafId: number | null = null;
    let pendingWidthPx: number | null = null;

    const flush = (): void => {
      rafId = null;
      if (pendingWidthPx === null) return;
      measureAndSet(pendingWidthPx);
      pendingWidthPx = null;
    };

    // rAF-batched observer callback (SHAPE-1 C3): ResizeObserver may
    // deliver more than one notification per frame during a fast resize;
    // only the latest pending width is kept, and at most one
    // requestAnimationFrame is ever in flight, so a storm of
    // notifications collapses into at most one state update per frame.
    //
    // Reads borderBoxSize, not contentBoxSize: matches
    // getBoundingClientRect().width above, so the initial synchronous
    // measurement and every subsequent observed one agree on what "the
    // container's inline size" means (same reasoning as the prototype's
    // arm-b/useContainerToken.ts).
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
  }, [ref, bands]);

  return token;
}
