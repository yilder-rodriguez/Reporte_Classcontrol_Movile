#!/usr/bin/env bash
set -euo pipefail

# The working web repository is a sibling folder. Override CLASSCONTROL_WEB_SOURCE
# when the clone lives elsewhere on this computer.
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd -- "$SCRIPT_DIR/.." && pwd)"
SOURCE_DIR="${CLASSCONTROL_WEB_SOURCE:-$PROJECT_DIR/../Reporte_Classcontrol}"
cd "$PROJECT_DIR"

if [[ ! -f "$SOURCE_DIR/index.html" ]]; then
  echo "No encuentro index.html en: $SOURCE_DIR" >&2
  echo "Define CLASSCONTROL_WEB_SOURCE con la ruta de tu clon Reporte_Classcontrol." >&2
  exit 1
fi

mkdir -p www
rm -rf www/assets www/js www/style
cp -a "$SOURCE_DIR/index.html" www/index.html
cp -a "$SOURCE_DIR/assets" www/assets
cp -a "$SOURCE_DIR/js" www/js
cp -a "$SOURCE_DIR/style" www/style
echo "Archivos web sincronizados desde $SOURCE_DIR a www/."
