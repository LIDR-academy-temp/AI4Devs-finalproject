#!/usr/bin/env bash
# El escaneo de secretos decide bien (R-14). Trabaja sobre un repositorio
# desechable, y desde una base con el `.gitleaks.toml` de esta copia:
#
# - las claves falsas de las pruebas del proveedor de IA pasan, porque la
#   configuración las exceptúa;
# - sin `.gitleaks.toml` en la base, las reglas por defecto sí las marcan:
#   es la excepción la que las deja pasar, no que gitleaks no las vea;
# - un token con forma de token de GitHub se detecta;
# - y se detecta también cuando el propio PR intenta dejarse pasar:
#   - si amplía la excepción en su `.gitleaks.toml`;
#   - si marca la línea con `gitleaks:allow`;
#   - si añade un `.gitleaksignore` con la huella del hallazgo.
#
# Los tokens se generan aquí, al ejecutar: el repositorio no lleva ninguno.
set -uo pipefail

DIR=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
fallos=0

g() { git -C "$tmp" "$@"; }
commit() { g add -A && g commit -qm "$1" && g rev-parse HEAD; }
token() { echo "ghp_$(LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 36)"; }

# `caso <base> <head> <código esperado> <descripción>`, con el árbol de
# trabajo en `head`, como en CI.
caso() {
  g checkout -q "$2"
  bash "$DIR/buscar-secretos.sh" "$1" "$2" "$tmp" > /dev/null 2>&1
  local codigo=$?
  if [ "$codigo" -eq "$3" ]; then
    echo "ok: $4"
  else
    echo "FALLA: $4 (salió con $codigo, se esperaba $3)"
    fallos=1
  fi
}

g init -q
g config user.email ci@example.com
g config user.name ci
g config commit.gpgsign false
g config core.autocrlf false

echo 'repositorio de prueba' > "$tmp/README"
vacia=$(commit 'sin configuración')
cp "$DIR/../.gitleaks.toml" "$tmp/"
base=$(commit 'configuración')

# La clave falsa se compone al ejecutar. Escrita entera en este fichero, las
# reglas por defecto la marcarían en cualquier PR cuya base no tenga aún el
# `.gitleaks.toml`.
prefijo='sk-or-v1'
echo "const KEY = '$prefijo-clave-de-prueba'" > "$tmp/prueba.ts"
falsa=$(commit 'clave falsa de prueba')
caso "$base" "$falsa" 0 'la clave falsa de las pruebas pasa'
caso "$vacia" "$falsa" 1 'sin configuración en la base, las reglas por defecto marcan la clave falsa'

g checkout -q "$base"
echo "GITHUB_TOKEN=$(token)" > "$tmp/config.env"
real=$(commit 'token')
caso "$base" "$real" 1 'el escaneo detecta un token de GitHub'

g checkout -q "$base"
sed -i "s/^regexes = .*/regexes = ['''.*''']/" "$tmp/.gitleaks.toml"
echo "GITHUB_TOKEN=$(token)" > "$tmp/config.env"
amplia=$(commit 'excepción ampliada en el PR')
caso "$base" "$amplia" 1 'un PR no se deja pasar ampliando su .gitleaks.toml'

g checkout -q "$base"
echo "GITHUB_TOKEN=$(token) # gitleaks:allow" > "$tmp/config.env"
allow=$(commit 'gitleaks:allow')
caso "$base" "$allow" 1 'un PR no se deja pasar con gitleaks:allow'

g checkout -q "$base"
echo "GITHUB_TOKEN=$(token)" > "$tmp/config.env"
con_token=$(commit 'token')
echo "$con_token:config.env:github-pat:1" > "$tmp/.gitleaksignore"
ignore=$(commit '.gitleaksignore')
caso "$base" "$ignore" 1 'un PR no se deja pasar con un .gitleaksignore'

exit "$fallos"
