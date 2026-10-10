export type WidthClass = "compact" | "medium" | "expanded";
export type HeightClass = "compact" | "regular";
export interface SizeClasses {
    widthClass: WidthClass;
    heightClass: HeightClass;
    twoPaneCapable: boolean;
}
export declare const WIDTH_MEDIUM_MIN_EM = 37.5;
export declare const WIDTH_EXPANDED_MIN_EM = 52.5;
export declare const HEIGHT_REGULAR_MIN_EM = 30;
/**
 * Classify a window into a width class, height class, and derived
 * two-pane capability, given the real root font-size in px.
 *
 * `rootFontSizePx` must be the actual computed root font-size (never
 * hardcode 16 here; reading the canary value is the caller's job, e.g.
 * `useSizeClasses`), so the em conversion stays correct when a user's
 * font-size preference differs from the 16px default.
 */
export declare function classify(widthPx: number, heightPx: number, rootFontSizePx: number): SizeClasses;
export type NavPattern = "bottom-bar" | "drawer" | "inline-row";
/**
 * Navigation, decided once (02-Allocation.md "Navigation, decided once"):
 * compact width = bottom bar, medium width = drawer, expanded width =
 * inline row, expanded width vetoed by compact height = drawer. No page
 * ever names a nav pattern itself; this is the single function that
 * derives it from an already-classified size-class pair, so AppShell and
 * the resolver (04-Pages-and-Resolver.md "nav pattern passthrough") both
 * call this instead of each authoring their own copy of the mapping.
 */
export declare function navPatternFor(widthClass: WidthClass, heightClass: HeightClass): NavPattern;
