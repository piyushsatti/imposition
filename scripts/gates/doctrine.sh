#!/usr/bin/env bash
# Doctrine gates (SUB-1, SUB-3): structural regex checks that back the written
# invariants. POSIX/BSD-safe on purpose (macOS ships BSD grep/xargs, no -P,
# no --include reliance) so this runs identically on a dev machine and in the
# pinned Playwright Docker image used by CI.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

fail=0

# --- SUB-1: no px font-size in CSS -----------------------------------------
# rem/em only for font sizes; px font-size is banned.
css_hits="$(find packages/imposition/src apps/demo/src -type f -name '*.css' -print0 2>/dev/null \
  | xargs -0 grep -nHE 'font-size[[:space:]]*:[[:space:]]*[0-9]+px' -- 2>/dev/null || true)"
if [ -n "$css_hits" ]; then
  echo "DOCTRINE FAIL (SUB-1): px font-size in CSS. Use rem/em only." >&2
  echo "$css_hits" >&2
  fail=1
fi

# --- SUB-1: no px font-size in inline styles (fontSize: '16px') ------------
inline_hits="$(find packages/imposition/src apps/demo/src -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.js' -o -name '*.jsx' \) -print0 2>/dev/null \
  | xargs -0 grep -nHE "fontSize[[:space:]]*:[[:space:]]*['\"][0-9]+px" -- 2>/dev/null || true)"
if [ -n "$inline_hits" ]; then
  echo "DOCTRINE FAIL (SUB-1): px font-size in an inline style. Use rem/em only." >&2
  echo "$inline_hits" >&2
  fail=1
fi

# --- check:responsive (05-Verification gate table) -------------------------
# Delegates to the standalone gate so `pnpm check:responsive` and the
# aggregate doctrine run enforce the identical, single-sourced check.
if ! bash "$ROOT/scripts/gates/check-responsive.sh"; then
  fail=1
fi

# --- check:gallery (05-Verification gate table, VERIFY-1) ------------------
# Delegates to the standalone gate so `pnpm check:gallery` and the aggregate
# doctrine run enforce the identical, single-sourced check.
if ! bash "$ROOT/scripts/gates/check-gallery.sh"; then
  fail=1
fi

# --- check:ratchets (05-Verification ratchet language, GOV-1) --------------
# Delegates to the standalone gate so `pnpm check:ratchets` and the
# aggregate doctrine run enforce the identical, single-sourced check.
if ! bash "$ROOT/scripts/gates/check-ratchets.sh"; then
  fail=1
fi

if ! bash "$ROOT/scripts/gates/check-window-size.sh"; then
  fail=1
fi

# --- No em dashes in any doc/comment ----------------------------------------
em_dash="$(printf '\xe2\x80\x94')"
em_dash_hits="$(find . -type f \
    \( -name '*.md' -o -name '*.ts' -o -name '*.tsx' -o -name '*.css' \) \
    -not -path './node_modules/*' -not -path './.git/*' -print0 2>/dev/null \
  | xargs -0 grep -lF "$em_dash" -- 2>/dev/null || true)"
if [ -n "$em_dash_hits" ]; then
  echo "DOCTRINE FAIL: em dash character found. Use a colon, comma, period, or en dash." >&2
  echo "$em_dash_hits" >&2
  fail=1
fi

if [ "$fail" -ne 0 ]; then
  exit 1
fi

echo "doctrine gates: OK"
