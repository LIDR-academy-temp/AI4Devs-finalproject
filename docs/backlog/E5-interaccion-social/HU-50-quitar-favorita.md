# HU-50 — Quitar de favoritas

> Como **buceador**, quiero quitar una inmersión de favoritas para mantener mi lista al día.

**Épica:** [E5 — Interacción social](./README.md) · **PRD:** RF-39

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Desde la ficha — RF-39
- **Given** la ficha de una favorita
- **When** el buceador la quita de favoritas
- **Then** deja de estar en su lista

### CA-2 · Desde el listado — ✅ Aprobado
- **Given** el listado de favoritas
- **When** el buceador quita una
- **Then** desaparece sin tener que abrir su ficha

### CA-3 · Sin confirmación — ✅ Aprobado
- **Given** un buceador que quita una favorita
- **When** pulsa
- **Then** se quita sin pedir confirmación

### CA-4 · Deshacer el error — ✅ Aprobado
- **Given** un buceador que acaba de quitar una favorita desde el listado
- **When** se ha equivocado
- **Then** puede volver a guardarla en ese momento sin ir a buscarla

### CA-5 · La inmersión no cambia — ✅ Aprobado
- **Given** una inmersión quitada de favoritas
- **When** se consulta
- **Then** sigue existiendo y conserva el «me gusta» del buceador si lo tenía

### CA-6 · Fallo al quitarla — ✅ Aprobado
- **Given** un buceador sin conexión
- **When** intenta quitarla
- **Then** se le avisa y sigue en favoritas
