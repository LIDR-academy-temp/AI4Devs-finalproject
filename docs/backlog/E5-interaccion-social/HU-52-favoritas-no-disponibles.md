# HU-52 — Favoritas que ya no están disponibles

> Como **buceador**, quiero que mis favoritas no muestren inmersiones que ya no están disponibles para no encontrar contenido inaccesible.

**Épica:** [E5 — Interacción social](./README.md) · **PRD:** RF-42

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Pasa a privada — RF-42
- **Given** una favorita que su autor pasa a privada
- **When** el buceador abre sus favoritas
- **Then** no aparece

### CA-2 · Se elimina — RF-42
- **Given** una favorita eliminada
- **When** se abre el listado
- **Then** no aparece

### CA-3 · Se oculta — RF-42
- **Given** una favorita ocultada por moderación
- **When** se abre el listado
- **Then** no aparece

### CA-4 · Autor bloqueado — RF-42
- **Given** una favorita de un usuario bloqueado
- **When** se abre el listado
- **Then** no aparece

### CA-5 · Autor dado de baja — RF-9
- **Given** una favorita de un usuario que se da de baja
- **When** se abre el listado
- **Then** no aparece nunca más

### CA-6 · Vuelve a ser pública — RF-42
- **Given** una favorita que pasó a privada y vuelve a ser pública
- **When** se abre el listado
- **Then** aparece otra vez

### CA-7 · Se vuelve a mostrar o se desbloquea — RF-42
- **Given** una favorita oculta que el administrador vuelve a mostrar, o cuyo autor es desbloqueado
- **When** se abre el listado
- **Then** aparece otra vez, con sus «me gusta»

### CA-8 · Sin huecos ni avisos — ✅ Aprobado
- **Given** una favorita que deja de estar disponible
- **When** el buceador consulta su lista
- **Then** simplemente no está; no recibe ningún aviso ni ve una entrada vacía

### CA-9 · Con la lista abierta — ✅ Aprobado
- **Given** una favorita que deja de estar disponible con el listado en pantalla
- **When** el buceador la pulsa
- **Then** ve que no está disponible y desaparece de la lista
