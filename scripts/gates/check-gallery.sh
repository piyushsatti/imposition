#!/usr/bin/env bash
# check:gallery (05-Verification.md gate table, "Gallery completeness
# (VERIFY-1)", hard fail, no ratchet grace period): every directory under
# src/components/ must have an entry in the gallery registry
# (src/gallery/registry.ts), matched by directory name against the
# registry's own `name:` field. A component without a gallery entry fails
# this gate with a loud message, per the build task's own wording. BSD-safe
# on purpose (macOS ships BSD grep/xargs, no -P, no --include reliance), same
# convention as scripts/gates/check-responsive.sh, so this runs identically
# on a dev machine and in the pinned Playwright Docker image used by CI.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

REGISTRY="src/gallery/registry.ts"
fail=0

if [ ! -f "$REGISTRY" ]; then
  echo "DOCTRINE FAIL (check:gallery): $REGISTRY not found. Every component under src/components/ must be registered there (VERIFY-1)." >&2
  exit 1
fi

found=0
if [ -d src/components ]; then
  for dir in src/components/*/; do
    [ -d "$dir" ] || continue
    found=1
    name="$(basename "$dir")"
    if ! grep -qE "name:[[:space:]]*\"$name\"" "$REGISTRY"; then
      echo "DOCTRINE FAIL (check:gallery): src/components/$name has no entry in $REGISTRY. Every component must appear in the gallery (VERIFY-1, gated entry, 05-Verification.md). Add a GalleryEntry with name: \"$name\"." >&2
      fail=1
    fi
  done
fi

if [ "$found" -eq 0 ]; then
  echo "DOCTRINE FAIL (check:gallery): no directories found under src/components/; this gate has nothing to verify and must not report OK vacuously (VERIFY-1, hard fail, no ratchet grace period)." >&2
  fail=1
fi

if [ "$fail" -ne 0 ]; then
  exit 1
fi

echo "check:gallery: OK"
