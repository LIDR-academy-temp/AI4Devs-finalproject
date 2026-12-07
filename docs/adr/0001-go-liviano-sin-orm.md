# ADR-0001 · Backend en Go liviano, sin framework ni ORM

**Estado:** Aceptado · **Fecha:** 2026-12-05 · **Decide:** Israel Axel Zeromski

## Contexto
El backend tiene que hacerse en unas 30 horas, por una sola persona, y la regla central del producto (cuándo se termina la bolsa) depende de consultas con rangos (`numrange`), agregaciones por fecha y transacciones. El autor prefiere Go o Java.

## Decisión
Go con la librería estándar `net/http` y `chi` como router; `pgx` como driver de PostgreSQL; `sqlc` para generar código tipado a partir de SQL escrito a mano; `goose` para las migraciones.

## Alternativas descartadas
- **Gin o Echo con GORM:** traen más resuelto, pero el ORM esconde el SQL justo en las consultas que más importan (rangos, superposición, "venta recuperada") y suma una capa que hay que aprender a esquivar.
- **Java con Spring Boot + JPA:** muy completo, pero con más configuración y tiempo de arranque que no aportan nada a un MVP de este tamaño.

## Consecuencias
- ✅ El SQL queda a la vista y versionado en `db/queries/`; `sqlc` detecta en compilación si una consulta no coincide con el esquema.
- ✅ Un binario estático, chico y rápido de desplegar.
- ✅ El código sigue el estilo idiomático de Go: fácil de leer para cualquier dev de Go, y también para un agente de IA.
- ⚠️ Más código propio en lo repetitivo (validación de entrada, mapeo de errores a HTTP).
- ⚠️ No hay generación automática del OpenAPI desde el código: el contrato se mantiene a mano en `docs/api/openapi.yaml` y CI verifica que las rutas coincidan.
