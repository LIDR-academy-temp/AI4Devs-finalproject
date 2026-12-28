# Tasks

> **Fase 2.** Requiere los cambios del MVP implementados, en especial `add-dive-records` y `add-my-dives`.

## 1. Datos y análisis de enlaces

- [ ] 1.1 Añadir a `Dive` `videoProvider`, `videoId` y `videoHash`, con la restricción `CHECK`, en la migración `add-dive-video` (design §1); verificar con una prueba e2e que la base de datos rechaza un `videoProvider` sin `videoId`
- [ ] 1.2 Crear la tabla de casos `backend/test/fixtures/video-urls.json`, con al menos 40 enlaces en las formas de design §2 y su resultado esperado; verificar que incluye cada fila de la tabla del diseño y dominios parecidos maliciosos
- [ ] 1.3 Implementar `parseVideoUrl` en el backend; verificar con Jest que da el resultado esperado para todos los casos de la tabla

## 2. API

- [ ] 2.1 Añadir el campo `videoUrl` a la validación, la creación y la edición de inmersiones, y devolver `video: { provider, id, hash, url }` con la `url` canónica; verificar con pruebas e2e crear y editar con YouTube, Shorts, Vimeo y Vimeo no listado, quitar el vídeo con un texto vacío, los rechazos `UNSUPPORTED_PLATFORM` y `NOT_A_VIDEO`, y la `url` canónica sin `si=` ni `t=`

## 3. Interfaz

- [ ] 3.1 Añadir a `messages/es.json` y `messages/en.json` los textos de `video` (campo, ayuda, errores, aviso de conexión, nombre del botón, título del reproductor y aviso de no disponible, por plataforma); verificar que las pruebas de traducciones pasan
- [ ] 3.2 Implementar `parseVideoUrl` en el frontend y el campo del enlace en «Más datos» de `DiveForm`, con validación al salir del campo y al guardar; verificar con Vitest todos los casos de la tabla compartida y los errores del campo en los dos idiomas
- [ ] 3.3 Crear `VideoPlayer` con el marcador propio, la carga de la API de YouTube o Vimeo solo al pulsar, el foco en el reproductor, y el aviso de no disponible por error de la plataforma o por tiempo agotado (design §3 y §4); verificar con Vitest que antes de pulsar no hay `iframe`, `script` ni `img` externos, que al pulsar se carga la API de la plataforma correcta, y que cada error muestra el aviso sin afectar al resto de la ficha
- [ ] 3.4 Mostrar `VideoPlayer` en la ficha propia y en la ajena cuando la inmersión tiene vídeo, con el ancho adaptable, el permiso de pantalla completa y `destroy()` al desmontar (design §3); verificar con Vitest que no aparece sin vídeo, que aparece con la plataforma correcta, que el `iframe` tiene `allow="fullscreen"` y que al desmontar se llama a `destroy()`

## 4. Pruebas en navegador y comprobación final

- [ ] 4.1 Escribir las pruebas de Playwright del vídeo: crear una inmersión con un enlace de YouTube; abrir la ficha y comprobar que no hay ninguna petición a los dominios de YouTube o Vimeo antes de pulsar; pulsar con la API simulada mediante `page.route` y ver el reproductor; simular un vídeo no disponible y ver el aviso; y rechazar un enlace de otra plataforma; verificar que pasan en los seis proyectos de navegador
- [ ] 4.2 Extender axe y las comprobaciones de adaptación a la pantalla a la ficha con el marcador, con el reproductor y con el aviso de no disponible, y al formulario con el error del enlace, en los dos idiomas; verificar que no hay incumplimientos
- [ ] 4.3 Ejecutar `pnpm verify` con la base de datos arrancada y `pnpm dev` detenido; verificar que termina sin errores
- [ ] 4.4 Probar a mano con vídeos reales: uno de YouTube, un Short, uno de Vimeo, uno de Vimeo no listado, uno borrado y uno con el incrustado prohibido, en el escritorio y en el móvil; verificar que se reproducen dentro de la ficha o muestran el aviso, y que el resto de la ficha se ve con normalidad

## Workflow follow-up

- Revisar el cambio con `openspec-verify-change`.
- Archivar el cambio con `openspec-archive-change` después de `add-dive-records`.
