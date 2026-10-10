// Boundary-anchored viewports for the shell's two-axis size classes.
// Thresholds (37.5em/600px, 52.5em/840px, 30em/480px) and the landscape-phone
// height-veto case are defined in 02-Allocation.md; only the boundary pair is
// tested, never a midpoint, because an off-by-one lives at the boundary.
export const VIEWPORTS = {
  /** Just below the width compact/medium boundary (600px). */
  w599: { width: 599, height: 800 },
  /** Just at/above the width compact/medium boundary (600px). */
  w600: { width: 600, height: 800 },
  /** Just below the width medium/expanded boundary (840px). */
  w839: { width: 839, height: 800 },
  /** Just at/above the width medium/expanded boundary (840px). */
  w840: { width: 840, height: 800 },
  /** Landscape phone: width expanded, height compact, the height-veto case. */
  landscapePhone: { width: 852, height: 393 },
} as const;
