# HU-78 — Listado de inmersiones ocultas

> Como **administrador**, quiero consultar el listado de inmersiones ocultas para revisarlas y volver a mostrarlas o eliminarlas.

**Épica:** [E7 — Administración](./README.md) · **PRD:** RF-63

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Consultar — RF-63
- **Given** un administrador
- **When** abre el listado de inmersiones ocultas
- **Then** ve las que están ocultas por moderación

### CA-2 · Qué muestra — ✅ Aprobado
- **Given** una inmersión del listado
- **When** el administrador la mira
- **Then** ve el título, el autor, la fecha de la inmersión, el país, la primera foto si la tiene y cuándo se ocultó

### CA-3 · Orden — ✅ Aprobado
- **Given** varias inmersiones ocultas
- **When** se muestra el listado
- **Then** va primero la ocultada más recientemente

### CA-4 · Revisar la ficha — RF-63
- **Given** una inmersión del listado
- **When** el administrador la abre
- **Then** ve su ficha completa, marcada como oculta

### CA-5 · Actuar — RF-63
- **Given** una inmersión del listado
- **When** el administrador decide
- **Then** puede volver a mostrarla o eliminarla

### CA-6 · Las privadas no aparecen — RF-63
- **Given** una inmersión oculta que su autor tiene como privada
- **When** se consulta el listado
- **Then** no aparece

### CA-7 · De cualquier administrador — RF-63
- **Given** inmersiones ocultadas por distintos administradores
- **When** uno de ellos consulta el listado
- **Then** ve todas

### CA-8 · La elimina su autor — ✅ Aprobado (HU-28 CA-8)
- **Given** una inmersión oculta que su autor elimina
- **When** se consulta el listado
- **Then** ya no está

### CA-9 · Autor dado de baja — RF-9
- **Given** un autor con inmersiones ocultas que se da de baja
- **When** se consulta el listado
- **Then** ya no están

### CA-10 · Autor bloqueado — ✅ Aprobado
- **Given** una inmersión oculta cuyo autor está bloqueado
- **When** se consulta el listado
- **Then** aparece, indicando que su autor está bloqueado

### CA-11 · Sin ocultas — ✅ Aprobado
- **Given** ninguna inmersión oculta
- **When** se abre el listado
- **Then** ve un mensaje que lo indica

### CA-12 · Muchas ocultas — ✅ Aprobado
- **Given** un listado largo
- **When** el administrador lo recorre
- **Then** se van cargando y puede llegar a todas

### CA-13 · Fallo de carga — ✅ Aprobado
- **Given** un listado que no se puede cargar
- **When** el administrador lo abre
- **Then** ve un aviso y puede reintentarlo; no se le dice que no hay ninguna

### CA-14 · Solo administradores — RF-48
- **Given** una persona que no es administrador
- **When** intenta consultar el listado
- **Then** no puede

### CA-15 · Volver al listado — ✅ Aprobado
- **Given** un administrador que abre una ficha desde el listado de ocultas
- **When** vuelve
- **Then** sigue en el mismo punto

### CA-16 · En el móvil — RNF-1
- **Given** una pantalla de 360 px de ancho
- **When** se usa el listado
- **Then** se ve sin desplazarse en horizontal
