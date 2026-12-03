#!/usr/bin/env bash
# Busca secretos con gitleaks en los commits de un PR (S13).
#
#   scripts/buscar-secretos.sh <base> <head> [repositorio]
#
# Escanea los commits de `base..head`. Un PR no puede dejarse pasar a sí mismo
# por ninguna de las tres vías que gitleaks admite:
#
# - la configuración es el `.gitleaks.toml` **de `base`**, no el del PR. Si
#   `base` no tiene el fichero, se usan las reglas por defecto;
# - se ignoran los comentarios `gitleaks:allow` (`--ignore-gitleaks-allow`);
# - gitleaks lee un `.gitleaksignore` vacío. Además escanea un repositorio con
#   el árbol de trabajo vacío y solo `base` y `head`, porque también lee el
#   `.gitleaksignore` de la raíz del repositorio, y el de un checkout sería el
#   del PR.
#
# Sale con 0 si no encuentra nada, con 1 si encuentra algún secreto (lo
# imprime redactado) y con 2 si no pudo escanear. Eso incluye un commit que
# no existe, gitleaks que no corre, o un recuento de commits escaneados que no
# coincide con el del rango. gitleaks sale con 0 y «no leaks found» cuando git
# falla dentro del contenedor, y un escaneo que no corre no es un verde.
#
# gitleaks corre como contenedor fijado por digest. Dependabot no ve las
# imágenes que se lanzan con `docker run`, así que la versión se revisa a mano.
set -euo pipefail
export MSYS_NO_PATHCONV=1

GITLEAKS='ghcr.io/gitleaks/gitleaks:v8.30.1@sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f'

[ "$#" -ge 2 ] || { echo "uso: $0 <base> <head> [repositorio]" >&2; exit 2; }
repo=$(cd "${3:-.}" && git rev-parse --show-toplevel)
base=$(git -C "$repo" rev-parse --verify --quiet "$1^{commit}") || { echo "buscar-secretos: no existe el commit $1" >&2; exit 2; }
head=$(git -C "$repo" rev-parse --verify --quiet "$2^{commit}") || { echo "buscar-secretos: no existe el commit $2" >&2; exit 2; }

trabajo=$(mktemp -d)
trap 'rm -rf "$trabajo"' EXIT
# En Git Bash (Windows), Docker necesita `C:/...`; en Linux, la ruta tal cual.
ruta_docker() { (cd "$(dirname "$1")" && echo "$({ pwd -W 2>/dev/null || pwd; })/$(basename "$1")"); }

if git -C "$repo" cat-file -e "$base:.gitleaks.toml" 2>/dev/null; then
  git -C "$repo" show "$base:.gitleaks.toml" > "$trabajo/gitleaks.toml"
  origen="la de $base"
else
  printf '[extend]\nuseDefault = true\n' > "$trabajo/gitleaks.toml"
  origen="las reglas por defecto"
fi
: > "$trabajo/gitleaksignore"

# gitleaks solo cuenta los commits que añaden alguna línea: los que solo
# borran, los binarios y las fusiones no entran en su recuento.
esperados=0
for commit in $(git -C "$repo" rev-list --no-merges "$base..$head"); do
  if git -C "$repo" show --numstat --format= "$commit" | awk '$1 ~ /^[0-9]+$/ && $1 > 0 { s = 1 } END { exit !s }'; then
    esperados=$((esperados + 1))
  fi
done
echo "buscar-secretos: $base..$head, $esperados commits con líneas añadidas, configuración: $origen"

# El repositorio que escanea gitleaks se construye dentro del contenedor, con
# el árbol de trabajo vacío y solo `base` y `head`, traídos del repositorio
# original montado en solo lectura (su directorio git común, que en un
# worktree es el del checkout principal).
fuente=$(cd "$repo" && cd "$(git rev-parse --git-common-dir)" && { pwd -W 2>/dev/null || pwd; })
set +e
docker run --rm --entrypoint sh \
  -e GIT_CONFIG_COUNT=1 -e GIT_CONFIG_KEY_0=safe.directory -e 'GIT_CONFIG_VALUE_0=*' \
  -e BASE="$base" -e HEAD_SHA="$head" \
  -v "$fuente:/fuente.git:ro" \
  -v "$(ruta_docker "$trabajo/gitleaks.toml"):/gitleaks.toml:ro" \
  -v "$(ruta_docker "$trabajo/gitleaksignore"):/gitleaksignore:ro" \
  "$GITLEAKS" -c '
    set -e
    git init -q /repo
    git -C /repo fetch -q --no-tags /fuente.git "$BASE:refs/heads/base" "$HEAD_SHA:refs/heads/head"
    git -C /repo symbolic-ref HEAD refs/heads/head
    set +e
    gitleaks git /repo --log-opts="$BASE..$HEAD_SHA" --config /gitleaks.toml \
      --gitleaks-ignore-path /gitleaksignore --ignore-gitleaks-allow \
      --redact --verbose --no-banner --no-color --exit-code 3
  ' > "$trabajo/salida.txt" 2>&1
codigo=$?
set -e
cat "$trabajo/salida.txt"
escaneados=$(sed -n 's/.* \([0-9][0-9]*\) commits scanned.*/\1/p' "$trabajo/salida.txt" | tail -1)
if grep -q ' ERR ' "$trabajo/salida.txt" || [ "${escaneados:-x}" != "$esperados" ]; then
  echo "buscar-secretos: gitleaks escaneó ${escaneados:-ningún} commit(s) de $esperados, o dio errores" >&2
  exit 2
fi
case "$codigo" in
  0) echo "buscar-secretos: ninguno" ;;
  3) echo "buscar-secretos: secretos en $base..$head" >&2; exit 1 ;;
  *) echo "buscar-secretos: gitleaks no pudo correr (código $codigo)" >&2; exit 2 ;;
esac
