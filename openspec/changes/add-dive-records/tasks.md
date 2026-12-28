# Tasks

> Requiere `add-email-auth` y `add-account-management` implementados.

## 1. PostGIS y datos de países

- [ ] 1.1 Cambiar la imagen de `docker-compose.yml` a `postgis/postgis:18-3.5` y crear la migración con `CREATE EXTENSION postgis` y la tabla `country_area` con su índice GiST (design §1); verificar que la base de datos existente arranca con sus datos y que `SELECT postgis_version()` responde
- [ ] 1.2 Elegir y fijar la versión de Natural Earth 1:10m (*map units*, y subunidades donde haga falta) con su suma SHA-256, y escribir `backend/prisma/geo/iso-mapping.json`; verificar que cada unidad tiene un código ISO 3166-1 alfa-2 válido o un país del que depende
- [ ] 1.3 Crear el script `geo:load` (descarga en caché, comprobación de la suma, mapeo y carga idempotente en una transacción) y ejecutarlo antes de `test:e2e` si la tabla está vacía; verificar que dos ejecuciones seguidas dejan la tabla igual
- [ ] 1.4 Implementar `GeoService.countryAt` con las dos consultas de design §2 y `GET /api/geo/country`; verificar con pruebas e2e todos los puntos de referencia de design §9, un 400 con coordenadas no válidas y un 503 cuando la consulta falla
- [ ] 1.5 Añadir a "Puesta en marcha" y "Comandos" de `AGENTS.md` el paso `geo:load` y las variables del mapa; verificar que la puesta en marcha documentada funciona en una base de datos vacía

## 2. Inmersiones en el backend

- [ ] 2.1 Añadir `Dive`, `GasType` y `Visibility` al esquema con las restricciones `CHECK` (design §3), en la migración `add-dive-records`; verificar con una prueba e2e que la base de datos rechaza una profundidad de 351 aunque se salte la validación
- [ ] 2.2 Implementar la validación de inmersiones con todos los errores a la vez (design §5); verificar con Jest cada regla y sus límites, incluidos los desfases horarios de −720 y +840 minutos
- [ ] 2.3 Implementar `POST /api/dives` con `Idempotency-Key` y el país recalculado; verificar con pruebas e2e la creación correcta, solo lo obligatorio, la misma clave dos veces (una sola inmersión), el país enviado que se ignora, los errores por campo y el 503 con el `GeoService` simulado fallando
- [ ] 2.4 Implementar `GET`, `PUT` y `DELETE /api/dives/:id` solo para el autor; verificar con pruebas e2e la lectura, la edición de todos los campos con el país recalculado, vaciar un opcional, el último guardado que gana, `PUT` y `DELETE` sobre una eliminada (404 sin volver a crearla), y 404 para inmersiones públicas y privadas de otro
- [ ] 2.5 Registrar el participante de inmersiones en el `AccountDeletionService` (design §8); verificar con pruebas e2e que la baja borra todas las inmersiones del usuario y que, si otro participante falla, no se borra ninguna

## 3. Formulario de inmersión

- [ ] 3.1 Añadir a `messages/es.json` y `messages/en.json` los textos de `dives` (campos, ayudas, errores, gas, visibilidad, confirmaciones y ficha); verificar que las pruebas de traducciones pasan
- [ ] 3.2 Implementar en el frontend las mismas reglas de validación y la función de conservación de porcentajes al cambiar de gas; verificar con Vitest los mismos casos límite que en el backend y los tres cambios de gas de la especificación
- [ ] 3.3 Crear `DiveForm` (orden de campos, obligatorios identificables, visibilidad pública por defecto con su explicación, «Más datos», `inputmode` y fecha con `max`) con el envío idempotente y el botón desactivado mientras se guarda; verificar con Vitest los valores iniciales, todos los errores a la vez con el foco en el primero y anunciados, la conservación de lo escrito tras un error del servidor o sin conexión, y que dos clics envían una sola petición
- [ ] 3.4 Añadir la confirmación al salir o cancelar con cambios sin guardar, sin guardar nada en el almacenamiento del navegador; verificar con Vitest que aparece al navegar y al cancelar con cambios, que no aparece sin cambios y que no se escribe en `localStorage` ni en `sessionStorage`

## 4. Ubicación en el formulario

- [ ] 4.1 Añadir `maplibre-gl` y `react-map-gl`, y las variables `NEXT_PUBLIC_MAP_PROVIDER`, `NEXT_PUBLIC_MAP_STYLE_URL` y `NEXT_PUBLIC_GEOCODER_URL` a `.env.example` con los valores públicos por defecto, y la comprobación que rechaza `fake` en la construcción de producción; verificar que `pnpm --filter frontend build` falla con `NEXT_PUBLIC_MAP_PROVIDER=fake` y `NODE_ENV=production`
- [ ] 4.2 Crear `LocationPicker` con la interfaz de proveedor y el proveedor falso (design §6); verificar con Vitest que marcar y mover dejan un solo punto, que desplazar no lo mueve, que el botón del centro lo sitúa y lo anuncia, y que escribir una búsqueda sin elegir no lo cambia
- [ ] 4.3 Implementar el proveedor de MapLibre: mapa con el estilo de OpenFreeMap y su atribución, marcador arrastrable con nombre accesible, cruz central, y aviso de mapa no disponible con «Reintentar»; verificar con Vitest, simulando MapLibre, el marcador, el aviso por error y por tiempo agotado
- [ ] 4.4 Implementar el `Geocoder` de Photon y la búsqueda en un `combobox` accesible con región y país (design §6); verificar con Vitest, simulando `fetch`, el mínimo de 3 caracteres, la espera y la cancelación, los resultados, el punto propuesto al elegir, «sin resultados» y el aviso de búsqueda no disponible
- [ ] 4.5 Mostrar la vista previa del país con una espera de 300 ms y el nombre traducido con `Intl.DisplayNames`; verificar con Vitest el nombre en los dos idiomas, «Antártida» para `AQ` y el aviso cuando falla la consulta

## 5. Pantallas y ficha

- [ ] 5.1 Crear `/dives/new` y el botón «Nueva inmersión» en la cabecera, con la ida a la ficha tras guardar; verificar con Vitest la navegación tras un 201 y tras un 200 por idempotencia
- [ ] 5.2 Crear la ficha `/dives/[id]` con los datos rellenados, las unidades, el país traducido, las notas como texto con saltos de línea y las opciones de editar y eliminar, y la pantalla de «no encontrada» para un 404; verificar con Vitest los opcionales vacíos, los porcentajes no indicados, unas notas con «<b>» y enlaces mostradas como texto, y el 404
- [ ] 5.3 Crear `/dives/[id]/edit` con los datos actuales, conservando la ubicación si el mapa no carga y avisando si la inmersión ya no existe; verificar con Vitest la carga de los datos, el guardado sin mapa y el aviso tras un 404
- [ ] 5.4 Crear el diálogo de eliminar con el título y «no se puede deshacer», la ida a `/` y los avisos de error y de «ya no existía»; verificar con Vitest la cancelación sin llamadas, la eliminación, el error sin conexión y el 404

## 6. Pruebas en navegador y comprobación final

- [ ] 6.1 Construir la interfaz de Playwright con `NEXT_PUBLIC_MAP_PROVIDER=fake` y cargar los países antes de las pruebas; verificar que las pruebas existentes siguen pasando
- [ ] 6.2 Escribir las pruebas de Playwright del flujo de inmersiones: crear solo con lo obligatorio y llegar a la ficha, crear con todos los datos y Trimix, errores de varios campos, doble clic, editar, cancelar con confirmación, eliminar, y otro usuario sin acceso a una privada ni a la edición por la dirección; verificar que pasan en los seis proyectos de navegador
- [ ] 6.3 Extender axe y las comprobaciones de adaptación a la pantalla al formulario con y sin errores, a la ficha y a los diálogos de salir y eliminar, en los dos idiomas; verificar que no hay incumplimientos
- [ ] 6.4 Ejecutar `pnpm verify` con la base de datos arrancada y `pnpm dev` detenido; verificar que termina sin errores
- [ ] 6.5 Probar a mano con el mapa real (OpenFreeMap y Photon), en el móvil y en el escritorio: buscar «Islas Medas», distinguir resultados homónimos, arrastrar el punto, desplazar y hacer zoom sin moverlo, marcar el punto solo con el teclado y ver el país antes de guardar; verificar que se cumplen los escenarios de `specs/dive-location/spec.md`
- [ ] 6.6 Registrar con el móvil una inmersión solo con lo obligatorio cronometrando el tiempo; verificar que se tarda menos de 2 minutos, como referencia previa a las pruebas con usuarios de RNF-3

## Workflow follow-up

- Revisar el cambio con `openspec-verify-change`.
- Archivar el cambio con `openspec-archive-change` después de los cambios de E1.
