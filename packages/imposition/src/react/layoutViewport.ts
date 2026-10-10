/**
 * Layout viewport dimensions for size classification. Uses
 * document.documentElement clientWidth/clientHeight (the layout viewport),
 * not window.innerWidth/innerHeight and not the Visual Viewport API. Keyboard and
 * pinch-zoom behavior follows from this choice: classification tracks the
 * layout viewport, not the visible or visual viewport.
 */
export function readLayoutViewportWidthPx(): number {
  return document.documentElement.clientWidth;
}

export function readLayoutViewportHeightPx(): number {
  return document.documentElement.clientHeight;
}
