#!/usr/bin/env bash
# Fail on innerWidth, innerHeight, matchMedia, visualViewport under
# packages/imposition/src except allowlisted layout viewport module(s).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

SCAN_ROOT="packages/imposition/src"
ALLOWLIST=(
  "packages/imposition/src/react/layoutViewport.ts"
  "packages/imposition/src/react/useSizeClasses.ts"
)

fail=0
patterns='innerWidth|innerHeight|matchMedia|visualViewport'

if [ ! -d "$SCAN_ROOT" ]; then
  echo "check:window-size: OK (no $SCAN_ROOT)"
  exit 0
fi

while IFS= read -r -d '' file; do
  rel="${file#"$ROOT"/}"
  allowed=0
  for a in "${ALLOWLIST[@]}"; do
    if [ "$rel" = "$a" ]; then
      allowed=1
      break
    fi
  done
  if [ "$allowed" -eq 1 ]; then
    continue
  fi
  hits="$(grep -nHE "$patterns" "$file" 2>/dev/null || true)"
  if [ -n "$hits" ]; then
    echo "DOCTRINE FAIL (check:window-size): forbidden window read in $rel" >&2
    echo "$hits" >&2
    fail=1
  fi
done < <(find "$SCAN_ROOT" -type f \( -name '*.ts' -o -name '*.tsx' \) -print0)

if [ "$fail" -ne 0 ]; then
  exit 1
fi

echo "check:window-size: OK"
