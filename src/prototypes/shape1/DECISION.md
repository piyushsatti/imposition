---
last_updated: 2026-08-09
---

# SHAPE-1 prototype: decision record

## Verdict

| Field | Value |
|---|---|
| Verdict | Arm B (ResizeObserver token injection) |
| Confidence | High |

## Per-criterion result

| # | Criterion | Arm A | Arm B |
|---|---|---|---|
| C1 | Zero-width regression sweep | Fail: 14/14 collapse (all 7 widths x flex + absolute hazard fixtures), computed width 0px | Pass: 28/28 |
| C2 | Unit-test reachability | Fail: presentation unreachable outside a browser; cost quoted in CRITERIA.md: every future ladder assertion moves out of `tests/unit/` into `tests/ct/` (Playwright, real browser, dev server required) | Pass: jsdom-assertable token prop, 6 pure boundary tests including a non-16px root |
| C3 | Resize-storm stability | n/a, arm A has no ResizeObserver | Pass: 0 loop warnings under a ~2s rAF storm |
| C5 | Browser floor confirmation | Pass | Pass: both arms clean on the pinned Chromium 151.0.7922.34 for the WebKit #256047 and Firefox #1794040 repro classes |
| INFO-4 | First-paint flash (informational) | No flash | One-commit default-token flash before the first measurement; accepted for the v1 SPA per SHAPE-3 |

## AGENT-1 probe note

| Arm | Observation |
|---|---|
| A | Probe needed a cascade-override technique lookup and a read outside the probe's own scope |
| B | Probe was self-contained |
| Both | First-run green |

## Adversarial check

All claims independently re-run and CONFIRMED. No weakened assertions found.

## Consequence

Arm A's code and its tests are removed in the commit after this record lands. `useContainerToken` becomes the Phase 4 shape mechanism.

## Phase 4 TODO: flash mitigation

INFO-4 recorded a one-commit default-token flash on arm B before the first ResizeObserver measurement. Phase 4 needs one of:

- A definite-fallback sizing strategy for the first frame, or
- A pre-measure step before the first paint of ladder content.
