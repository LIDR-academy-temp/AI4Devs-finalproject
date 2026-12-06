# DOC-FE-01 — Consentimiento de Cerca revocable

**Trazabilidad canónica**

- **Spec:** spec-mapa.md (fuera de esta copia)
- **RF:** RF-05

**Tipo:** frontend · **Estado:** pendiente y bloqueante · **Origen:** S22/S26, matriz de seguridad.

**Objetivo:** explicar qué servicios reciben consultas de Cerca y permitir retirar la autorización.

**Trabajo:** revisar aviso y tutorial, nombrar proveedores y datos enviados, añadir revocación en Ajustes, impedir precargas sin consentimiento y traducir el flujo.

**Aceptación:** rechazar no lanza consultas; aceptar habilita solo lo explicado; retirar impide nuevas consultas; el tutorial no fuerza la aceptación.

**Validación:** aceptar, rechazar, revocar, reiniciar, recorrer el tutorial y comprobar tráfico real.

## Relación con historias

- Ticket transversal: se valida contra el PRD, las specs y los ADR correspondientes.
