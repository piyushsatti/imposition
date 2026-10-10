#!/usr/bin/env bash
# check:gallery (05-Verification.md gate table, "Gallery completeness
# (VERIFY-1)", hard fail, no ratchet grace period): every directory under
# src/components/ must have an entry in the gallery registry
# (src/gallery/registry.ts), matched by directory name against the
# registry's own `name:` field. A component without a gallery entry fails
# this gate with a loud message, per the build task's own wording. Also
# checks that registry.ts's entries and mount.tsx's GALLERY_MOUNTS keys
# match exactly, both directions: a registry entry with no mount function
# throws at runtime in gallery.tsx (its own `if (!mount) throw` guard), and
# a mount function with no registry entry never renders in the gallery
# page at all, so both are gate failures here rather than left to be
# discovered live. BSD-safe on purpose (macOS ships BSD grep/xargs, no -P,
# no --include reliance), same convention as
# scripts/gates/check-responsive.sh, so this runs identically on a dev
# machine and in the pinned Playwright Docker image used by CI.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

REGISTRY="apps/demo/src/gallery/registry.ts"
MOUNT="apps/demo/src/gallery/mount.tsx"
fail=0

if [ ! -f "$REGISTRY" ]; then
  echo "DOCTRINE FAIL (check:gallery): $REGISTRY not found. Every component under src/components/ must be registered there (VERIFY-1)." >&2
  exit 1
fi

if [ ! -f "$MOUNT" ]; then
  echo "DOCTRINE FAIL (check:gallery): $MOUNT not found. Every registry.ts entry needs a matching GALLERY_MOUNTS render function there (VERIFY-1)." >&2
  exit 1
fi

found=0
if [ -d apps/demo/src/components ]; then
  for dir in apps/demo/src/components/*/; do
    [ -d "$dir" ] || continue
    found=1
    name="$(basename "$dir")"
    if ! grep -qE "name:[[:space:]]*\"$name\"" "$REGISTRY"; then
      echo "DOCTRINE FAIL (check:gallery): apps/demo/src/components/$name has no entry in $REGISTRY. Every component must appear in the gallery (VERIFY-1, gated entry, 05-Verification.md). Add a GalleryEntry with name: \"$name\"." >&2
      fail=1
    fi
  done
fi

if [ "$found" -eq 0 ]; then
  echo "DOCTRINE FAIL (check:gallery): no directories found under apps/demo/src/components/; this gate has nothing to verify and must not report OK vacuously (VERIFY-1, hard fail, no ratchet grace period)." >&2
  fail=1
fi

# registry.ts's own `name: "..."` entries, one per line.
registry_names="$(grep -oE 'name:[[:space:]]*"[^"]+"' "$REGISTRY" | sed -E 's/.*"([^"]+)".*/\1/' | sort -u)"

# mount.tsx's GALLERY_MOUNTS keys: lines shaped like `  "key":`, whether the
# arrow function's `(token) =>` opens on the same line or wraps to the next
# (import lines quote module paths as `from "..."`, never a line that
# *starts*, after leading whitespace, with a quoted key and a colon, so
# this does not false-match those).
mount_keys="$(grep -oE '^[[:space:]]*"[a-zA-Z0-9_-]+":' "$MOUNT" | sed -E 's/^[[:space:]]*"([^"]+)".*/\1/' | sort -u)"

if [ -z "$mount_keys" ]; then
  echo "DOCTRINE FAIL (check:gallery): no GALLERY_MOUNTS keys found in $MOUNT; this gate cannot verify registry/mount parity vacuously (VERIFY-1)." >&2
  fail=1
else
  for name in $registry_names; do
    if ! printf '%s\n' "$mount_keys" | grep -qxF "$name"; then
      echo "DOCTRINE FAIL (check:gallery): $REGISTRY has entry \"$name\" with no matching GALLERY_MOUNTS[\"$name\"] in $MOUNT (VERIFY-1). Add a mount function for \"$name\"." >&2
      fail=1
    fi
  done

  for key in $mount_keys; do
    if ! printf '%s\n' "$registry_names" | grep -qxF "$key"; then
      echo "DOCTRINE FAIL (check:gallery): $MOUNT has GALLERY_MOUNTS[\"$key\"] with no matching registry entry in $REGISTRY (VERIFY-1). Add a GalleryEntry with name: \"$key\", or remove the orphaned mount." >&2
      fail=1
    fi
  done
fi

if [ "$fail" -ne 0 ]; then
  exit 1
fi

echo "check:gallery: OK"
