# Tasks

> Requiere `add-my-dives` implementado.

## 1. Base de datos y visibilidad

- [ ] 1.1 Crear la migración `add-dive-discovery` con `unaccent`, `pg_trgm`, la función inmutable `f_normalize`, los índices GIN sobre el título y los nombres, y los índices parciales del feed (design §2 y §3); verificar con una prueba e2e que `f_normalize('Cañón Mediterráneo')` devuelve `canon mediterraneo` y con `EXPLAIN` que el feed y la búsqueda usan sus índices
- [ ] 1.2 Crear `visibleToOthersWhere` y `canViewDive`, hacer que `DiveAccessPolicy` y `GET /api/dives/:id` las usen, y añadir `author` e `isAuthor` a la respuesta (design §1 y §8); verificar con pruebas e2e que una pública ajena y sus fotos se ven, que una privada ajena y una inexistente dan respuestas idénticas byte a byte, y que sin sesión las fotos siguen sin verse
- [ ] 1.3 Crear la prueba estática que falla si una consulta de inmersiones en los módulos de descubrimiento no usa `visibleToOthersWhere`; verificar que falla con una consulta de ejemplo que no la usa

## 2. API de descubrimiento

- [ ] 2.1 Implementar el filtro de título con el escape de `%`, `_` y `\` y el recorte de espacios; verificar con Jest el escape y con pruebas e2e los casos de búsqueda de design §9
- [ ] 2.2 Implementar `GET /api/feed` con país, título, orden y cursor; verificar con pruebas e2e que excluye las propias y las privadas, el orden con fechas y horas, la combinación de filtros, la paginación sin duplicados y que la respuesta no incluye el email del autor
- [ ] 2.3 Implementar `GET /api/feed/countries` y `GET /api/feed/points` con el máximo de 5.000 y `truncated`; verificar con pruebas e2e que un país con solo privadas ajenas o solo propias no aparece, que los puntos respetan los filtros y que con 5.001 puntos se devuelven 5.000 con `truncated: true`
- [ ] 2.4 Implementar `GET /api/users`, `GET /api/users/:username` y `GET /api/users/:username/dives` (design §7); verificar con pruebas e2e la búsqueda por los dos nombres sin acentos, el 400 con menos de 2 caracteres, la exclusión del propio buceador, la inclusión de quien no tiene públicas, el orden de la especificación, la paginación, que no sale el email, la lista sin privadas y el 404 de un usuario inexistente
- [ ] 2.5 Escribir la matriz de visibilidad con tres usuarios para todas las rutas (design §9); verificar que pasa entera
- [ ] 2.6 Sembrar 1.500 inmersiones públicas y medir la primera página del feed; verificar con una prueba e2e que responde en menos de 300 ms en local

## 3. Feed y filtros

- [ ] 3.1 Añadir a `messages/es.json` y `messages/en.json` los textos de `discover`, `filters`, `publicMap`, `users` y `diveAuthor`; verificar que las pruebas de traducciones pasan
- [ ] 3.2 Crear los filtros en la dirección: selector de países accesible ordenado según el idioma, campo de título con espera y `router.replace`, barra de filtros aplicados con quitar uno y quitar todos (design §4 y §5); verificar con Vitest cada operación, el orden de los países en los dos idiomas y que un país sin resultados se aplica con su aviso
- [ ] 3.3 Crear el feed en `/`, que sustituye la redirección provisional: primera página en el servidor, tarjetas con el autor enlazado, carga por partes, almacén indexado por los filtros, estados vacío, sin resultados y de error, y el acceso visible a «Nueva inmersión»; verificar con Vitest cada estado, la restauración por combinación de filtros y el enlace del autor
- [ ] 3.4 Reorganizar la cabecera con «Explorar», «Mapa», «Buscar usuarios», «Mis inmersiones» y «Nueva inmersión», con el menú desplegable en el móvil, y la entrada en `/` sin filtros tras iniciar sesión; verificar con Vitest los enlaces, el menú con el teclado y que «Nueva inmersión» sigue visible en el móvil

## 4. Mapa público, usuarios y ficha ajena

- [ ] 4.1 Crear `/map` con los filtros compartidos, el encuadre al abrir y al cambiar los filtros, la ventana con título y autor, el aviso de `truncated`, el enlace «Ver como lista» y los estados vacío y de fallo (design §6); verificar con Vitest y el proveedor falso cada comportamiento y que el paso al feed conserva los filtros
- [ ] 4.2 Crear `/users` y `/users/[username]` con sus estados; verificar con Vitest el mensaje de mínimo 2 caracteres, los resultados con los dos nombres, «sin resultados», la lista sin inmersiones y «usuario no disponible»
- [ ] 4.3 Adaptar `/dives/[id]` al modo ajeno: autor enlazado, sin acciones de autor ni de compartir, «no disponible» para un 404 y «Volver» con `from=feed|map|user` (design §8); verificar con Vitest los dos modos, el 404 y cada caso de «Volver»

## 5. Pruebas en navegador y comprobación final

- [ ] 5.1 Escribir las pruebas de Playwright de E4 de design §9; verificar que pasan en los seis proyectos de navegador
- [ ] 5.2 Escribir la prueba de rendimiento de Playwright en Chromium con 1.500 inmersiones, CPU ×4 más lenta y «Fast 4G»; verificar que la primera tarjeta aparece en menos de 3 s
- [ ] 5.3 Extender axe y las comprobaciones de adaptación a la pantalla al feed (con filtros, vacío y con error), al mapa público, a la búsqueda, a la página de usuario y a la ficha ajena, en los dos idiomas y a 360, 768 y 1280 px; verificar que no hay incumplimientos
- [ ] 5.4 Ejecutar `pnpm verify` con la base de datos arrancada y `pnpm dev` detenido; verificar que termina sin errores
- [ ] 5.5 Probar a mano el mapa público con el mapa real de OpenFreeMap (grupos con varios autores, encuadre al filtrar y volver a la misma zona) y el feed en un móvil real con 4G; verificar que se cumplen los escenarios de `specs/` y que los primeros resultados aparecen en menos de 3 s

## Workflow follow-up

- Revisar el cambio con `openspec-verify-change`.
- Archivar el cambio con `openspec-archive-change` después de `add-my-dives`.
