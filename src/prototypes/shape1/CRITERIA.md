# SHAPE-1 prototype: binding exit criteria

- Written before either arm exists. Source: `notes/spikes/shape-mechanism.md` "Consequences for SHAPE-1 exit criteria" (verbatim intent), reconciled with `imposition.wiki/03-Shape.md` post SHAPE-3.
- Four criteria are exit-blocking (C1, C2, C3, C5). The spike's criterion 4 (first-paint/SSR parity) is **informational only** (INFO-4): SHAPE-3 (2026-08-09) dropped SSR for v1 (plain Vite SPA), so there is no hydration boundary to mismatch and this criterion cannot veto an arm.
- Both arms implement one shared demo component, `InboxCard`, identically, so every criterion is measured on the same content contract (see "Shared demo component" below).
- No dependency may be added to prove a criterion. Where the target test stack (vitest under `environment: node`, no jsdom installed) cannot reach a claim, that unreachability is itself the C2 result, not a gap to patch by adding jsdom.

## Verdict table

| # | Criterion | Blocking | Arm it targets | Proof file |
|---|---|---|---|---|
| C1 | Zero-width regression sweep | yes | both | `tests/ct/prototypes/shape1/zero-width.spec.ts` |
| C2 | Unit-test reachability | yes | both (contrast) | `tests/unit/prototypes/shape1/test_reachability.test.ts` |
| C3 | Resize-storm stability | yes | B only (A has no ResizeObserver) | `tests/ct/prototypes/shape1/resize-storm.spec.ts` |
| C5 | Browser floor confirmation | yes | both (shared hazard) | `tests/ct/prototypes/shape1/browser-floor.spec.ts` |
| INFO-4 | First-paint flash | no, recorded only | both | `tests/ct/prototypes/shape1/first-paint-flash.spec.ts` |

## Shared demo component: InboxCard

One content contract, two mechanism-specific implementations, identical ladder.

- Contract lives at `src/prototypes/shape1/shared/InboxCard.contract.ts`: field set (subject, sender, timestamp, status, preview) with roles/priority per the Table contract in `03-Shape.md` §"Presentation sets are content contracts".
- Arm A's `InboxCard.tsx` (container-query mechanism, `container-type: inline-size` on the wrapper, presentation selected in CSS) was removed after the SHAPE-1 decision; see `DECISION.md` and commit `c5e3d8e`.
- `src/prototypes/shape1/arm-b/InboxCard.tsx`: ResizeObserver mechanism, presentation selected by an injected token prop, rAF-batched measurement (baseline implementation per spike Q5, not the naive callback).

Ladder (prototype-local em bands, per `03-Shape.md` §"Degradation ladders" and §"Size token vocabulary"; not SHELL's 600/840/480px thresholds):

```
InboxCard ladder:
  ├ ≥ 30em         full      : single row, metadata columns (sender, timestamp, status) alongside subject/preview
  ├ 18em to 30em   stacked   : two lines: subject+sender on line 1, preview+status on line 2, no metadata columns
  └ <  18em        minimal   : single line, subject only, everything else dropped
```

Three ladder steps, three presentations, both arms render all three from the identical contract. `em` bands are deliberate: SHAPE-1 measures a component's own box, not the viewport, so thresholds are authored in the same unit the component reasons in.

## C1: zero-width regression sweep

**Source**: spike criterion 1 / `03-Shape.md` decision procedure item 1.

**Pass condition**: for every InboxCard instance in the prototype gallery, at every ladder boundary and at three specific sizing-context boundaries, computed inline size (`getBoundingClientRect().width`, real Chromium via Playwright, never jsdom) is never `0`:

| Context | What it tests |
|---|---|
| Default flex item (no `flex-basis`) | content-sized ancestor per spike Q1 table |
| Grid auto-fit column (`grid-template-columns: repeat(auto-fit, minmax(...))`) | WebKit #256047 collapse class |
| Absolutely-positioned child, no explicit width | content-sized-under-containment per spike Q1 table |

Each context is wrapped once with `container-type: inline-size` for arm A (since a container cannot query itself, per spike Q2) and once without, for arm B, matching each arm's actual mechanism.

**Test file**: `tests/ct/prototypes/shape1/zero-width.spec.ts` (Playwright CT, real Chromium, `data-inline-size` or `getBoundingClientRect` assertion, never a jsdom/vitest test: jsdom has no layout engine, spike Q1/Q3).

**How to read the result**: any `expect(width).not.toBe(0)` failure names the failing (arm, context, boundary) triple directly in the Playwright report. A failure on arm A at the grid auto-fit or default-flex-item context is the collapse hazard materializing; a failure on arm B at any context is a defect in arm B's own sizing (its mechanism does not use `container-type`, so it should never collapse from containment, only from a bug).

## C2: unit-test reachability

**Source**: spike criterion 2 / `03-Shape.md` decision procedure item 2.

**Pass condition**: not pass/fail per se, a demonstration recorded once per arm. Expected result, stated in advance per the spike: arm A no, arm B yes.

**Method** (no jsdom, no new dependency; `vitest.config.ts` stays `environment: "node"`):

- **Arm B**: a React function component is a plain function. Call `InboxCard({ token: "stacked", ...contractProps })` directly and inspect the returned React element tree's `.type`/`.props` (plain JS objects, no renderer, no DOM). Assert the tree contains the `stacked`-presentation subtree and not the `full` or `minimal` one. This is the "token is a prop" claim made concrete: the presentation is chosen before any rendering, so it is legible to a pure function call.
- **Arm A**: call `InboxCard({ ...contractProps })` (no token; CSS decides). The returned element tree is presentation-agnostic by construction, arm A renders one DOM shape and lets `@container` rules select what's visible at layout time, so there is nothing in the returned tree to assert "presentation Y" against. Record this null result as the demonstration of "no," not as a test that needs a workaround.

**Test file**: `tests/unit/prototypes/shape1/test_reachability.test.ts` (vitest, no DOM globals used, matches existing `environment: node` config, no jsdom install required).

**How to read the result**: two `it()` blocks, one per arm, both must pass; "pass" for the arm-A block means it correctly demonstrates the assertion is unavailable (e.g. asserts the returned tree has no discriminating prop/attribute for presentation), not that it found one. **Cost of accepting arm A recorded in the file's leading comment**: every future ladder instance's presentation assertions move out of `tests/unit/` into `tests/ct/` (Playwright, real browser, dev server required), because this reachability gap is structural (spike Q3: no `matchMedia()`-equivalent for container queries), not a gap in this one test.

## C3: resize-storm stability

**Source**: spike criterion 3 / `03-Shape.md` decision procedure item 3. Arm-B-specific: arm A has no ResizeObserver, nothing to storm.

**Pass condition**: driving continuous rapid resizes of an arm-B InboxCard's container over several seconds produces zero browser console messages matching `ResizeObserver loop completed with undelivered notifications`, using arm B's baseline implementation (rAF-batched observer callback per spike Q5, not a naive per-notification callback).

**Test file**: `tests/ct/prototypes/shape1/resize-storm.spec.ts` (Playwright CT). Drives the resize via repeated `page.setViewportSize` calls in a tight loop (or CDP `Emulation.setDeviceMetricsOverride` if finer-grained), across the 18em/30em ladder boundaries, for several hundred iterations; captures `page.on("console")` for the duration.

**How to read the result**: the test asserts the captured console message array contains zero matches for the loop-limit string. A failure means the naive (unbatched) callback path shipped, not that rAF-batching is impossible; the fix is implementation, not a criterion change.

## C5: browser floor confirmation

**Source**: spike criterion 5 / `03-Shape.md` decision procedure item 5.

**Pinned floor**: `@playwright/test` is pinned at `1.62.1` (`package.json`); its bundled Chromium is **151.0.7922.34** ("Chrome for Testing", `node_modules/.pnpm/playwright-core@1.62.1/node_modules/playwright-core/browsers.json`). `playwright.config.ts` only runs a `chromium` project (no WebKit/Firefox project configured), so this is the actual floor the prototype is exercised against, not a citation of upstream fix dates.

**Pass condition**: re-run the spike's two cited collapse repros directly in this Chromium build and record fixed/present for each:

| Repro | Spike citation | What's asserted |
|---|---|---|
| Grid `auto-fit` columns under inline-size containment | WebKit #256047 (fixed May 2025, WebKit) | column computed width `!= 0` under `container-type: inline-size` |
| Element height collapse under inline-size containment | Firefox #1794040 (fixed Firefox 108, 2022) | element computed height `!= 0` under `container-type: inline-size` |

Both cited bugs were filed against WebKit/Firefox, not Chromium; this criterion exists because the underlying CSS Containment L3 behavior is shared spec text, so the repro is run here regardless of which engine originally shipped the bug, to confirm rather than assume Chromium 151 is clean.

**Test file**: `tests/ct/prototypes/shape1/browser-floor.spec.ts` (Playwright CT, minimal repro markup per spike Q1/Q2, independent of the InboxCard ladder, this is a spec-conformance check, not a ladder-instance check).

**How to read the result**: the test's leading comment records the exact Chromium version string read from `browsers.json` at the time it last ran. Each repro is a separate `it()`; "fixed" = assertion passes, "present" = assertion fails and the failure is the record, not a gate to silently retry.

## INFO-4: first-paint flash (informational, not exit-blocking)

**Source**: spike criterion 4 / `03-Shape.md` decision procedure item 4, dropped as exit-blocking by SHAPE-3 (no SSR for v1). Kept as INFO-4 because it is still a real, measurable user-visible defect class independent of SSR: a flash can happen on a pure client-rendered SPA too (arm A: FOUC before the browser evaluates the first `@container` rule; arm B: the default/fallback token rendering before the first ResizeObserver callback fires).

**What's measured, not gated**: for each arm, does the first rendered frame differ from the frame after layout/measurement stabilizes, at a size where the "wrong" first-paint presentation would be visibly different from the correct one (e.g. load directly at 20em, inside the `stacked` band, and check whether a `full` or `minimal` frame is visible first).

**Test file**: `tests/ct/prototypes/shape1/first-paint-flash.spec.ts` (Playwright CT). Loads the page at a fixed viewport inside one ladder band, captures the presentation token/DOM shape on the earliest observable frame (`page.evaluate` inside a `requestAnimationFrame` callback registered before navigation settles, or the first mutation observed) and again after `page.waitForLoadState("networkidle")`, and records whether they differ. No `expect(...).toBe(...)` assertion gates the suite; the test always passes and writes its finding to the Playwright report/attachment.

**How to read the result**: a recorded flash on either arm is filed as a known cost of that arm in the Phase 3 decision writeup, not a blocker. Re-promote to exit-blocking only if an SSR need gets a committed date (per `03-Shape.md`'s stated revisit trigger), at which point arm B additionally needs the isomorphic-effect/server-default-token mitigation and arm A needs its FOUC window measured against a real SSR boundary.
