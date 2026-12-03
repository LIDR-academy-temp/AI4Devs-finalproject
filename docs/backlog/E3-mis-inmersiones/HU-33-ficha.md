# HU-33 — Ficha de una inmersión

> Como **buceador**, quiero abrir la ficha de una inmersión desde el listado o el mapa para consultar todos sus datos y el país.

**Épica:** [E3 — Mis inmersiones](./README.md) · **PRD:** RF-26, RF-27

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Desde el listado — RF-26
- **Given** un buceador en su listado
- **When** pulsa una inmersión
- **Then** se abre su ficha

### CA-2 · Desde el mapa — RF-26
- **Given** un buceador en su mapa
- **When** pulsa el punto de una inmersión
- **Then** se abre su ficha

### CA-3 · Todos los datos — RF-27
- **Given** una inmersión guardada
- **When** el autor abre su ficha
- **Then** ve el título, la fecha, la duración, la profundidad máxima, el gas, la visibilidad, el país y los opcionales rellenados

### CA-4 · Sin huecos — RF-27
- **Given** una inmersión sin algunos datos opcionales
- **When** se abre la ficha
- **Then** no aparecen apartados vacíos

### CA-5 · El punto en el mapa — ✅ Aprobado
- **Given** una inmersión guardada
- **When** se abre la ficha
- **Then** se ve su punto en un mapa

### CA-6 · Formato según idioma — ✅ Aprobado
- **Given** un buceador con la aplicación en español o en inglés
- **When** lee la fecha y las cifras
- **Then** tienen el formato propio de ese idioma

### CA-7 · Acciones del autor — ✅ Aprobado
- **Given** un buceador en la ficha de una inmersión suya
- **When** quiere modificarla
- **Then** desde ahí puede editarla o eliminarla

### CA-8 · Volver — ✅ Aprobado
- **Given** un buceador que ha abierto una ficha
- **When** vuelve atrás
- **Then** regresa al listado o al mapa, según de dónde venía

### CA-9 · Dirección propia — ✅ Aprobado
- **Given** un buceador en una ficha
- **When** recarga la página o guarda su dirección y vuelve con la sesión iniciada
- **Then** llega a la misma ficha

### CA-10 · Ya no existe — ✅ Aprobado
- **Given** una inmersión eliminada que todavía aparece en pantalla
- **When** el buceador intenta abrirla
- **Then** ve que ya no existe
