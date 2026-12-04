# HU-62 — Volver a mostrar una inmersión

> Como **administrador**, quiero volver a mostrar una inmersión que oculté para deshacer una moderación.

**Épica:** [E7 — Administración](./README.md) · **PRD:** RF-50

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Volver a mostrar — RF-50
- **Given** una inmersión pública oculta
- **When** el administrador la vuelve a mostrar
- **Then** deja de estar oculta

### CA-2 · Reaparece — RF-50
- **Given** una inmersión que se vuelve a mostrar
- **When** otro usuario recorre el feed, la búsqueda o el mapa
- **Then** la ve como cualquier inmersión pública

### CA-3 · Recupera lo que tenía — RF-42
- **Given** una inmersión que se vuelve a mostrar
- **When** se consulta
- **Then** recupera sus «me gusta», vuelve a las favoritas y sus enlaces compartidos funcionan

### CA-4 · Desaparece la marca — RF-28, RF-50
- **Given** una inmersión que se vuelve a mostrar
- **When** su autor la consulta
- **Then** ya no está marcada como oculta

### CA-5 · Desde el listado de ocultas — RF-63
- **Given** el listado de inmersiones ocultas
- **When** el administrador vuelve a mostrar una
- **Then** sale del listado

### CA-6 · Sin confirmación — RF-50
- **Given** un administrador que pulsa volver a mostrar
- **When** pulsa
- **Then** se muestra sin pedir confirmación

### CA-7 · Autor bloqueado — RF-54
- **Given** una inmersión oculta de un usuario bloqueado
- **When** el administrador la vuelve a mostrar
- **Then** deja de estar oculta, pero los demás no la ven mientras el autor siga bloqueado

### CA-8 · Ha pasado a privada — RF-52
- **Given** una inmersión oculta que su autor acaba de pasar a privada
- **When** el administrador pulsa volver a mostrar
- **Then** no se realiza y ve que ya no está disponible

### CA-9 · Eliminada mientras tanto — ✅ Aprobado
- **Given** una inmersión oculta que ya se ha eliminado
- **When** el administrador pulsa volver a mostrar
- **Then** ve que ya no existe y sale del listado

### CA-10 · Sin aviso — PRD §4.2
- **Given** un administrador que vuelve a mostrar una inmersión
- **When** lo hace
- **Then** el autor no recibe ninguna notificación

### CA-11 · Fallo — ✅ Aprobado
- **Given** un administrador sin conexión
- **When** intenta volver a mostrarla
- **Then** se le avisa y sigue oculta

### CA-12 · Ya la había mostrado otro — ✅ Aprobado
- **Given** una inmersión que otro administrador acaba de volver a mostrar
- **When** el administrador pulsa volver a mostrar
- **Then** sigue visible, no se produce ningún error y sale del listado de ocultas
