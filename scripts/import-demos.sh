#!/usr/bin/env bash
# Importa snapshots fuente sin modificar las demos originales. Por defecto exige modo explícito.
set -euo pipefail
if [[ $# -ne 3 || ( "$1" != "--dry-run" && "$1" != "--apply" ) ]]; then
  echo "Uso: bash $0 --dry-run|--apply /ruta/presentacion /ruta/poc" >&2; exit 2
fi
mode="$1"
command -v rsync >/dev/null || { echo 'Instala rsync en WSL primero.' >&2; exit 1; }
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)"
[[ -f "$root/AGENTS.md" && -d "$root/demo" ]] || { echo 'Ejecuta desde el kit/repositorio correcto.' >&2; exit 1; }
commercial="$(realpath -e -- "$2")"; poc="$(realpath -e -- "$3")"
[[ "$commercial" != "$poc" ]] || { echo 'Las dos fuentes deben ser distintas.' >&2; exit 1; }
for src in "$commercial" "$poc"; do
  [[ -d "$src" ]] || { echo "No es carpeta: $src" >&2; exit 1; }
  [[ -f "$src/package.json" || -f "$src/index.html" || -f "$src/composer.json" ]] || { echo "No parece raíz de una demo: $src" >&2; exit 1; }
  case "$root/" in "$src/"*) echo 'La fuente no puede contener el proyecto destino.' >&2; exit 1;; esac
  case "$src/" in "$root/demo/"*) echo 'No importar desde demo/ del mismo repo.' >&2; exit 1;; esac
done
# No seguir/copiar symlinks, ni borrar, ni sobreescribir archivos previos. Revisar manualmente el resultado.
opts=( -rt --no-links --ignore-existing --itemize-changes
  --exclude='.git' --exclude='.gitmodules' --exclude='node_modules' --exclude='vendor'
  --exclude='dist' --exclude='build' --exclude='.next' --exclude='.nuxt' --exclude='.vercel' --exclude='.cache'
  --exclude='coverage' --exclude='test-results' --exclude='playwright-report'
  --exclude='.env*' --exclude='.npmrc' --exclude='*.pem' --exclude='*.key' --exclude='*.p12' --exclude='*.pfx'
  --exclude='*.sqlite*' --exclude='*.db' --exclude='*.sql' --exclude='*.log'
  --exclude='uploads/' --exclude='screenshots/' --exclude='captures/' --exclude='storage/' --exclude='data/'
  --exclude='*.pdf' --exclude='*.docx' --exclude='*.csv' --exclude='*.xlsx' --exclude='*.ogg'
  --exclude='credentials*.json' --exclude='secrets*.json' --exclude='.DS_Store' )
[[ "$mode" == --dry-run ]] && opts+=(--dry-run)
for pair in commercial measurement-poc; do
  if [[ "$pair" == commercial ]]; then src="$commercial"; else src="$poc"; fi
  dest="$root/demo/$pair"
  [[ ! -L "$dest" && ! -L "$root/demo" ]] || { echo 'Destino enlazado; abortando.' >&2; exit 1; }
  [[ -d "$dest" ]] || { echo "Falta directorio destino: $dest" >&2; exit 1; }
  if [[ -n "$(find "$dest" -mindepth 1 ! -name .gitkeep -print -quit)" ]]; then
    echo "AVISO: $dest ya contiene archivos. No se sobreescribirán; para refrescar, crea snapshot limpio manualmente."
  fi
  echo "--- $mode: $src -> $dest"
  rsync "${opts[@]}" -- "$src/" "$dest/"
done
echo 'Revisa manualmente secretos, datos y derechos de imágenes antes de añadir a Git. No se copiarán dependencias ni se ejecutará código.'
