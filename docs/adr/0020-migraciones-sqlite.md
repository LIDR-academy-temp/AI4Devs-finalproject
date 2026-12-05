# ADR-0020: Migraciones de SQLite con `PRAGMA user_version`

- **Estado:** Aceptada
- **Fecha:** 2026-11-11

## Contexto

El modelo de datos cambió cinco veces en dos días:

| Versión | Contenido |
| --- | --- |
| v1 | Fotos copiadas en la app |
| v2 | Toda la galería y spots automáticos |
| v3 | Solo medios propios |
| v4 | Spots del usuario |
| v5 | Índice de Global |

La app aún no tenía usuarios.

## Decisión

- La versión del esquema se guarda en `PRAGMA user_version` y la comprueba `migrar()` (el `onInit` de `SQLiteProvider`).
- **Antes de la beta**, cuando cambia el modelo se borra y se recrea (v1 → v4): los datos eran pruebas o reconstruibles desde la galería.
- **Desde la v5**, las migraciones son **incrementales** (`CREATE TABLE IF NOT EXISTS`, solo lo que falta) para no perder los spots creados.
- Las fechas se guardan en milisegundos; las ubicaciones, en grados (`latitud` y `longitud` reales, `NULL` si no hay).

## Consecuencias

- En la beta y después, toda migración debe conservar los datos del usuario.
- Los spots y sus asignaciones solo existen en el móvil: hasta que exista la copia de seguridad (fase 2), desinstalar la app los pierde.


