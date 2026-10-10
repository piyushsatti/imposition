#!/usr/bin/env bash
# check:responsive (05-Verification gate table): no viewport media queries
# for layout outside the shell stylesheet. App-wide, not page-scoped: any
# module under src/ that authors its own breakpoint fails this, not just
# src/pages/** (02-Allocation).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

fail=0

# No exemptions: the whole point of this gate is that the classifier is the
# only allowed size input, so any @media anywhere under src/ fails it,
# including src/index.css (review finding, 2026-08-09: a prior carve-out for
# index.css contradicted this file's own header comment and the house rule).
for scan in packages/imposition/src apps/demo/src; do
  if [ ! -d "$scan" ]; then
    continue
  fi
  media_hits="$(find "$scan" -type f -print0 2>/dev/null \
    | xargs -0 grep -nHE '@media' -- 2>/dev/null || true)"
  if [ -n "$media_hits" ]; then
    echo "DOCTRINE FAIL (check:responsive): @media found in $scan/. Layout media queries are not allowed; the classifier is the only allowed size input." >&2
    echo "$media_hits" >&2
    fail=1
  fi
done

if [ "$fail" -ne 0 ]; then
  exit 1
fi

echo "check:responsive: OK"
