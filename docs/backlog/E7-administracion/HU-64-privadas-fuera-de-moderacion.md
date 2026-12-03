# HU-64 — Las privadas, fuera de la administración

> Como **buceador**, quiero que el administrador no pueda ver ni moderar mis inmersiones privadas para confiar en que son solo mías.

**Épica:** [E7 — Administración](./README.md) · **PRD:** RF-52

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · No puede verlas — RF-52, RNF-6
- **Given** una inmersión privada de otro
- **When** un administrador intenta verla
- **Then** no puede

### CA-2 · No aparecen — RF-36
- **Given** un administrador que recorre el feed, la búsqueda, el mapa o las inmersiones de un usuario
- **When** hay inmersiones privadas
- **Then** no aparecen

### CA-3 · Enlace directo — RNF-6
- **Given** el enlace directo a una inmersión privada de otro
- **When** un administrador lo abre
- **Then** no ve su contenido

### CA-4 · Fotos — RNF-6
- **Given** el enlace directo a una foto de una inmersión privada de otro
- **When** un administrador lo abre
- **Then** no ve la foto

### CA-5 · No puede moderarlas — RF-52
- **Given** una inmersión privada de otro
- **When** un administrador quiere ocultarla o eliminarla
- **Then** no puede

### CA-6 · Oculta que pasa a privada — RF-52, RF-63
- **Given** una inmersión oculta que su autor pasa a privada
- **When** el administrador consulta las ocultas
- **Then** no aparece ni puede verla

### CA-7 · Vuelve a ser pública — RF-49, RF-63
- **Given** una inmersión oculta que su autor vuelve a hacer pública
- **When** el administrador consulta las ocultas
- **Then** aparece de nuevo, todavía oculta

### CA-8 · Sin rastro indirecto — ✅ Aprobado
- **Given** un usuario con inmersiones privadas
- **When** el administrador consulta sus datos o sus inmersiones
- **Then** no ve cuántas tiene ni ningún dato de ellas

### CA-9 · Bloquear no da acceso — RF-52
- **Given** un usuario bloqueado
- **When** el administrador lo gestiona
- **Then** sigue sin poder ver sus inmersiones privadas

### CA-10 · Las suyas — RF-48
- **Given** un administrador con inmersiones privadas propias
- **When** las consulta
- **Then** las ve como su autor

### CA-11 · Pasa a privada con la ficha abierta — RF-52
- **Given** una inmersión que su autor pasa a privada mientras el administrador la mira
- **When** el administrador intenta cualquier acción
- **Then** no se realiza y ve que ya no está disponible
