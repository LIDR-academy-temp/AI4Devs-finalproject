#!/usr/bin/env bash
# El escaneo de imágenes muerde (R-14): sobre una imagen con CRITICAL
# conocidos, `escanear-imagenes.sh` tiene que salir con 1 y nombrarla. Con 0,
# el umbral no corta; con 2, el escaneo ni siquiera corrió.
#
# Alpine 3.10 está fuera de soporte desde 2021: sus CRITICAL no van a
# desaparecer, y pesa menos de 3 MB.
set -uo pipefail

CANARIO='alpine:3.10@sha256:451eee8bedcb2f029756dc3e9d73bab0e7943c1ac55cff3a4861c52a0fdd3e98'
DIR=$(cd "$(dirname "$0")" && pwd)

salida=$(GITHUB_STEP_SUMMARY='' bash "$DIR/escanear-imagenes.sh" "$CANARIO" 2>&1 > /dev/null)
codigo=$?
if [ "$codigo" -eq 1 ] && grep -q 'CRITICAL sin excepción' <<< "$salida"; then
  echo "ok: escanear-imagenes.sh sale con 1 sobre $CANARIO"
else
  echo "FALLA: el escaneo no muerde: sobre $CANARIO salió con $codigo"
  printf '%s\n' "$salida"
  exit 1
fi
