// Shape mechanism (03-Shape.md, SHAPE-1 arm B, decided high confidence:
// ../prototypes/shape1/DECISION.md). Pure em-bucketing: given a measured
// width and the font-size that em is relative to, pick the token off an
// ordered band table. No DOM, no React: this is the C2-reachable half of
// the mechanism (jsdom-assertable without a ResizeObserver at all), same
// separation the prototype's arm-b/useContainerToken.ts established.
//
// Generalized past the prototype on purpose: bands are a caller-supplied
// table, not a hardcoded pair of consts (the prototype's InboxCard-only
// INBOX_CARD_FULL_MIN_EM / INBOX_CARD_STACKED_MIN_EM). A future component
// authors its own band table as an exported `const ... as const` array and
// passes it straight through; the `const` type parameter below infers the
// token union from that literal, so the return type is exactly the
// caller's token set, never widened to plain `string`.

/**
 * One rung of a band table: `token` applies once the container's inline
 * size is at least `minEm` em, relative to whatever font-size the caller
 * measured against.
 */
export interface Band<Token extends string = string> {
  readonly token: Token;
  readonly minEm: number;
}

/**
 * Buckets a measured width into a token off `bands`.
 *
 * Constraints on `bands`, the caller's responsibility, not validated at
 * runtime (a pure hot-path function, no per-call scan for a caller bug):
 * - Sorted **descending** by `minEm` (widest band first). The first band
 *   whose `minEm` the width clears wins.
 * - Non-empty. Its last entry is the catch-all: any width narrower than
 *   every threshold, including a zero or negative `widthPx`, resolves to
 *   the last band's token rather than throwing. A degenerate width is
 *   still a real measurement (an element mid-layout, a detached node, a
 *   collapsed flex item); the narrowest presentation is always a safe
 *   answer for it, matching the definite-sizing default the prototype
 *   established (house rule SUB-2: assume the narrowest presentation,
 *   never the widest, when a measurement can't be trusted).
 *
 * `fontSizePx` is a parameter, never hardcoded to 16 or read internally:
 * callers decide what an "em" is relative to (root font-size, the
 * measured element's own font-size, anything else), same convention as
 * `src/shell/classify.ts`.
 */
export function bucketToken<const Bands extends readonly Band[]>(
  widthPx: number,
  fontSizePx: number,
  bands: Bands,
): Bands[number]["token"] {
  const widthEm = widthPx / fontSizePx;

  for (const band of bands) {
    if (widthEm >= band.minEm) return band.token;
  }

  const narrowest = bands[bands.length - 1];
  if (!narrowest) {
    throw new Error("bucketToken: bands must be non-empty");
  }
  return narrowest.token;
}
