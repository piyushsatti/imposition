# imposition

Layout library for responsive shell and page arrangement without page-local `@media` queries.

## Install (cross-repo / Chronicler-style)

This package is private. Consume a **built tarball**, not TypeScript sources:

1. Clone the imposition monorepo and run `bun run --filter imposition build`.
2. Run `bun run --filter imposition pack` (writes `artifacts/imposition-0.1.0.tgz`).
3. In your app `package.json`:

```json
{
  "dependencies": {
    "imposition": "file:../path/to/imposition/artifacts/imposition-0.1.0.tgz"
  }
}
```

4. `bun install` (or your package manager), then import:

```tsx
import "imposition/styles.css";
import { classify, resolvePage, type PageDeclaration } from "imposition";
import { ImpositionShell, PageHost, type PageRegionRenderers } from "imposition/react";
```

Pin tarball path or vend the `.tgz` in your repo. Git URL to monorepo root does not select this package; use `file:` on the packed artifact or a release asset.

## Required consumer setup

- Viewport meta: `width=device-width, initial-scale=1, viewport-fit=cover`
- Import `imposition/styles.css` once globally
- Do not override `html { font-size }` away from the browser default (16px canary in CI)

## Phone guarantees (CI)

Acceptance tests run on `apps/consumer-fixture` (Chromium mobile 390×844 and WebKit iPhone 13):

- Compact width → `bottom-bar` nav via `navPatternFor`
- `twoPaneIntent` hides secondary when not `twoPaneCapable`
- Bottom nav tap targets ≥ 44×44 CSS px on shell chrome
- Tall content scrolls in `[data-shell-main]`; bottom bar remains at viewport bottom
- Layout viewport for classification: `document.documentElement.clientWidth/Height` (no `visualViewport`)

## Shell limits

- **Bottom bar:** at most **5** destinations; extras are truncated with a dev-only `console.warn`
- **`drawer` pattern:** top horizontal strip, not an off-canvas drawer
- Global selectors `[data-app-root]`, `[data-shell-nav]`; CSS variables use `--imposition-*` prefix

## Out of scope

- Component-level tap targets (only shell nav is gated)
- Keyboard UX (bar visibility, scroll focused field into view)
- Android `interactive-widget=resizes-content`
- Runtime safe-area emulation in CI when CDP override is unavailable (CSS doctrine + README only)

## Open items

- **AGENT-2:** oracle for well-typed but wrong `PageDeclaration`
- **PAGE-2**, **PAGE-4:** follow-on page/resolver work
- `useSizeClasses` does not subscribe to root font-size changes without a resize event

## Chronicler pressure map

| Pressure | Guarantee |
| --- | --- |
| Scattered breakpoints | No `@media` in package `src` |
| Landscape phone two-pane | `twoPaneCapable === false` when height is compact |
| Master/detail on phone | `twoPaneIntent` hides secondary on compact width |
| Nav drift | `navPatternFor` picks bottom-bar / drawer / inline-row |
| Agent regressions | Doctrine + `check-window-size.sh` in CI |
