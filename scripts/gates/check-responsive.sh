#!/usr/bin/env bash
# check:responsive (05-Verification gate table): no viewport media queries
# for layout outside the shell stylesheet. App-wide, not page-scoped: any
# module under src/ that authors its own breakpoint fails this, not just
# src/pages/** (02-Allocation).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

SHELL_STYLESHEET="src/index.css"
fail=0

if [ -d src ]; then
  media_hits="$(find src -type f -not -path "$SHELL_STYLESHEET" -print0 2>/dev/null \
    | xargs -0 grep -nHE '@media' -- 2>/dev/null || true)"
  if [ -n "$media_hits" ]; then
    echo "DOCTRINE FAIL (check:responsive): @media found outside $SHELL_STYLESHEET. Layout media queries are shell-only." >&2
    echo "$media_hits" >&2
    fail=1
  fi
fi

if [ "$fail" -ne 0 ]; then
  exit 1
fi

echo "check:responsive: OK"
