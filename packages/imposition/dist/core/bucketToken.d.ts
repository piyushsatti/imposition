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
export declare function bucketToken<const Bands extends readonly Band[]>(widthPx: number, fontSizePx: number, bands: Bands): Bands[number]["token"];
