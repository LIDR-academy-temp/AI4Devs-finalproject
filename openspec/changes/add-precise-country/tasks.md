# Tasks

> **Fase 2.** Requiere `add-dive-records` implementado y archivado.

## 1. PostGIS y datos de países

- [ ] 1.1 Cambiar la imagen de `docker-compose.yml` a `postgis/postgis:18-3.5` y crear la migración con `CREATE EXTENSION postgis` y la tabla `country_area` con su índice GiST (design §1); verificar que la base de datos existente arranca con sus datos y que `SELECT postgis_version()` responde
- [ ] 1.2 Elegir y fijar la versión de Natural Earth 1:10m (*map units*, y subunidades donde haga falta) con su suma SHA-256, y escribir `backend/prisma/geo/iso-mapping.json`; verificar que cada unidad tiene un código ISO 3166-1 alfa-2 válido o un país del que depende
- [ ] 1.3 Crear el script `geo:load` (descarga en caché, comprobación de la suma, mapeo y carga idempotente en una transacción) y ejecutarlo antes de `test:e2e` si la tabla está vacía; verificar que dos ejecuciones seguidas dejan la tabla igual
- [ ] 1.4 Implementar `GeoService.countryAt` con las dos consultas de design §2 y `GET /api/geo/country`; verificar con pruebas e2e todos los puntos de referencia de design §4, un 400 con coordenadas no válidas y un 503 cuando la consulta falla

## 2. Formulario

- [ ] 2.1 Decidir la pregunta abierta sobre la corrección manual y usar `GET /api/geo/country` como fuente del país propuesto (design §3); verificar con Vitest la propuesta al marcar y al mover el punto, y el aviso si falla

## 3. Documentación y comprobación final

- [ ] 3.1 Actualizar el stack, "Puesta en marcha" y "Comandos" de `AGENTS.md` con PostGIS y `geo:load`; verificar que la puesta en marcha documentada funciona en una base de datos vacía
- [ ] 3.2 Ejecutar `pnpm verify` con la base de datos arrancada y `pnpm dev` detenido; verificar que termina sin errores
