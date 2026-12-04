# HU-37 — Ver mis inmersiones ocultas

> Como **buceador**, quiero seguir viendo una inmersión mía que ha sido ocultada, marcada como tal, para saber que los demás ya no la ven.

**Épica:** [E3 — Mis inmersiones](./README.md) · **PRD:** RF-28, RF-44

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · En el listado — RF-28
- **Given** una inmersión ocultada por el administrador
- **When** su autor abre el listado
- **Then** la ve, marcada como «oculta por moderación»

### CA-2 · En el mapa — RF-28
- **Given** una inmersión oculta
- **When** su autor abre el mapa
- **Then** la sigue viendo, marcada como «oculta por moderación»

### CA-3 · En la ficha — RF-28
- **Given** una inmersión oculta
- **When** su autor abre la ficha
- **Then** ve todo su contenido y la marca de «oculta por moderación»

### CA-4 · Sin notificación — RF-28
- **Given** un administrador que oculta una inmersión
- **When** lo hace
- **Then** el autor no recibe ningún aviso; lo ve al consultar sus inmersiones

### CA-5 · Qué significa — ✅ Aprobado
- **Given** un autor en la ficha de una inmersión oculta
- **When** lee la marca
- **Then** se le explica que los demás no pueden verla

### CA-6 · Sin motivo — ✅ Aprobado
- **Given** un autor ante una inmersión oculta
- **When** consulta la ficha
- **Then** no se le muestra el motivo

### CA-7 · Editar o eliminar — RF-19, RF-20, RF-49
- **Given** una inmersión oculta
- **When** su autor la edita o la elimina
- **Then** puede hacerlo; si la edita, sigue oculta

### CA-8 · Sin compartir — RF-44
- **Given** una inmersión oculta
- **When** su autor abre la ficha
- **Then** no se le ofrece compartirla

### CA-9 · Vuelve a mostrarse — RF-50
- **Given** una inmersión que el administrador vuelve a mostrar
- **When** su autor la consulta
- **Then** ya no tiene la marca
