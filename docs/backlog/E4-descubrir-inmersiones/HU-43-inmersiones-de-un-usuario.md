# HU-43 — Inmersiones públicas de un usuario

> Como **buceador**, quiero ver las inmersiones públicas de un usuario concreto para saber dónde ha buceado.

**Épica:** [E4 — Descubrir inmersiones](./README.md) · **PRD:** RF-34

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Sus públicas — RF-34
- **Given** un buceador que elige un usuario en los resultados
- **When** lo abre
- **Then** ve la lista de sus inmersiones públicas

### CA-2 · Sin privadas — RF-36
- **Given** un usuario con inmersiones privadas
- **When** otro abre su lista
- **Then** no aparecen

### CA-3 · Sin ocultas — RF-49
- **Given** un usuario con inmersiones ocultas
- **When** otro abre su lista
- **Then** no aparecen

### CA-4 · De quién es — ✅ Aprobado
- **Given** un buceador en la lista de un usuario
- **When** la mira
- **Then** ve su nombre de usuario y su nombre visible

### CA-5 · Orden — ✅ Aprobado
- **Given** la lista de un usuario
- **When** se muestra
- **Then** va de la fecha de inmersión más reciente a la más antigua

### CA-6 · Sin inmersiones públicas — ✅ Aprobado
- **Given** un usuario sin ninguna visible
- **When** se abre su lista
- **Then** ve un mensaje que lo explica

### CA-7 · Ya no disponible — ✅ Aprobado
- **Given** un usuario que ha sido bloqueado o se ha dado de baja
- **When** alguien intenta abrir su lista
- **Then** ve que el usuario no está disponible

### CA-8 · Desde el autor — ✅ Aprobado
- **Given** un buceador en el feed o en la ficha de otro
- **When** pulsa el nombre del autor
- **Then** llega a la lista de sus inmersiones públicas
