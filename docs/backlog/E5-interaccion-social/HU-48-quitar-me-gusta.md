# HU-48 — Quitar mi «me gusta»

> Como **buceador**, quiero quitar mi "me gusta" para corregir mi valoración.

**Épica:** [E5 — Interacción social](./README.md) · **PRD:** RF-37, RF-38

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Quitarlo — RF-37
- **Given** una inmersión a la que el buceador dio «me gusta»
- **When** lo quita
- **Then** deja de contar como suyo

### CA-2 · El contador baja — RF-38
- **Given** una ficha con su «me gusta»
- **When** lo quita
- **Then** el número disminuye en uno

### CA-3 · Volver a darlo — RF-37
- **Given** un buceador que quitó su «me gusta»
- **When** lo vuelve a dar
- **Then** cuenta una sola vez

### CA-4 · Sin confirmación — ✅ Aprobado
- **Given** un buceador que quita su «me gusta»
- **When** pulsa
- **Then** se quita sin pedir confirmación

### CA-5 · Fallo al quitarlo — ✅ Aprobado
- **Given** un buceador sin conexión
- **When** intenta quitarlo
- **Then** se le avisa y todo vuelve a como estaba

### CA-6 · Solo el propio — RF-37
- **Given** una inmersión con «me gusta» de varias personas
- **When** el buceador quita el suyo
- **Then** los de los demás no cambian
