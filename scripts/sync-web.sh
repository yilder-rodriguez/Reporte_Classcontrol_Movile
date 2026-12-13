#!/usr/bin/env bash
set -euo pipefail

# Package the latest committed source from the web repository's main branch.
# CLASSCONTROL_WEB_SOURCE can select a local checkout for testing unpushed work.
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd -- "$SCRIPT_DIR/.." && pwd)"
SOURCE_REPO_URL="${CLASSCONTROL_WEB_REPO:-https://github.com/yilder-rodriguez/Reporte_Classcontrol.git}"
SOURCE_BRANCH="${CLASSCONTROL_WEB_BRANCH:-main}"
cd "$PROJECT_DIR"

if [[ -n "${CLASSCONTROL_WEB_SOURCE:-}" ]]; then
  SOURCE_DIR="$CLASSCONTROL_WEB_SOURCE"
else
  if ! command -v git >/dev/null 2>&1; then
    echo "Necesitas instalar Git para descargar la rama $SOURCE_BRANCH." >&2
    exit 1
  fi
  TEMP_DIR="$(mktemp -d)"
  trap 'rm -rf "$TEMP_DIR"' EXIT
  echo "Descargando la última versión de $SOURCE_BRANCH desde GitHub..."
  git clone --quiet --depth 1 --single-branch --branch "$SOURCE_BRANCH" "$SOURCE_REPO_URL" "$TEMP_DIR/source"
  SOURCE_DIR="$TEMP_DIR/source"
fi

if [[ ! -f "$SOURCE_DIR/index.html" ]]; then
  echo "No encuentro index.html en: $SOURCE_DIR" >&2
  echo "Verifica la rama o define CLASSCONTROL_WEB_SOURCE con la ruta de un clon local." >&2
  exit 1
fi

mkdir -p www
rm -rf www/assets www/js www/style
cp -a "$SOURCE_DIR/index.html" www/index.html
cp -a "$SOURCE_DIR/assets" www/assets
cp -a "$SOURCE_DIR/js" www/js
cp -a "$SOURCE_DIR/style" www/style
echo "Archivos web sincronizados desde la rama $SOURCE_BRANCH a www/."
