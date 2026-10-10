#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "== gate: build imposition =="
bun run --filter imposition build

echo "== gate: pack tarball =="
rm -f artifacts/imposition-0.1.0.tgz
bun run --filter imposition pack
PACKED="$(ls -1 artifacts/imposition-*.tgz | head -1)"
if [ -z "$PACKED" ]; then
  echo "gate fail: no imposition tarball in artifacts/" >&2
  exit 1
fi

echo "== gate: consumer-fixture install from tarball =="
bash scripts/install-consumer-fixture.sh

echo "== gate: typecheck =="
bun run typecheck

echo "== gate: lint =="
bun run lint

echo "== gate: doctrine =="
bash scripts/gates/doctrine.sh

echo "== gate: unit tests =="
bun run test:unit

if [ -z "${CI:-}" ]; then
  export PLAYWRIGHT_BROWSERS_PATH="${HOME}/Library/Caches/ms-playwright"
fi

for port in 5299 5199; do
  if command -v lsof >/dev/null 2>&1; then
    lsof -ti:"$port" | xargs kill -9 2>/dev/null || true
  fi
done
sleep 1

echo "== gate: Playwright acceptance (consumer-fixture) =="
(
  cd apps/consumer-fixture
  PLAYWRIGHT_BROWSERS_PATH="$PLAYWRIGHT_BROWSERS_PATH" bunx playwright test
)

echo "== gate: Playwright demo regression (non-acceptance) =="
(
  cd apps/demo
  bunx playwright test
)

echo "gate: OK"
