// CT-only probe for src/shape/useContainerToken.ts. Never imported by
// src/main.tsx or App.tsx: this exists purely so
// tests/ct/shape.spec.ts has a real DOM element to measure. Synthetic
// three-band table, deliberately not 03-Shape.md's own narrow/wide app
// vocabulary: this proves the generic N-band mechanism, not any one
// component's presentation ladder.

import { useRef, type ReactElement } from "react";
import type { Band } from "imposition";
import { useContainerToken } from "imposition/react";

export const PROBE_BANDS = [
  { token: "wide", minEm: 30 },
  { token: "medium", minEm: 18 },
  { token: "narrow", minEm: 0 },
] as const satisfies readonly Band[];

/**
 * Renders the current token (or `unmeasured` while `null`, pre-first-
 * measure) as a `data-token` attribute, so the CT test can assert against
 * it without any styling/visual dependency.
 */
export function ShapeProbe(): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const token = useContainerToken(ref, PROBE_BANDS);

  return (
    <div ref={ref} data-shape-probe data-token={token ?? "unmeasured"}>
      {token ?? "unmeasured"}
    </div>
  );
}
