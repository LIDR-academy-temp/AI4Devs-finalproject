# HU-27 — Cambiar la visibilidad

> Como **buceador**, quiero cambiar la visibilidad de una inmersión ya guardada para mostrarla u ocultarla cuando quiera.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-19, RF-42

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · De pública a privada — RF-19, RF-36
- **Given** una inmersión pública
- **When** su autor la pasa a privada
- **Then** deja de verse para los demás en el feed, la búsqueda, el mapa y la ficha

### CA-2 · De privada a pública — RF-19, RF-29
- **Given** una inmersión privada
- **When** su autor la pasa a pública
- **Then** los demás pueden encontrarla y abrirla

### CA-3 · Favoritas de otros — RF-42
- **Given** una inmersión guardada como favorita por otros
- **When** pasa a privada
- **Then** deja de mostrarse en sus favoritas

### CA-4 · Enlaces compartidos — RF-47
- **Given** una inmersión ya compartida
- **When** pasa a privada y alguien abre el enlace
- **Then** ve que la inmersión no está disponible

### CA-5 · Volver a pública — RF-42
- **Given** una inmersión que fue pública, pasó a privada y vuelve a ser pública
- **When** se consulta
- **Then** recupera sus «me gusta», vuelve a las favoritas y sus enlaces compartidos funcionan

### CA-6 · Sin confirmación — ✅ Aprobado
- **Given** un buceador que cambia la visibilidad
- **When** guarda
- **Then** el cambio se aplica sin pedir una confirmación aparte

### CA-7 · Inmersión oculta — RF-49
- **Given** una inmersión oculta por moderación
- **When** su autor la pasa a privada o a pública
- **Then** sigue oculta
