# HU-01 — Ver Global en el mapa

**Como** persona con fotos geolocalizadas, **quiero** verlas en el mapa al conceder acceso a la galería, **para** recuperar recuerdos sin mantener álbumes manuales.

**Criterios de aceptación**

- La app indexa los medios sin duplicar los originales.
- Global pinta solo los medios con ubicación conocida.
- La importación se hace por lotes, se puede reanudar y no bloquea la interfaz.
- En release se mide la importación de 10.000 fotos.

**Estado:** construido; rendimiento pendiente de medir en release. **RF:** RF-02. **Fuente:** `docs/specs/spec-global-y-galeria.md`.

## Tickets relacionados

- [DOC-PERF-01](../tickets/doc-perf-01-medir-memoria-de-global-en-release.md)
- [DOC-QA-01](../tickets/doc-qa-01-cerrar-diagnosticos-de-ubicacion-de-medios.md)
- [DOC-DB-01](../tickets/doc-db-01-migraciones-sqlite-recuperables.md)
