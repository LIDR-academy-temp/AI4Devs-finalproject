# HU-51 — Listado de favoritas

> Como **buceador**, quiero consultar mi listado de favoritas para volver a las inmersiones que me interesan.

**Épica:** [E5 — Interacción social](./README.md) · **PRD:** RF-41

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Ver las favoritas — RF-41
- **Given** un buceador con favoritas
- **When** abre su listado
- **Then** las ve

### CA-2 · Solo las suyas — RF-41
- **Given** otros buceadores con sus favoritas
- **When** el buceador abre su listado
- **Then** solo ve las que él ha guardado

### CA-3 · Orden — RF-41
- **Given** varias favoritas
- **When** se muestra el listado
- **Then** va primero la guardada más recientemente

### CA-4 · Qué muestra cada una — ✅ Aprobado
- **Given** un buceador en sus favoritas
- **When** mira una
- **Then** ve el título, la fecha, el país, el autor, la profundidad, la duración y la primera foto si la tiene

### CA-5 · Abrir la ficha — ✅ Aprobado
- **Given** una favorita del listado
- **When** el buceador la pulsa
- **Then** se abre su ficha

### CA-6 · Volver al listado — ✅ Aprobado
- **Given** un buceador que abre una ficha desde sus favoritas
- **When** vuelve
- **Then** sigue en el mismo punto

### CA-7 · Sin favoritas — ✅ Aprobado
- **Given** un buceador que no ha guardado ninguna
- **When** abre el listado
- **Then** ve un mensaje que explica cómo guardarlas

### CA-8 · Muchas favoritas — ✅ Aprobado
- **Given** un buceador con muchas
- **When** recorre el listado
- **Then** se van cargando y puede llegar a todas

### CA-9 · Fallo de carga — ✅ Aprobado
- **Given** un listado que no se puede cargar
- **When** el buceador lo abre
- **Then** ve un aviso y puede reintentarlo; no se le dice que no tiene favoritas

### CA-10 · Datos al día — ✅ Aprobado
- **Given** una favorita que su autor ha editado
- **When** el buceador abre el listado
- **Then** ve los datos actuales

### CA-11 · En el móvil — RNF-1
- **Given** una pantalla de 360 px de ancho
- **When** se usa el listado
- **Then** se ve sin desplazarse en horizontal
