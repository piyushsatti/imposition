import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { bucketToken, type Band } from "../core/bucketToken";

function readFontSizePx(el: Element): number {
  return parseFloat(getComputedStyle(el).fontSize);
}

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

    measureAndSet(el.getBoundingClientRect().width);

    let rafId: number | null = null;
    let pendingWidthPx: number | null = null;

    const flush = (): void => {
      rafId = null;
      if (pendingWidthPx === null) return;
      measureAndSet(pendingWidthPx);
      pendingWidthPx = null;
    };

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
