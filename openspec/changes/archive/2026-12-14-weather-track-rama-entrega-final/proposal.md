# Proposal

## Why

La academia exige que la entrega final salga de una rama llamada `feature/entrega-final-PDN`. Hasta el 14 de diciembre de 2026 todo el trabajo estaba en `feature/entrega-2-PDN`, y el PR 14 se había actualizado como entrega final.

## What Changes

- **Rama nueva:** `feature/entrega-final-PDN`, creada desde `af96b31`, el último commit de `feature/entrega-2-PDN`, que ya contiene todo el trabajo final. No hace falta un merge aparte. Se sube a `fork-temp` y pasa a ser la rama de trabajo.
- **Referencias vigentes:** los comandos de clonado del README, de la guía de instalación, de la guía de la demo y de la guía de Google Cloud apuntan a la rama nueva, igual que la sección 0.5 del README. Las menciones históricas a `feature/entrega-2-PDN` quedan como están.
- **Pull requests:**
  - un PR nuevo desde `feature/entrega-final-PDN` a `main` de `LIDR-academy-temp/AI4Devs-finalproject`, con la descripción final;
  - el PR 14 vuelve a su título y su descripción de la Entrega 2, con un enlace al PR nuevo.
- El README y la hoja de ruta registran el PR nuevo.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

Ninguna (`skip_specs: true`).

## Impact

- `readme.md`, `docs/despliegue/instalacion-local.md`, `docs/demo/guion-demo.md`, `docs/despliegue/despliegue-gcp.md` y `docs/plan/hoja-de-ruta-entrega-final.md`.
- Los PR del repositorio de LIDR y la descripción del repositorio, con la aprobación del responsable del 14 de diciembre.
- El pipeline ya corre en `feature/**`, así que la rama nueva tiene integración continua sin cambios.
