# Design

## Context

- Parte de `add-dive-records`: modelo `Dive`, `DiveForm`, ficha, `DELETE /api/dives/:id` y el participante de inmersiones en el `AccountDeletionService` de `add-account-management`.
- El stack fija: imágenes en el **disco local del backend**, tras una capa propia; `sharp` para procesarlas y una librería aparte para HEIC; nunca desde una carpeta pública; y sin sesión solo la primera imagen de una inmersión disponible (E6).
- `backend/uploads/` ya está en `.gitignore`.
- Motivación y alcance: ver `proposal.md`. Comportamiento: ver `specs/dive-photos/spec.md`.

## Goals / Non-Goals

**Goals:**
- Que ningún byte del archivo original, con sus metadatos, llegue a guardarse ni a servirse.
- Que E4, E6 y E7 amplíen quién puede ver una foto cambiando **un solo sitio**: la política de acceso.
- Que cambiar el disco por un almacenamiento en la nube solo requiera otra implementación de la capa de almacenamiento.

**Non-Goals:**
- Subir antes de guardar (subidas provisionales): se descarta en §1.
- Varios tamaños adaptables (`srcset` con muchos anchos): con dos versiones basta para el MVP.
- Detectar contenido inapropiado: es moderación manual (E7).

## Decisions

### 1. Subida al guardar, foto a foto
- **Flujo al crear**:
  1. `POST /api/dives` (E2-a);
  2. con el `id` recibido, `POST /api/dives/:id/photos` por cada foto nueva, **una detrás de otra** en el orden en que se añadieron, para que el orden del servidor sea el de la selección;
  3. si todas suben → ficha;
  4. si alguna falla, el formulario pasa a modo edición de esa inmersión, ya guardada, y muestra el estado de cada foto: subida, falló con su motivo, o falló por conexión con «Reintentar». También ofrece «Ir a la ficha». Lo escrito y las fotos pendientes no se pierden (HU-22 CA-11 a CA-13).
- **Flujo al editar**: `PUT /api/dives/:id`, después `DELETE` de las fotos quitadas (para liberar sitio) y por último las subidas nuevas, con el mismo tratamiento de fallos.
- Cada subida lleva `Idempotency-Key`, que el cliente genera al añadir la foto. Así un reintento no la duplica.
- **Alternativa descartada:** subir cada foto al elegirla, a una zona provisional, y vincularlas al guardar. Daría vista previa de las HEIC en cualquier navegador y detectaría antes los archivos dañados, pero obliga a gestionar subidas huérfanas, su caducidad y su borrado con la baja. Además, RF-16 describe explícitamente el fallo «al guardar».
- **Consecuencia aceptada:** un HEIC dañado solo se detecta en el servidor, al guardar, porque la mayoría de navegadores no saben leer HEIC. Lo cubre el escenario «Archivo dañado».

### 2. Comprobaciones en el cliente
- `<input type="file" multiple accept="image/jpeg,image/png,image/heic,image/heif,.heic,.heif">`: en el móvil ofrece la galería, con selección múltiple, y la cámara (HU-22 CA-5).
- Al seleccionar, por cada archivo y en orden:
  1. formato por tipo MIME o extensión (algunos navegadores no informan del tipo de los HEIC);
  2. tamaño ≤ 5 × 1024 × 1024 bytes;
  3. espacio libre en la inmersión;
  4. para JPEG y PNG, `createImageBitmap` para detectar archivos dañados.
- Las aceptadas se añaden con una miniatura: un `URL.createObjectURL` para JPEG y PNG, y un icono con el nombre del archivo para HEIC si el navegador no la puede mostrar. Las rechazadas aparecen en un aviso `role="alert"` con el nombre y el motivo (HU-23 CA-5 y CA-6).
- `[SUPUESTO]` «5 MB» se interpreta como 5 × 1024 × 1024 = 5.242.880 bytes, el criterio más favorable para el usuario.

### 3. Recepción y procesado en el servidor
- `POST /api/dives/:id/photos` (`multipart/form-data`, un campo `file`): Multer, ya incluido en `@nestjs/platform-express`, guarda el archivo en memoria con `limits.fileSize = 5 MiB` → 413 `PHOTO_TOO_LARGE`.
- **Formato por contenido**, no por nombre: firma de JPEG (`FF D8 FF`), de PNG (`89 50 4E 47`) o caja `ftyp` de HEIF con marca `heic`, `heix`, `heim`, `heis`, `mif1` o `msf1`. Otro formato → 415 `PHOTO_UNSUPPORTED`.
- **HEIC → JPEG** con `heic-convert`, que usa libheif en WebAssembly. Hace falta porque las versiones precompiladas de `sharp` no decodifican HEVC por las patentes. La conversión se hace en un *worker thread* para no bloquear el servidor.
- **`sharp`**:
  1. `rotate()` sin argumentos aplica la orientación EXIF y la descarta;
  2. `flatten({ background: '#ffffff' })` para los PNG con transparencia;
  3. dos versiones en JPEG (calidad 82, `mozjpeg`): **`display`**, con el lado mayor como mucho de 2048 px, y **`thumb`**, con 640 px, sin ampliar las imágenes pequeñas;
  4. `sharp` **no copia metadatos** salvo que se le pida (`withMetadata`), así que la salida no lleva EXIF, XMP, IPTC ni GPS (HU-22 CA-9). Lo comprueba una prueba.
- Un error de decodificación en cualquier paso → 422 `PHOTO_UNREADABLE`.
- El original se descarta en memoria y **nunca se escribe en disco**.
- **Límite de 5**: en una transacción se bloquea la fila de la inmersión (`SELECT … FOR UPDATE`), se cuentan sus fotos y, si ya hay 5 → 409 `PHOTO_LIMIT`. Si no, se reserva `position = max + 1`. Los ficheros se escriben antes de confirmar la fila. Si la transacción falla, se borran.
- Si la inmersión no es del usuario o no existe → 404 (como en E2-a).
- Respuesta 201 `{ photo: { id, position } }`. Con una `Idempotency-Key` ya usada → 200 con la foto existente.

### 4. Modelo de datos
```prisma
model DivePhoto {
  id             String   @id @default(uuid()) @db.Uuid
  diveId         String   @db.Uuid
  dive           Dive     @relation(fields: [diveId], references: [id], onDelete: Cascade)
  position       Int
  storageKey     String   @unique   // prefijo aleatorio; se le añaden "/display.jpg" y "/thumb.jpg"
  width          Int
  height         Int
  idempotencyKey String   @db.Uuid
  createdAt      DateTime @default(now())
  @@unique([diveId, position])
  @@unique([diveId, idempotencyKey])
}
```
- `position` crece y nunca se reutiliza dentro de una inmersión. El orden es `ORDER BY position`, y «la primera» es la de menor `position`.
- `Dive` gana la relación `photos DivePhoto[]`. `GET /api/dives/:id` devuelve las fotos ordenadas con su `id`, `width` y `height`.

### 5. Capa de almacenamiento
- Interfaz `PhotoStorage`: `put(key, buffer)`, `read(key) → stream`, `delete(prefix)`.
- `LocalDiskPhotoStorage` escribe en `UPLOADS_DIR` (por defecto `backend/uploads`) con escritura atómica (fichero temporal y `rename`).
- La clave es un UUID aleatorio, sin relación con el usuario ni con la inmersión.
- El módulo comprueba al arrancar que la carpeta existe y se puede escribir, o la crea.

### 6. Política de acceso y servicio de las fotos
- `DiveAccessPolicy.canView(viewer | null, dive)` es el **único** sitio que decide quién ve una inmersión y sus fotos. En este cambio: solo el autor.
  - E4 añadirá las públicas para cualquier usuario con sesión, salvo bloqueo y moderación;
  - E6 añadirá la primera foto de una inmersión disponible para quien no tiene sesión;
  - E7, la vista de moderación, nunca para las privadas.
- `GET /api/photos/:id/display` y `GET /api/photos/:id/thumb` son rutas `@Public()`: la política decide, para que E6 pueda abrir la vista previa sin tocar las rutas.
  - Sin permiso, o si la foto no existe → 404 idéntico (RNF-6);
  - con permiso, el contenido con `Content-Type: image/jpeg`, `Cache-Control: private, no-cache`, `X-Content-Type-Options: nosniff` y `Content-Disposition: inline`. `private` impide que los proxies lo guarden, y `no-cache` obliga a revalidar, para que al pasar una inmersión a privada sus fotos dejen de verse.
- `GET /api/dives/:id` (E2-a) pasa a usar también `DiveAccessPolicy`, para que inmersiones y fotos no puedan divergir.

### 7. Borrado
- `DELETE /api/dives/:id/photos/:photoId` → 204 · 404: borra la fila en una transacción y, tras confirmar, los ficheros.
- `DELETE /api/dives/:id` (E2-a): las filas se borran por cascada y, en `afterCommit`, se borran los ficheros de todas sus fotos (se leen sus claves antes de borrar).
- **Baja**: el participante de inmersiones de E2-a recoge las claves de las fotos del usuario en la transacción y las borra en `afterCommit`.
- Si el borrado de un fichero falla, se registra en el log y la operación no falla: la fila ya no existe, así que la foto **ya no es accesible**.
- El script `pnpm --filter backend storage:sweep` borra los ficheros que no tienen fila. Se puede ejecutar a mano o de forma periódica cuando haya despliegue.

### 8. Interfaz
- **En `DiveForm`**, tras la visibilidad, la sección «Fotos (hasta 5)»:
  - la lista ordenada de miniaturas, con «Quitar» en cada una y el contador «3 de 5»;
  - el botón «Añadir fotos», desactivado con 5;
  - el aviso de rechazos;
  - durante el guardado, el estado de cada foto, con `aria-live` para anunciar los cambios.
- **En la ficha**, una galería: miniaturas (`thumb`) en una rejilla y, al pulsar, la versión `display` en un diálogo accesible con anterior y siguiente. `alt` con «Foto {n} de {título}» (HU-22 CA-14). `width` y `height` evitan saltos en la página.
- Textos nuevos en el grupo `photos` de `es.json` y `en.json`. Los motivos de rechazo se traducen a partir de los códigos `PHOTO_*`.

### 9. Configuración y dependencias
- `UPLOADS_DIR` en `env.ts` y en `.env.example`.
- `sharp` y `heic-convert` en el backend.
- `frontend/next.config.ts` no necesita cambios: las fotos llegan por el mismo reenvío de `/api` de E1-a.

### 10. Pruebas
- **Juego de imágenes de prueba** en `backend/test/fixtures/photos/` (pequeñas, solo para las pruebas):
  - JPEG con EXIF de GPS y modelo de cámara, y orientación 6 (girada);
  - PNG con transparencia; HEIC de iPhone;
  - un JPEG de exactamente 5 MiB y otro de 5 MiB + 1 byte, generados en la prueba para no guardarlos;
  - GIF, PDF y un JPEG truncado.
- **Jest (unidad)**:
  - detección de formato por firma;
  - procesado: orientación correcta (ancho y alto intercambiados), **ausencia de EXIF, XMP, IPTC y GPS** comprobada leyendo la salida con `sharp().metadata()`, PNG aplanado, HEIC convertido y tamaños máximos;
  - `LocalDiskPhotoStorage` (escritura atómica y borrado por prefijo);
  - `DiveAccessPolicy`.
- **Jest (e2e)**:
  - subidas de cada formato; 413, 415, 422 y 409 con la sexta;
  - dos subidas simultáneas con 4 fotos, de las que solo entra una;
  - idempotencia;
  - orden tras quitar y añadir;
  - 404 idéntico para una foto inexistente y para una privada ajena, con y sin sesión;
  - cabeceras de la respuesta;
  - borrado de ficheros al quitar, al eliminar la inmersión y con la baja;
  - `storage:sweep`.
- **Vitest**: selector (aceptadas y rechazadas con su motivo, más de las que caben, contador, quitar), estados de subida y reintento, y galería con su `alt`.
- **Playwright y axe**: crear una inmersión con 2 fotos (JPEG y HEIC) y verlas en la ficha; rechazos con motivo; una subida que falla (simulada con una foto dañada) y la inmersión guardada; quitar una al editar; y otro usuario que no puede abrir la foto de una privada por su dirección. En todos los motores y tamaños. axe en el formulario con fotos y avisos, y en la galería.
- **A mano**: fotos reales de un iPhone (HEIC, en vertical) y de un Android, comprobando la orientación y que, al descargar la foto desde la aplicación, no lleva GPS (con un visor de EXIF).

## Risks / Trade-offs

- [Convertir HEIC con WebAssembly es lento: 1 o 2 segundos por foto de 12 MP] → se hace en un *worker thread*, una foto por petición, y la interfaz muestra el progreso. Aceptable con el volumen del MVP.
- [Que una versión futura de `sharp` copie metadatos por defecto] → la prueba de ausencia de EXIF lo detectaría.
- [Disco local en el despliegue] → hará falta disco persistente (ya anotado en "Pendiente de definir"). La capa de almacenamiento permite migrar sin tocar el resto.
- [Ficheros huérfanos si falla un borrado] → nunca son accesibles porque no tienen fila, y `storage:sweep` los limpia.
- [Las fotos se sirven a través del backend y del reenvío de Next.js, no desde una CDN] → coherente con la regla de comprobar permisos. Con el volumen del MVP es suficiente.
- [Que un archivo malicioso aproveche un fallo de los decodificadores] → límite de tamaño previo, formato comprobado por firma, `sharp` y libheif actualizados, y el original nunca se sirve.

## Migration Plan

- Migración `add-dive-photos`: crea `DivePhoto`. No toca datos existentes.
- La carpeta `UPLOADS_DIR` se crea al arrancar si no existe.
- Vuelta atrás: revertir la migración y borrar `backend/uploads/`.
