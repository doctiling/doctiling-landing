#!/bin/sh
# @doctiling/ui (design system) is a peer dependency that lives in the private
# doctiling-studio repo as a raw-TS workspace package. The consumer resolves it
# from its own workspace; this repo's typecheck and tests resolve it through
# the `.ui` symlink, pointed at a doctiling-studio checkout:
#   DOCTILING_UI_DIR=/path/to/doctiling-studio/packages/ui   (CI: sparse checkout)
#   default: ../studio/packages/ui                            (doctiling/ workspace layout)
set -eu
ROOT=$(cd "$(dirname "$0")/.." && pwd)
UI=${DOCTILING_UI_DIR:-"$ROOT/../studio/packages/ui"}
[ -f "$UI/package.json" ] || {
  echo "link-ui: no @doctiling/ui at $UI — clone doctiling-studio next to this repo or set DOCTILING_UI_DIR" >&2
  exit 1
}
rm -f "$ROOT/.ui"
ln -s "$(cd "$UI" && pwd)" "$ROOT/.ui"
echo "link-ui: .ui -> $(readlink "$ROOT/.ui")"
