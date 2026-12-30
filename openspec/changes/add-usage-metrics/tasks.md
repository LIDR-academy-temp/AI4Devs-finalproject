# Tasks

> **Fase 2.** Requiere los cambios del MVP y `add-language-preference` implementado.

## 1. Contadores

- [ ] 1.1 Añadir `Metric` y `WeeklyMetric` en la migración `add-usage-metrics` (design §1); verificar con una prueba e2e que la tabla solo tiene `weekStart`, `metric` y `count`
- [ ] 1.2 Crear `MetricsService.increment` con el `upsert`, la semana en UTC calculada por la base de datos y sin propagar errores, y la prueba estática de un único escritor (design §2); verificar con Jest el cambio de semana entre domingo y lunes, que un fallo no se propaga y que la prueba estática falla con una escritura de ejemplo

## 2. Puntos de recuento

- [ ] 2.1 Contar `SIGNUP_EMAIL` y `SIGNUP_GOOGLE` tras crear la cuenta (design §3); verificar con pruebas e2e el registro con email, el doble envío, el registro con Google directo y con registro a medias, el registro a medias abandonado, vincular Google, iniciar sesión y volver a registrarse tras una baja
- [ ] 2.2 Contar `DIVE_CREATED_PUBLIC` y `DIVE_CREATED_PRIVATE` solo con 201; verificar con pruebas e2e la creación pública y privada, el reintento con la misma clave, y que editar, cambiar la visibilidad, ocultar y eliminar no cambian los totales
- [ ] 2.3 Contar `SHARE_WHATSAPP` y `SHARE_FACEBOOK` tras `canShare`; verificar con pruebas e2e dos pulsaciones por WhatsApp y una por Facebook, y que un 409 no cuenta
- [ ] 2.4 Implementar `POST /api/public/preview-signup` con la cookie de visita, convertir «Crear cuenta» de la vista previa en un formulario, y contar `PREVIEW_SIGNUP_COMPLETED` y borrar la cookie al crear la cuenta o al iniciar sesión (design §4); verificar con Jest la cookie y con pruebas e2e el iniciado una vez, sin recuento con sesión o no disponible, el completado con email y con Google, Google con cuenta existente y la cookie caducada
- [ ] 2.5 Forzar el fallo de `MetricsService` en las pruebas; verificar con pruebas e2e que el registro, la creación y compartir responden igual sin el recuento

## 3. Informe

- [ ] 3.1 Crear el script `metrics:weekly` con la consulta de semanas, los ceros, la semana en curso, el porcentaje de públicas y los formatos tabla y CSV (design §5); verificar con Jest la consulta con semanas vacías, el porcentaje, la semana en curso y «Sin actividad todavía»
- [ ] 3.2 Añadir la prueba que recorre las rutas registradas y la de que las bajas no restan; verificar con pruebas e2e que ninguna ruta lee `WeeklyMetric` y que los totales no cambian tras una baja con eliminaciones

## 4. Pruebas en navegador y comprobación final

- [ ] 4.1 Escribir las pruebas de Playwright de E9 de design §7, incluida la de dominios externos; verificar que pasan en los seis proyectos de navegador
- [ ] 4.2 Extender axe a la vista previa con el formulario de «Crear cuenta», en los dos idiomas y a 360, 768 y 1280 px; verificar que no hay incumplimientos
- [ ] 4.3 Ejecutar `pnpm verify` con la base de datos arrancada y `pnpm dev` detenido; verificar que termina sin errores
- [ ] 4.4 Hacer a mano un recorrido completo (registro desde una vista previa, inmersiones públicas y privadas, compartir) y ejecutar `metrics:weekly` en tabla y CSV; verificar que las cifras coinciden con lo hecho

## Workflow follow-up

- Revisar el cambio con `openspec-verify-change`.
- Archivar el cambio con `openspec-archive-change` después de `add-language-preference`.
