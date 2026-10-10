#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PKG="$ROOT/packages/imposition"
OUT="$ROOT/artifacts"

mkdir -p "$OUT"
cd "$PKG"
bun pm pack --destination "$OUT"
LATEST="$(ls -t "$OUT"/imposition-*.tgz 2>/dev/null | head -1)"
if [ -z "$LATEST" ]; then
  echo "pack-imposition: no tarball produced" >&2
  exit 1
fi
if [ "$LATEST" != "$OUT/imposition-0.1.0.tgz" ]; then
  cp "$LATEST" "$OUT/imposition-0.1.0.tgz"
fi
echo "packed: $OUT/imposition-0.1.0.tgz"
