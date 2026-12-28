# Tasks

> **Fase 2.** Requiere los cambios del MVP y `add-dive-discovery` implementado.

## 1. Base de datos

- [ ] 1.1 Añadir `DiveLike` y `DiveFavorite` al esquema con sus claves, índices y cascadas (design §1), crear la migración `add-social-interactions` y regenerar el cliente; verificar con pruebas e2e que una segunda fila igual se rechaza y que eliminar una inmersión o un usuario borra sus filas

## 2. API

- [ ] 2.1 Añadir `likeCount` y `viewer` a `GET /api/dives/:id` (design §2); verificar con pruebas e2e el cero, el número en una propia y en una privada propia, `viewer: null` para el autor, y que la respuesta no incluye quién dio «me gusta» ni nada sobre las favoritas
- [ ] 2.2 Implementar `PUT` y `DELETE /api/dives/:id/like` con las comprobaciones de design §3; verificar con pruebas e2e dar y quitar con el número, la idempotencia con dos peticiones seguidas y dos en paralelo, el 403 en una propia, el 404 idéntico en una privada ajena y en una inexistente, el 404 al quitarlo de una que ha pasado a privada, que se conserva al volver a pública y que el `Mailer` en memoria sigue vacío
- [ ] 2.3 Implementar el `undoToken` firmado; verificar con Jest que se firma y verifica, y que se rechaza manipulado o de otro usuario
- [ ] 2.4 Implementar `PUT` y `DELETE /api/dives/:id/favorite` con el `undoToken`; verificar con pruebas e2e guardar y quitar, la idempotencia, el 403, el 404 idéntico, que guardar no da «me gusta» y al revés, que deshacer recupera el `savedAt` original y que con un token manipulado se guarda como nueva
- [ ] 2.5 Implementar `GET /api/me/favorites` (design §5); verificar con pruebas e2e el orden por `savedAt`, la paginación con favoritas no visibles intercaladas sin huecos ni duplicados, que desaparece al pasar a privada y vuelve a su posición, que desaparece al eliminarse, los datos al día tras editar el título y que no salen las de otros
- [ ] 2.6 Ampliar la prueba de baja; verificar con pruebas e2e que tras la baja no quedan los «me gusta» ni las favoritas del usuario, que el número de una inmersión que le gustaba baja en uno y que las favoritas de otros sobre sus inmersiones desaparecen

## 3. Ficha

- [ ] 3.1 Añadir a `messages/es.json` y `messages/en.json` los textos de `likes` y `favorites`, con las formas de plural; verificar que las pruebas de traducciones pasan
- [ ] 3.2 Crear `useToggleMutation` (design §6); verificar con Vitest la respuesta inmediata, que tres pulsaciones rápidas con peticiones lentas acaban en el estado de la última con como mucho dos peticiones, la vuelta atrás con su aviso si falla y el paso a «no disponible» con un 404
- [ ] 3.3 Crear `LikeButton` y `FavoriteButton`, añadir sus propiedades de texto a `no-untranslated-text.mjs` y ponerlos en la ficha (solo el número en las propias); verificar con Vitest `aria-pressed`, el texto y el icono de cada estado, el número formateado en los dos idiomas y que no aparecen en las propias

## 4. Listado de favoritas

- [ ] 4.1 Crear `favoritesStore` y `/favorites` con la primera página en el servidor, la carga por partes, los estados vacío y de error, «Quitar de favoritas» con la fila «Deshacer», y la restauración de la posición; verificar con Vitest cada estado, quitar y deshacer con su anuncio, y la restauración
- [ ] 4.2 Añadir «Favoritas» a la cabecera y `from=favorites` a la ficha, y quitar del almacén una favorita que da 404 al abrirla (design §5 y §7); verificar con Vitest el enlace, «Volver» y que la favorita sale del almacén

## 5. Pruebas en navegador y comprobación final

- [ ] 5.1 Escribir las pruebas de Playwright de E5 de design §8; verificar que pasan en los seis proyectos de navegador
- [ ] 5.2 Extender axe y las comprobaciones de adaptación a la pantalla a la ficha ajena con los botones en los dos estados, a la propia con el número y a `/favorites` (con datos, vacío, con error y con una fila «Deshacer»), en los dos idiomas y a 360, 768 y 1280 px; verificar que no hay incumplimientos
- [ ] 5.3 Ejecutar `pnpm verify` con la base de datos arrancada y `pnpm dev` detenido; verificar que termina sin errores
- [ ] 5.4 Probar a mano en un móvil real dar y quitar «me gusta» con pulsaciones rápidas, guardar y quitar favoritas, y deshacer desde el listado, también con un lector de pantalla (VoiceOver o TalkBack); verificar que se cumplen los escenarios de `specs/`

## Workflow follow-up

- Revisar el cambio con `openspec-verify-change`.
- Archivar el cambio con `openspec-archive-change` después de `add-dive-discovery`.
