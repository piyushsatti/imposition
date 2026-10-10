# imposition monorepo

Bun workspace for the **imposition** layout library and reference apps.

| Path | Role |
| --- | --- |
| `packages/imposition` | Publishable library (`imposition`, `imposition/react`, `imposition/styles.css`) |
| `apps/demo` | Reference demo (pulse, mail, gallery, workbench, prototypes) |
| `apps/consumer-fixture` | Minimal consumer; installs **packed tarball** (`file:../../artifacts/imposition-0.1.0.tgz`) |

## Commands

```bash
bun install
bun run gate
```

**`gate` order:** build package → pack tarball → reinstall consumer-fixture from tgz → typecheck → lint → doctrine (including `@media` ban on `packages/imposition/src` and `apps/demo/src`, and window-size allowlist) → unit tests (package, then demo) → **Playwright acceptance** (consumer-fixture) → **Playwright demo regression** (non-acceptance).

## Tests

- **Acceptance:** `packages/imposition/tests/unit` + doctrine + `apps/consumer-fixture/tests` (phone shell)
- **Demo regression:** `apps/demo/tests/ct` (boundary viewports, gallery, workbench)

## Doctrine notes

Any `@media` under scanned trees fails CI, including `prefers-reduced-motion`. Layout size input is the classifier only.

See `packages/imposition/README.md` for adoption steps and phone guarantees.
