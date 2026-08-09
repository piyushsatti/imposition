// Two-axis window classifier (SHELL-1/2). Pure, no DOM. The single
// allocation mechanism: everything that needs a size class reads it from
// here, never re-derives thresholds of its own (02-Allocation.md, R3).

export type WidthClass = "compact" | "medium" | "expanded";
export type HeightClass = "compact" | "regular";

export interface SizeClasses {
  widthClass: WidthClass;
  heightClass: HeightClass;
  twoPaneCapable: boolean;
}

// Thresholds in em, per 02-Allocation.md "Size classes" table. Material's
// 600/840/480 dp translated to em at a 16px root, so a user's font-size
// preference shifts the boundary with the text instead of staying fixed
// against it (02-Allocation.md R2). Boundary semantics: width >= threshold
// em enters the higher class (02-Allocation.md "Size classes" table).
export const WIDTH_MEDIUM_MIN_EM = 37.5;
export const WIDTH_EXPANDED_MIN_EM = 52.5;
export const HEIGHT_REGULAR_MIN_EM = 30;

/**
 * Classify a window into a width class, height class, and derived
 * two-pane capability, given the real root font-size in px.
 *
 * `rootFontSizePx` must be the actual computed root font-size (never
 * hardcode 16 here; reading the canary value is the caller's job, e.g.
 * `useSizeClasses`), so the em conversion stays correct when a user's
 * font-size preference differs from the 16px default.
 */
export function classify(
  widthPx: number,
  heightPx: number,
  rootFontSizePx: number,
): SizeClasses {
  const widthEm = widthPx / rootFontSizePx;
  const heightEm = heightPx / rootFontSizePx;

  let widthClass: WidthClass;
  if (widthEm >= WIDTH_EXPANDED_MIN_EM) {
    widthClass = "expanded";
  } else if (widthEm >= WIDTH_MEDIUM_MIN_EM) {
    widthClass = "medium";
  } else {
    widthClass = "compact";
  }

  const heightClass: HeightClass =
    heightEm >= HEIGHT_REGULAR_MIN_EM ? "regular" : "compact";

  // Height veto (02-Allocation.md "Height veto"): width alone
  // misclassifies a landscape phone as two-pane-capable.
  const twoPaneCapable = widthClass === "expanded" && heightClass !== "compact";

  return { widthClass, heightClass, twoPaneCapable };
}
