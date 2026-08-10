# Imposition

[![Gates](https://github.com/piyushsatti/imposition/actions/workflows/gates.yml/badge.svg)](https://github.com/piyushsatti/imposition/actions/workflows/gates.yml)
[![Release](https://img.shields.io/github/v/release/piyushsatti/imposition)](https://github.com/piyushsatti/imposition/releases)

## Verdict

- Problem: agent-driven UI development makes responsive layout an unverifiable diff surface, `@media` rules scattered across CSS cannot be reviewed or gate-checked.
- The bet: shrink what gets authored to small, diffable declarations, and make everything else (arrangement, presentation choice) loud and CI-gated.
- State: v0.1.0, 8 pages, 7 components, 6 CI gates, 201 unit tests plus 205 component tests (CT).
- Two layers, never blurred: shell allocation classifies the window and derives navigation, component shape reads only its own box and picks a presentation.
- Full design rationale, decision ledger, and open forks live in the project wiki, not here.

## The two-layer model, never blurred

| Layer | Decides | Mechanism | Key values |
|---|---|---|---|
| Shell allocation | Window size class, nav pattern, two-pane eligibility | `classify()` in `src/shell/classify.ts`, pure, em thresholds | width compact < 37.5em, medium 37.5-52.5em, expanded >= 52.5em; height compact < 30em, regular >= 30em; `twoPaneCapable` = width expanded AND height not compact |
| Component shape | Which presentation a component instance renders | `useContainerToken` (ResizeObserver) in `src/shape/`, container tokens injected per instance | bands: full >= 30em, stacked 18-30em, minimal < 18em |

Components never read the window. Pages never author a breakpoint. Each layer has exactly one mechanism, authored once.

## Authoring a page is one declaration plus render functions

A page declaration names its regions, each with a role and a priority, and an optional two-pane pairing. Nothing else. Here is the real one behind `#/pulse`:

```ts
export const PULSE_DASHBOARD_PAGE: PageDeclaration = {
  page: "pulse/dashboard",
  regions: [
    { role: "kpis", priority: 1 },
    { role: "chart", priority: 2 },
    { role: "activity", priority: 3 },
  ],
};
```

This plus a map of region-render functions (`PageRegionRenderers`, passed to `PageHost`) is the entire authoring surface for a page. `resolvePage` and `PageHost` do the rest: which regions show, in what order, under which layout.

## Quick start

```
pnpm install
pnpm dev
```

| Route | Renders |
|---|---|
| `#/pulse` (or `#/pulse/dashboard`) | Pulse dashboard, kpis/chart/activity regions |
| `#/shelf` (or `#/shelf/catalog`) | Shelf storefront, resolver-dropped filter rail when not two-pane capable |
| `#/reader` (or `#/reader/article`) | Reader article with a resolver-dropped table-of-contents rail |
| `#/mail` (or `#/mail/inbox`), `#/mail/message/<id>` | Mail inbox and message pages |
| `#/tracker/board` | Tracker board view |
| `#/tracker/table` | Tracker table view |
| `#/notes/list` | Notes list-editor page |
| `#/workbench` | Diagnostic workbench: live allocation, shape, and resolver views |
| Gallery contact sheet | Not a route, every registered component at every band, reached by `pnpm test:ct` via `tests/ct/gallery.spec.ts` against `src/gallery/gallery.html` |

## Verification: `pnpm gate` runs six gates

| Gate | Command | Catches |
|---|---|---|
| Typecheck/lint, incl. px-font ban | `pnpm typecheck`, `pnpm lint`, `scripts/gates/doctrine.sh` SUB-1 check | Type errors, lint violations, any `font-size: Npx` in CSS or `fontSize: 'Npx'` inline |
| No `@media` in `src` | `pnpm check:responsive` | Any viewport media query authored outside the classifier, layout logic re-scattering into CSS |
| Gallery completeness and pairing | `pnpm check:gallery` | A component under `src/components/` missing a gallery registry entry, or a registry/mount key mismatch |
| Ratchets, baselines that only fall or hold | `pnpm check:ratchets` | `GOV-1-ESCAPE` markers, `test.fail(` call sites, `as <Type>` casts in `src/gallery/`, `TODO`/`FIXME` in `src/`, each checked against `scripts/gates/ratchets.baseline` |
| 16px root canary | `tests/ct/canary.spec.ts`, run by `pnpm test:ct` | Root font-size drift from 16px, which would silently shift every em-based breakpoint (VERIFY-2) |
| Em dash ban | `scripts/gates/doctrine.sh` | Any em dash character in `.md`/`.ts`/`.tsx`/`.css` files |

## Repository map

| Path | Holds |
|---|---|
| `src/shell` | Window classifier, `useSizeClasses`, `AppShell`, `PageHost` |
| `src/shape` | Container-token mechanism (`useContainerToken`, `bucketToken`), `standardBands` |
| `src/resolver` | `PageDeclaration` type, `resolvePage`, the pure declaration-to-arrangement function |
| `src/components` | The 7 presentation components, each with its own presentation set and gallery entry |
| `src/apps` | The demo apps (pulse, shelf, reader, mail, tracker, notes), one declarations file plus page components each |
| `src/gallery` | Component registry, gallery mount map, the gated contact-sheet page |
| `src/workbench` | Diagnostic views for allocation, shape, and resolver state, live at `#/workbench` |
| `scripts/gates` | The six CI gate scripts plus the checked-in ratchet baseline |
| `tests` | `tests/unit` (jsdom, pure logic) and `tests/ct` (Playwright component/page tests) |

## Docs

Design rationale, alternatives considered, and the full decision ledger live in the project wiki.

| Doc | Link |
|---|---|
| Getting started | https://github.com/piyushsatti/imposition/wiki/Getting-Started |
| Authoring a page | https://github.com/piyushsatti/imposition/wiki/Authoring-a-Page |
| Authoring a component | https://github.com/piyushsatti/imposition/wiki/Authoring-a-Component |
| Architecture overview | https://github.com/piyushsatti/imposition/wiki/Overview |
| Decisions ledger | https://github.com/piyushsatti/imposition/wiki/Decisions |

## Honest state, no roadmap promises

| Open item | What is unresolved |
|---|---|
| AGENT-2, semantic-oracle gap | No mechanism catches a well-typed but semantically wrong declaration (a field marked `p1` that should be `p3`). Mitigations today are declaration diff review and gallery screenshots, neither automated |
| PAGE-2, declaration schema versioning | The declaration schema is v0, no version negotiation or migration story exists ahead of need |
| PAGE-4, resolver blast-radius containment | No decided policy for containing the blast radius of a resolver change: per-page escape hatch, staged rollout, or nothing, still open |
