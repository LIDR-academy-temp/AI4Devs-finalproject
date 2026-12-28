# Proposal

## Why

Las fotos son lo que más ilustra una inmersión y lo que hará atractivas las vistas previas al compartir (RF-45). Este cambio es el segundo bloque de la épica **E2 — Registro de inmersiones**. Permite adjuntar hasta 5 fotos JPEG o PNG, sin exponer los datos de ubicación y aparato que llevan dentro. Forma parte del **MVP**; las fotos HEIC del iPhone quedan para la fase 2 (`add-heic-photos`).

**Cubre:** épica E2, historias **HU-22 y HU-23**, y el requisito **RF-16**. Contribuye a **RNF-6** (las fotos de una privada solo para su autor) y es parte del flujo de éxito **C-2** (crear una inmersión con una imagen o más).

**Depende de** `add-dive-records` (inmersiones, formulario, ficha y participante del borrado de la cuenta).

## What Changes

- **Adjuntar fotos** al crear o editar:
  - hasta 5 por inmersión, de hasta 5 MB cada una, en JPEG o PNG;
  - se pueden elegir varias de la galería a la vez o hacer una con la cámara;
  - se pueden quitar antes de guardar o al editar, y queda sitio para otra.
- **Rechazo con motivo** (HU-23): más de 5 MB, la sexta, un formato no admitido o un archivo dañado. De una selección mixta entran las válidas y las que caben, y de cada rechazada se dice cuál es y por qué. Nunca se pierde lo escrito ni las fotos ya añadidas.
- **Subida al guardar**:
  - primero se guarda la inmersión y después se suben las fotos una a una, con su progreso a la vista;
  - si una falla, la inmersión queda guardada con las demás, se indica cuál ha fallado y por qué, y se puede reintentar en el momento o volver a añadirla editando;
  - un corte de conexión no hace perder las fotos pendientes.
- **Procesado en el servidor**: cada foto se orienta según cómo se hizo, se convierte a JPEG y se le **quitan todos los datos incrustados** (ubicación, aparato, fecha). Solo se guarda la versión procesada.
- **Orden fijo**: las fotos se ven en el orden en que se añadieron, sin reordenar. La primera será la de la vista previa al compartir (E6).
- **Acceso controlado**: las fotos no se sirven desde una carpeta pública. El backend comprueba los permisos en cada petición, y las fotos de una privada solo las ve su autor.
- **Fotos en la ficha** del autor, con un texto alternativo automático: «Foto 1 de *título*».
- **Borrado de los ficheros** al eliminar una inmersión o al borrar la cuenta.

## Capabilities

### New Capabilities
- `dive-photos`: adjuntar, rechazar, subir, procesar, ordenar, mostrar, servir con permisos y borrar las fotos de una inmersión.

### Modified Capabilities
- Ninguna en `openspec/specs/`. Las fotos en el formulario, en la ficha y en el borrado de una inmersión o de la cuenta amplían `dive-records` y `account-removal`, aún sin archivar: se especifican en `dive-photos`.

## Impact

- **Backend**:
  - tabla de fotos y módulo `photos`, con rutas bajo `/api/dives/:id/photos` y `/api/photos/:id`;
  - una capa de almacenamiento propia con una implementación en el disco local (`backend/uploads/`, que ya no se versiona);
  - una política de acceso a las inmersiones que E4, E6 y E7 ampliarán.
- **Dependencias**: `sharp`, para procesar las imágenes, prevista en el stack. La librería para convertir HEIC llega con `add-heic-photos`.
- **Frontend**: selector de fotos en `DiveForm` con miniaturas, avisos de rechazo y progreso de subida, y galería en la ficha. Textos en los dos idiomas.
- **Configuración**: la carpeta de subidas (`UPLOADS_DIR`), sin secretos.

## Fuera de este cambio

- **Vista previa pública con la primera foto** para quien no tiene sesión (RF-45, RF-46): E6. Este cambio deja la política de acceso preparada para ello.
- **Ver las fotos de inmersiones públicas de otros**: E4, con sus reglas de bloqueo y moderación.
- **Moderación y fotos de inmersiones ocultas**: E7.
- **Reordenar las fotos o elegir la de la vista previa**: fuera del MVP (Q-2 de E2).
- **Fotos HEIC del iPhone** (HU-22 CA-2): cambio `add-heic-photos`, en la **fase 2**.
- **Vídeo**: cambio **E2-c**, en la **fase 2**.
- **Almacenamiento en la nube**: el disco local se mantiene de momento. La capa de almacenamiento permitirá cambiarlo sin tocar el resto.
