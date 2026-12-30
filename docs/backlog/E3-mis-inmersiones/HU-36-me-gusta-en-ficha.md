# HU-36 — «Me gusta» en la ficha

> Como **buceador**, quiero ver cuántos "me gusta" tiene una inmersión para saber cómo se valora.

**Épica:** [E3 — Mis inmersiones](./README.md) · **PRD:** RF-27, RF-54

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · El número — RF-27
- **Given** una inmersión con «me gusta»
- **When** se abre su ficha
- **Then** se ve cuántos tiene

### CA-2 · Ninguno — ✅ Aprobado
- **Given** una inmersión sin «me gusta»
- **When** se abre su ficha
- **Then** se muestra cero

### CA-3 · En las propias — RF-27, RF-40
- **Given** un buceador en la ficha de una inmersión suya
- **When** mira los «me gusta»
- **Then** ve el número, pero no puede dar el suyo

### CA-4 · Solo el número — RF-27
- **Given** un autor cuya inmersión tiene «me gusta»
- **When** abre la ficha
- **Then** no se le dice quién los ha dado

### CA-5 · Al abrir — ✅ Aprobado
- **Given** una inmersión que ha recibido nuevos «me gusta»
- **When** el autor abre la ficha
- **Then** ve el número actualizado

### CA-6 · Privada — ✅ Aprobado
- **Given** una inmersión que tenía «me gusta» y ahora es privada
- **When** su autor abre la ficha
- **Then** sigue viendo el número

### CA-7 · Baja de quien lo dio — RF-9
- **Given** un usuario que dio «me gusta» y se da de baja
- **When** se abre la ficha
- **Then** su «me gusta» ya no cuenta

### CA-8 · Usuario bloqueado — RF-54
- **Given** un usuario bloqueado que había dado «me gusta»
- **When** se abre la ficha
- **Then** su «me gusta» sigue contando
