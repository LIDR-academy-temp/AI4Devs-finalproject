# Tasks

> Requiere `add-dive-records` implementado.

## 1. Modelo, configuración y dependencias

- [ ] 1.1 Añadir `DivePhoto` y la relación `Dive.photos` (design §4), con la migración `add-dive-photos`; verificar que `pnpm --filter backend migrate:deploy` la aplica sobre una base de datos con inmersiones
- [ ] 1.2 Añadir `UPLOADS_DIR` a `env.ts` y a `.env.example`, y las dependencias `sharp` y `heic-convert` al backend; verificar con `env.spec.ts` el valor por defecto, y que `pnpm install` y `pnpm --filter backend build` terminan sin errores en Windows y en la imagen de Linux
- [ ] 1.3 Crear el juego de imágenes de prueba de design §10 en `backend/test/fixtures/photos/`; verificar que el JPEG de prueba lleva GPS y modelo de cámara según `sharp().metadata()`

## 2. Almacenamiento, procesado y política de acceso

- [ ] 2.1 Crear la interfaz `PhotoStorage` y `LocalDiskPhotoStorage`, con la creación de la carpeta al arrancar (design §5); verificar con Jest la escritura atómica, la lectura y el borrado por prefijo
- [ ] 2.2 Implementar la detección de formato por firma; verificar con Jest que reconoce JPEG, PNG y las marcas HEIF, y rechaza GIF, PDF y un archivo vacío
- [ ] 2.3 Implementar el procesado (HEIC → JPEG en un *worker thread*, `rotate`, `flatten` y las versiones `display` y `thumb` sin metadatos) (design §3); verificar con Jest la orientación corregida, la ausencia de EXIF, XMP, IPTC y GPS en la salida, el PNG aplanado, el HEIC convertido, los tamaños máximos sin ampliar y el error con un JPEG truncado
- [ ] 2.4 Crear `DiveAccessPolicy` (solo el autor en este cambio) y hacer que `GET /api/dives/:id` la use; verificar con Jest la política y con pruebas e2e que la lectura de inmersiones se comporta igual que antes

## 3. API de fotos

- [ ] 3.1 Implementar `POST /api/dives/:id/photos` con el límite de tamaño, el formato por firma, el procesado, el límite de 5 en una transacción con bloqueo y la idempotencia; verificar con pruebas e2e las subidas de JPEG, PNG y HEIC, 413 con 5 MiB + 1 byte y 201 con 5 MiB, 415, 422, 409 con la sexta, dos subidas simultáneas con 4 fotos (solo entra una), la misma clave dos veces y 404 en una inmersión ajena
- [ ] 3.2 Implementar `GET /api/photos/:id/display` y `/thumb` con la política de acceso y las cabeceras de design §6, y devolver las fotos ordenadas en `GET /api/dives/:id`; verificar con pruebas e2e el acceso del autor, el 404 idéntico para una foto inexistente y para la de una privada ajena con y sin sesión, las cabeceras y que el archivo servido no lleva metadatos
- [ ] 3.3 Implementar `DELETE /api/dives/:id/photos/:photoId` y el borrado de ficheros al eliminar la inmersión y en la baja (design §7); verificar con pruebas e2e que los ficheros desaparecen en los tres casos, que un fallo simulado al borrar un fichero no impide la operación, y el orden tras quitar una foto y añadir otra
- [ ] 3.4 Crear el script `storage:sweep`; verificar con una prueba e2e que borra un fichero sin fila y conserva los que la tienen

## 4. Interfaz

- [ ] 4.1 Añadir a `messages/es.json` y `messages/en.json` los textos de `photos` (sección, contador, motivos de rechazo, estados de subida, reintento y texto alternativo); verificar que las pruebas de traducciones pasan
- [ ] 4.2 Crear el selector de fotos de `DiveForm` con las comprobaciones de design §2, las miniaturas, «Quitar», el contador y el aviso de rechazos; verificar con Vitest cada motivo de rechazo, una selección mixta, más de las que caben, el botón desactivado con 5 y que un rechazo no borra lo escrito
- [ ] 4.3 Implementar la subida al guardar, foto a foto, al crear y al editar (borrando primero las quitadas), con estados por foto anunciados, reintento y «Ir a la ficha» (design §1); verificar con Vitest, simulando la API, el orden de las peticiones, la ida a la ficha si todo sube, el modo edición con el motivo de cada fallo, y que el reintento reutiliza la misma `Idempotency-Key`
- [ ] 4.4 Mostrar las fotos actuales en la edición y crear la galería de la ficha con miniaturas, el diálogo con anterior y siguiente, y el texto alternativo «Foto n de título»; verificar con Vitest el orden, el `alt` en los dos idiomas y la navegación con el teclado en el diálogo

## 5. Pruebas en navegador y comprobación final

- [ ] 5.1 Escribir las pruebas de Playwright de las fotos: crear con un JPEG y un HEIC y verlas en la ficha, rechazos con su motivo, una foto dañada que falla con la inmersión guardada, quitar una al editar, y otro usuario que no puede abrir la foto de una privada por su dirección; verificar que pasan en los seis proyectos de navegador
- [ ] 5.2 Extender axe y las comprobaciones de adaptación a la pantalla al formulario con fotos, con avisos de rechazo y con estados de subida, y a la galería con su diálogo, en los dos idiomas; verificar que no hay incumplimientos
- [ ] 5.3 Ejecutar `pnpm verify` con la base de datos arrancada y `pnpm dev` detenido; verificar que termina sin errores
- [ ] 5.4 Probar a mano con fotos reales de un iPhone (HEIC, en vertical) y de un Android, desde la galería y desde la cámara; verificar que se ven bien orientadas en los navegadores admitidos y que la foto descargada desde la aplicación no contiene GPS ni modelo de cámara

## Workflow follow-up

- Revisar el cambio con `openspec-verify-change`.
- Archivar el cambio con `openspec-archive-change` después de `add-dive-records`.
