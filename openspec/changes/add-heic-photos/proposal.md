# Proposal

> **Fase 2.** Este cambio está aplazado a después del MVP (§4.3 del PRD). No se implementa hasta que el MVP esté terminado.

## Why

En el MVP solo se admiten fotos JPEG y PNG (`add-dive-photos`). Los iPhone guardan por defecto en HEIC, y RF-16 pide aceptar las fotos tal como salen del móvil. Este cambio añade HEIC. Es la parte aplazada de las fotos de la épica **E2 — Registro de inmersiones**.

**Cubre:** historia **HU-22** (CA-2) y la parte de **RF-16** sobre HEIC. Amplía **HU-23** (formatos admitidos).

**Depende de** `add-dive-photos`.

## What Changes

- **Fotos HEIC** (HU-22 CA-2): se admiten tal como salen del iPhone, se convierten a JPEG en el servidor y se ven en cualquier navegador, sin datos incrustados.
- En el formulario, una foto HEIC que el navegador no puede mostrar aparece con un icono y su nombre en lugar de la miniatura.
- Los formatos admitidos pasan a ser JPEG, PNG y HEIC.

## Capabilities

### New Capabilities
- Ninguna.

### Modified Capabilities
- `dive-photos`: admite también HEIC.

## Impact

- **Backend**: detección de HEIF por firma y conversión HEIC → JPEG en un *worker thread*. Dependencia nueva: `heic-convert`, prevista en el stack ("una librería aparte para convertir HEIC").
- **Frontend**: el selector acepta HEIC y muestra un icono si no hay miniatura.

## Fuera de este cambio

- Nada más de las fotos.
