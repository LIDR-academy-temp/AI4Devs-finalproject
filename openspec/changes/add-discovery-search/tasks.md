# Tasks

> **Fase 2.** Requiere `add-dive-discovery` implementado y archivado.

## 1. Base de datos

- [ ] 1.1 Crear la migración `add-discovery-search` con `unaccent`, `pg_trgm`, la función inmutable `f_normalize` y los índices GIN sobre el título y los nombres (design §1); verificar con una prueba e2e que `f_normalize('Cañón Mediterráneo')` devuelve `canon mediterraneo` y con `EXPLAIN` que la búsqueda usa sus índices

## 2. API

- [ ] 2.1 Implementar el filtro de título con el escape de `%`, `_` y `\` y el recorte de espacios, en `GET /api/feed` y `GET /api/feed/points`; verificar con Jest el escape y con pruebas e2e los casos de búsqueda de design §4 y la combinación con el país
- [ ] 2.2 Implementar `GET /api/users`, `GET /api/users/:username` y `GET /api/users/:username/dives` (design §3); verificar con pruebas e2e la búsqueda por los dos nombres sin acentos, el 400 con menos de 2 caracteres, la exclusión del propio buceador, la inclusión de quien no tiene públicas, el orden de la especificación, la paginación, que no sale el email, la lista sin privadas y el 404 de un usuario inexistente
- [ ] 2.3 Ampliar la matriz de visibilidad con la lista de un usuario; verificar que pasa entera

## 3. Interfaz

- [ ] 3.1 Añadir a `messages/es.json` y `messages/en.json` los textos de `users` y del filtro de título; verificar que las pruebas de traducciones pasan
- [ ] 3.2 Añadir el campo de título con espera a los filtros del feed y del mapa, y «Quitar filtros» con los dos aplicados (design §2); verificar con Vitest cada operación y que el paso al mapa conserva los dos filtros
- [ ] 3.3 Crear `/users` y `/users/[username]` con sus estados, enlazar el autor en el feed y en la ficha ajena, añadir `from=user` a «Volver» y «Buscar usuarios» a la cabecera; verificar con Vitest el mensaje de mínimo 2 caracteres, los resultados con los dos nombres, «sin resultados», la lista sin inmersiones, «usuario no disponible» y los enlaces

## 4. Pruebas en navegador y comprobación final

- [ ] 4.1 Escribir las pruebas de Playwright de design §4; verificar que pasan en los seis proyectos de navegador
- [ ] 4.2 Extender axe y las comprobaciones de adaptación a la pantalla a la búsqueda, a la página de usuario y al feed con los dos filtros, en los dos idiomas y a 360, 768 y 1280 px; verificar que no hay incumplimientos
- [ ] 4.3 Ejecutar `pnpm verify` con la base de datos arrancada y `pnpm dev` detenido; verificar que termina sin errores
