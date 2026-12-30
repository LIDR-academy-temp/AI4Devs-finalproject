# HU-30 — Listado de mis inmersiones

> Como **buceador**, quiero ver el listado de mis inmersiones, de la más reciente a la más antigua, para repasar mi historial.

**Épica:** [E3 — Mis inmersiones](./README.md) · **PRD:** RF-23

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Todas las mías — RF-23, RF-24
- **Given** un buceador con inmersiones públicas, privadas y ocultas
- **When** abre su listado
- **Then** ve todas ellas

### CA-2 · Orden — RF-23
- **Given** un buceador con inmersiones de distintas fechas
- **When** abre su listado
- **Then** aparecen de la fecha más reciente a la más antigua

### CA-3 · Solo las mías — RF-23
- **Given** un buceador cuando otros tienen inmersiones
- **When** abre su listado
- **Then** no ve ninguna ajena

### CA-4 · Mismo día — ✅ Aprobado
- **Given** varias inmersiones con la misma fecha
- **When** se ordenan
- **Then** va primero la de hora más tarde; las que no tienen hora van después, empezando por la registrada más recientemente

### CA-5 · Qué muestra cada una — ✅ Aprobado
- **Given** un buceador en su listado
- **When** mira una inmersión
- **Then** ve el título, la fecha, el país, la profundidad, la duración y la primera foto si la tiene

### CA-6 · Sin inmersiones — ✅ Aprobado
- **Given** un buceador que no ha registrado ninguna
- **When** abre su listado
- **Then** ve un mensaje que le invita a registrar la primera

### CA-7 · Muchas inmersiones — ✅ Aprobado
- **Given** un buceador con cientos de inmersiones
- **When** recorre el listado
- **Then** se van cargando sin bloquear la pantalla y puede llegar hasta la más antigua

### CA-8 · Volver al listado — ✅ Aprobado
- **Given** un buceador que abre una ficha desde un punto avanzado del listado
- **When** vuelve
- **Then** sigue en el mismo punto

### CA-9 · Fallo de carga — ✅ Aprobado
- **Given** un buceador cuyo listado no se puede cargar
- **When** lo abre
- **Then** ve un aviso y puede reintentarlo; no se le dice que no tiene inmersiones

### CA-10 · Al día — ✅ Aprobado
- **Given** un buceador que acaba de crear, editar o eliminar una inmersión
- **When** vuelve al listado
- **Then** ve el cambio

### CA-11 · En el móvil — RNF-1
- **Given** una pantalla de 360 px de ancho
- **When** se usa el listado
- **Then** se ve sin desplazarse en horizontal
