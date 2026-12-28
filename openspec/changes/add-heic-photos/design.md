# Design

## Context

- Parte de `add-dive-photos`: subida al guardar, detección de formato por firma con un punto de extensión, procesado con `sharp` y servicio de fotos con permisos.
- Este diseño es la parte de HEIC que tenía `add-dive-photos` antes de dividir el MVP en dos fases.
- Motivación y alcance: ver `proposal.md`. Comportamiento: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- Que una foto HEIC de iPhone se vea igual que una JPEG, sin datos incrustados.

**Non-Goals:**
- Guardar el HEIC original: solo se guarda la versión procesada, como en el resto.

## Decisions

### 1. En el cliente
- `<input type="file" multiple accept="image/jpeg,image/png,image/heic,image/heif,.heic,.heif">`.
- El formato se comprueba por tipo MIME o por extensión, porque algunos navegadores no informan del tipo de los HEIC.
- Las HEIC se añaden con un icono y el nombre del archivo si el navegador no puede mostrarlas.
- **Consecuencia aceptada:** un HEIC dañado solo se detecta en el servidor, al guardar, porque la mayoría de navegadores no saben leer HEIC. Lo cubre el escenario «Archivo dañado» de `dive-photos`.

### 2. En el servidor
- **Formato por contenido**: además de JPEG y PNG, la caja `ftyp` de HEIF con marca `heic`, `heix`, `heim`, `heis`, `mif1` o `msf1`.
- **HEIC → JPEG** con `heic-convert`, que usa libheif en WebAssembly. Hace falta porque las versiones precompiladas de `sharp` no decodifican HEVC por las patentes. La conversión se hace en un *worker thread* para no bloquear el servidor. Después, el procesado de `sharp` es el mismo que para un JPEG.

### 3. Pruebas
- **Jest (unidad)**: detección de las marcas HEIF y HEIC convertido sin EXIF, XMP, IPTC ni GPS y con la orientación correcta.
- **Jest (e2e)**: subida de un HEIC de iPhone del juego de imágenes de prueba.
- **Playwright**: crear una inmersión con un JPEG y un HEIC y verlas en la ficha.
- **A mano**: fotos reales de un iPhone en HEIC, en vertical.

## Risks / Trade-offs

- [Convertir HEIC con WebAssembly es lento: 1 o 2 segundos por foto de 12 MP] → se hace en un *worker thread*, una foto por petición, y la interfaz muestra el progreso.
- [Que un archivo malicioso aproveche un fallo de libheif] → límite de tamaño previo, formato comprobado por firma y libheif actualizada.

## Migration Plan

- Sin migración de datos.

## Open Questions

- Ninguna.
