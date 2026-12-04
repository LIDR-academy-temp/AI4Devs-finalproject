# Tasks

> Requiere `add-dive-records`, `add-dive-photos` y `add-dive-video` implementados.

## 1. Backend

- [ ] 1.1 Sustituir el índice de `Dive` por el del orden completo (design §1), en la migración `add-my-dives`; verificar con `EXPLAIN` en una prueba e2e que la consulta del listado usa el índice
- [ ] 1.2 Implementar el cursor opaco (codificar y decodificar la tupla de orden) con su validación; verificar con Jest que un cursor manipulado se rechaza
- [ ] 1.3 Implementar `GET /api/me/dives` con el orden y la paginación por cursor, y `firstPhotoId`; verificar con pruebas e2e el orden de HU-30 CA-4, 45 inmersiones recorridas sin duplicados ni huecos aunque se cree una entre páginas, que solo aparecen las propias, `firstPhotoId` tras quitar la primera foto, 400 con un cursor manipulado y 401 sin sesión
- [ ] 1.4 Implementar `GET /api/me/dives/points`; verificar con pruebas e2e que devuelve todas las propias, públicas y privadas, con sus campos, y ninguna ajena

## 2. Listado

- [ ] 2.1 Añadir a `messages/es.json` y `messages/en.json` los textos de `myDives` (listado, mapa, selector, estados vacío y de error, carga, visibilidad y volver); verificar que las pruebas de traducciones pasan
- [ ] 2.2 Crear `VisibilityBadge` con icono y texto; verificar con Vitest el texto en los dos idiomas y que el estado se entiende sin color
- [ ] 2.3 Crear `myDivesStore` (páginas, cursor, posición y caducidad) y marcarlo como caducado al crear, editar o eliminar una inmersión o cambiar sus fotos; verificar con Vitest guardar, restaurar y caducar
- [ ] 2.4 Crear `/dives` con la primera página generada en el servidor, la carga por partes con `IntersectionObserver` y «Cargar más», el anuncio de lo cargado, las tarjetas de design §4, los estados vacío y de error, y la restauración de la posición; verificar con Vitest el vacío con su acceso a crear, el error con «Reintentar» sin el mensaje de vacío, «Cargar más» con el teclado y la restauración desde el almacén
- [ ] 2.5 Añadir «Mis inmersiones» a la cabecera, el selector «Listado | Mapa», la redirección provisional de `/` a `/dives` y la vuelta a `/dives` tras eliminar; verificar con Vitest los enlaces con `aria-current` y las dos redirecciones

## 3. Mapa

- [ ] 3.1 Ampliar el proveedor de mapa de E2-a (Google y falso) para mostrar varios marcadores con agrupación, nombre accesible, ventana de información y encuadre; añadir `@googlemaps/markerclusterer`; verificar con Vitest y el proveedor falso los marcadores con su nombre accesible, la ventana con el enlace a la ficha y el encuadre con uno y con varios puntos
- [ ] 3.2 Crear `/dives/map` con los marcadores públicos y privados distinguibles por su forma, la vista en la dirección con `router.replace` en `idle`, el enlace «Ver como listado», y los estados vacío y de fallo con «Reintentar»; verificar con Vitest que una dirección con vista la respeta, que se escribe la vista al moverse y los dos estados

## 4. Ficha completa

- [ ] 4.1 Ampliar `/dives/[id]` con el mapa del punto y su aviso de fallo, los formatos de fecha, hora y cifras según el idioma, «Volver» según `from` y el historial, y el 404 «ya no existe» con acceso al listado (design §6); verificar con Vitest los formatos de la especificación en los dos idiomas, cada caso de «Volver», el 404 y el fallo del mapa sin afectar al resto
- [ ] 4.2 Ampliar el visor de fotos de E2-b con deslizamiento, flechas, `Escape`, foco devuelto, `object-fit: contain`, aviso para una foto que no carga y miniaturas `lazy` con sus dimensiones; verificar con Vitest el paso con las flechas y con un deslizamiento simulado, el cierre con `Escape` con el foco en la miniatura, y el aviso con `onError`
- [ ] 4.3 Ampliar `VideoPlayer` de E2-c con el ancho adaptable, el permiso de pantalla completa y `destroy()` al desmontar; verificar con Vitest que el `iframe` tiene `allow="fullscreen"` y que al desmontar se llama a `destroy()`

## 5. Pruebas en navegador y comprobación final

- [ ] 5.1 Escribir las pruebas de Playwright de E3: recorrer 45 inmersiones hasta la más antigua, abrir la número 30 y volver al mismo punto, crear una y verla en el listado, abrir una ficha desde el mapa falso y volver con la misma vista, recargar una ficha, abrir una eliminada y usar el visor de fotos con el teclado; verificar que pasan en los seis proyectos de navegador
- [ ] 5.2 Extender axe y las comprobaciones de adaptación a la pantalla al listado (con datos, vacío y con error), al mapa y a la ficha completa con fotos y vídeo, en los dos idiomas y a 360, 768 y 1280 px; verificar que no hay incumplimientos
- [ ] 5.3 Ejecutar `pnpm verify` con la base de datos arrancada y `pnpm dev` detenido; verificar que termina sin errores
- [ ] 5.4 Probar a mano con Google Maps real la agrupación, los puntos idénticos, el encuadre, el tabulador por los marcadores y volver a la misma zona, y en el móvil el deslizamiento entre fotos y la pantalla completa del vídeo; verificar que se cumplen los escenarios de `specs/`

## Workflow follow-up

- Revisar el cambio con `openspec-verify-change`.
- Archivar el cambio con `openspec-archive-change` después de los cambios de E2.
