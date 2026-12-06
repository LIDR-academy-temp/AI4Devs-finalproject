# DOC-PERF-01 — Medir memoria de Global en release

- **RF:** [RF-02](../requisitos/rf-02-global-en-el-mapa.md), [RF-06](../requisitos/rf-06-historia-de-un-spot.md)
- **Estado:** en curso — mitigado; falta la medición sistemática
- **Tipo:** rendimiento
- **Origen:** P4, P5, P16 y P17

**Aceptación:** 200 desplazamientos rápidos no producen `OutOfMemoryError`; la medición distingue desarrollo de release y montón Java de memoria nativa.
