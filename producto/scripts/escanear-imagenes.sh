#!/usr/bin/env bash
# Escanea imágenes de contenedor con Trivy (S13).
#
#   scripts/escanear-imagenes.sh repogithubmind-web:latest repogithubmind-worker:latest
#
# Umbral progresivo: informa de HIGH y CRITICAL, y solo CRITICAL hace fallar.
# Las excepciones viven en `.trivyignore.yaml`, cada una con su motivo y su
# caducidad.
#
# Sale con 0 si ninguna imagen tiene un CRITICAL sin excepción, con 1 si
# alguna lo tiene, y con 2 si el escaneo no pudo terminar (red, base de datos
# de Trivy, imagen que no existe): un escaneo que no corre no es un verde.
#
# Trivy corre como contenedor fijado por digest y no como `trivy-action`: el
# ecosistema de Trivy estuvo comprometido en marzo de 2026
# (GHSA-69fq-xp46-6x23), y un digest no se mueve. Dependabot no ve las
# imágenes que se lanzan con `docker run`, así que la versión se revisa a mano.
set -euo pipefail
export MSYS_NO_PATHCONV=1

TRIVY='aquasec/trivy:0.76.2@sha256:8f6bb947dbc528902e11f2f5be52f7b519f6a39d5d148f41166f2040499768fb'
RAIZ=$(cd "$(dirname "$0")/.." && { pwd -W 2>/dev/null || pwd; })
CACHE=${TRIVY_CACHE:-rgm-trivy-cache}

[ "$#" -gt 0 ] || { echo "uso: $0 imagen [imagen...]" >&2; exit 2; }

trivy() {
  docker run --rm \
    -v /var/run/docker.sock:/var/run/docker.sock \
    -v "$CACHE:/root/.cache" \
    -v "$RAIZ/.trivyignore.yaml:/trivyignore.yaml:ro" \
    "$TRIVY" image --quiet --scanners vuln --ignorefile /trivyignore.yaml "$@"
}

criticas=0
for imagen in "$@"; do
  if ! informe=$(trivy --severity HIGH,CRITICAL --format table --table-mode detailed --exit-code 0 "$imagen"); then
    echo "escanear-imagenes: Trivy no pudo escanear $imagen" >&2
    exit 2
  fi
  echo "== $imagen: HIGH y CRITICAL"
  echo "${informe:-ninguna}"
  if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
    printf '### Trivy · `%s`\n\nHIGH y CRITICAL; solo CRITICAL hace fallar.\n\n```\n%s\n```\n' \
      "$imagen" "${informe:-ninguna}" >> "$GITHUB_STEP_SUMMARY"
  fi

  set +e
  trivy --severity CRITICAL --format table --table-mode detailed --exit-code 3 "$imagen" > /dev/null
  codigo=$?
  set -e
  case "$codigo" in
    0) ;;
    3)
      echo "escanear-imagenes: CRITICAL sin excepción en $imagen" >&2
      criticas=1
      ;;
    *)
      echo "escanear-imagenes: Trivy no pudo escanear $imagen (código $codigo)" >&2
      exit 2
      ;;
  esac
done
exit "$criticas"
