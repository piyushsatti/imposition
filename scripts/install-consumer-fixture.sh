#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FIXTURE="$ROOT/apps/consumer-fixture"
TGZ="$ROOT/artifacts/imposition-0.1.0.tgz"
if [ ! -f "$TGZ" ]; then
  echo "install-consumer-fixture: missing $TGZ" >&2
  exit 1
fi
cd "$FIXTURE"
bun install --ignore-scripts
rm -rf node_modules/imposition
mkdir -p node_modules/imposition
tar -xzf "$TGZ" -C node_modules/imposition --strip-components=1
echo "install-consumer-fixture: OK"
