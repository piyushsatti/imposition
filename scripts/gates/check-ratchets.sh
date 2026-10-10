#!/usr/bin/env bash
# check:ratchets (05-Verification.md "Unit discipline"/"Vocabulary
# completeness" ratchet language, and 03-Shape.md's GOV-1 ratchet): four
# counters that must never rise without a same-commit edit to the checked-in
# baseline (scripts/gates/ratchets.baseline, plain KEY=VALUE). BSD-safe on
# purpose (macOS ships BSD grep/find/xargs, no -P, no --include reliance),
# same convention as check-responsive.sh/check-gallery.sh, so this runs
# identically on a dev machine and in the pinned Playwright Docker image
# used by CI.
#
# Counters:
#   GOV1_ESCAPE     - `GOV-1-ESCAPE` markers anywhere under src/ (03-Shape.md
#                     GOV-1: component escape-hatch policy). A marker legalizes
#                     one narrow, tagged bypass of the presentation-set/
#                     ladder mechanism; the count may only grow through a new
#                     dated ledger entry, never silently.
#   TEST_FAIL       - literal `test.fail(` call sites under tests/. Today
#                     that is tests/ct/prototypes/arm-b.spec.ts's one call
#                     site, the arm-b evidence pair's expected-failure
#                     marker (non-binding parity check that fails identically
#                     under both SHAPE-1 arms; see that file and its
#                     DECISION.md). A second, unrelated `test.fail(` appearing
#                     anywhere is exactly what this ratchet is for.
#   AS_CAST_GALLERY - `as <Type>` casts in src/gallery/*.ts(x) *code*, not
#                     prose in comments (mount.tsx's GalleryMount<Token>
#                     generic is meant to make these unnecessary end to end;
#                     see that file's own header comment).
#   TODO_FIXME      - TODO/FIXME occurrences in src/ code files (.ts/.tsx/
#                     .js/.jsx/.css). A blunt substring count on purpose,
#                     same as the em-dash/`@media` gates: it will also count
#                     prose that names the file notes/TODO.md, and that is
#                     fine, the ratchet only cares that the count does not
#                     rise unnoticed.
#
# Gate fails loudly when any live count exceeds its baseline. When a live
# count is BELOW its baseline (something got cleaned up since the baseline
# was last recorded), the gate still passes but prints a note: lower the
# baseline in scripts/gates/ratchets.baseline, in the same commit, since
# baselines only ever go down on their own.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

BASELINE_FILE="scripts/gates/ratchets.baseline"

if [ ! -f "$BASELINE_FILE" ]; then
  echo "RATCHET FAIL (check:ratchets): $BASELINE_FILE not found. Every ratchet counter needs a checked-in baseline." >&2
  exit 1
fi

get_baseline() {
  # $1 = KEY. Comment lines start with '#' so they never match "^$1=".
  grep -E "^$1=" "$BASELINE_FILE" 2>/dev/null | tail -n 1 | sed -E "s/^$1=//"
}

fail=0

# --- GOV1_ESCAPE: GOV-1-ESCAPE markers anywhere under src/ ------------------
gov1_escape_count=0
if [ -d apps/demo/src ]; then
  gov1_escape_count="$(find apps/demo/src -type f -print0 2>/dev/null \
    | xargs -0 grep -ohE 'GOV-1-ESCAPE' -- 2>/dev/null | wc -l | tr -d ' ' || true)"
  gov1_escape_count="${gov1_escape_count:-0}"
fi

# --- TEST_FAIL: literal test.fail( call sites under tests/ -----------------
test_fail_count=0
if [ -d apps/demo/tests ]; then
  test_fail_count="$(find apps/demo/tests -type f -print0 2>/dev/null \
    | xargs -0 grep -ohE 'test\.fail\(' -- 2>/dev/null | wc -l | tr -d ' ' || true)"
  test_fail_count="${test_fail_count:-0}"
fi

# --- AS_CAST_GALLERY: `as <Type>` casts in src/gallery/ code, not comments -
# Strip `//` line comments and `/* ... */` block comments first (a small
# POSIX-awk state machine below, run once per file so a block/JSX comment
# spanning multiple lines, e.g. `{/* ... */}`, is fully removed even when
# a continuation line doesn't start with `//` or `*`) so a comment that
# *describes* a cast (e.g. "token as XxxPresentation", or prose that
# happens to use "as" as an English word) is not counted as one; a real
# cast needs a value before `as` and a type name after it. Known residual
# false positive, not fixed here: a string literal containing " as
# <Word>" (e.g. `"value as GalleryEntry not found"`) still counts, same
# blunt-substring tradeoff the TODO_FIXME counter above makes on purpose;
# no such string exists in src/gallery today.
#
# The bracket expression below intentionally opens with a literal `]`
# (`[]0-9A-Za-z_)]`): POSIX bracket expressions can only contain a literal
# `]` as their first character, never as `\]` mid-class (that parses as an
# escape-less backslash followed by a required literal `]`, which never
# matches real code and previously made this counter permanently inert
# under BSD grep). `-ohE | wc -l` (one match per line, like the other three
# counters) is used instead of `-ocE` (matching-*line* count on BSD grep,
# which silently drops `-o` and undercounts multiple casts on one line).
strip_comments_awk='
BEGIN { in_comment = 0 }
{
  line = $0
  out = ""
  while (length(line) > 0) {
    if (in_comment) {
      end = index(line, "*/")
      if (end == 0) { line = "" }
      else { line = substr(line, end + 2); in_comment = 0 }
    } else {
      slc = index(line, "//")
      blkc = index(line, "/*")
      if (slc > 0 && (blkc == 0 || slc < blkc)) {
        out = out substr(line, 1, slc - 1)
        line = ""
      } else if (blkc > 0) {
        out = out substr(line, 1, blkc - 1)
        line = substr(line, blkc + 2)
        in_comment = 1
      } else {
        out = out line
        line = ""
      }
    }
  }
  print out
}'
as_cast_gallery_count=0
if [ -d apps/demo/src/gallery ]; then
  for f in apps/demo/src/gallery/*.ts apps/demo/src/gallery/*.tsx; do
    [ -f "$f" ] || continue
    hits="$(awk "$strip_comments_awk" "$f" \
      | grep -ohE '[]0-9A-Za-z_)][[:space:]]+as[[:space:]]+[A-Za-z_][A-Za-z0-9_<>.]*' 2>/dev/null | wc -l | tr -d ' ' || true)"
    hits="${hits:-0}"
    as_cast_gallery_count=$((as_cast_gallery_count + hits))
  done
fi

# --- TODO_FIXME: TODO/FIXME occurrences in src/ code files ------------------
todo_fixme_count=0
if [ -d apps/demo/src ]; then
  todo_fixme_count="$(find apps/demo/src -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.js' -o -name '*.jsx' -o -name '*.css' \) -print0 2>/dev/null \
    | xargs -0 grep -ohE 'TODO|FIXME' -- 2>/dev/null | wc -l | tr -d ' ' || true)"
  todo_fixme_count="${todo_fixme_count:-0}"
fi

check_ratchet() {
  # $1 = KEY, $2 = label, $3 = live count
  key="$1"
  label="$2"
  current="$3"
  baseline="$(get_baseline "$key")"
  if [ -z "$baseline" ]; then
    echo "RATCHET FAIL (check:ratchets): no $key= entry in $BASELINE_FILE." >&2
    fail=1
    return
  fi
  if [ "$current" -gt "$baseline" ]; then
    echo "RATCHET FAIL (check:ratchets, $label): count rose from baseline $baseline to $current." >&2
    echo "  If this rise is deliberate and reviewed, record it: edit $key=$current in $BASELINE_FILE in the same commit." >&2
    fail=1
  elif [ "$current" -lt "$baseline" ]; then
    echo "RATCHET NOTE (check:ratchets, $label): count fell from baseline $baseline to $current. Lower the baseline in the same commit: edit $key=$current in $BASELINE_FILE." >&2
  fi
}

check_ratchet "GOV1_ESCAPE" "GOV-1-ESCAPE markers in src/" "$gov1_escape_count"
check_ratchet "TEST_FAIL" "test.fail( in tests/" "$test_fail_count"
check_ratchet "AS_CAST_GALLERY" "as-casts in src/gallery/" "$as_cast_gallery_count"
check_ratchet "TODO_FIXME" "TODO/FIXME in src/" "$todo_fixme_count"

if [ "$fail" -ne 0 ]; then
  exit 1
fi

echo "check:ratchets: OK"
