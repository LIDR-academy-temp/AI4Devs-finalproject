# HU-38 — Feed de inmersiones de otros

> Como **buceador**, quiero ver un feed con las inmersiones públicas de otros, ordenadas por fecha de inmersión, para inspirarme.

**Épica:** [E4 — Descubrir inmersiones](./README.md) · **PRD:** RF-29, RF-30

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Públicas de otros — RF-29
- **Given** un buceador y varias inmersiones públicas de otros usuarios
- **When** abre el feed
- **Then** las ve

### CA-2 · Sin las propias — RF-29
- **Given** un buceador con inmersiones públicas
- **When** abre el feed
- **Then** no aparece ninguna suya

### CA-3 · Sin privadas — RF-29, RF-36
- **Given** una inmersión privada de otro
- **When** el buceador abre el feed
- **Then** no aparece

### CA-4 · Sin ocultas — RF-29, RF-49
- **Given** una inmersión oculta por moderación
- **When** se abre el feed
- **Then** no aparece

### CA-5 · Sin usuarios bloqueados — RF-29, RF-54
- **Given** las inmersiones de un usuario bloqueado
- **When** se abre el feed
- **Then** no aparecen

### CA-6 · Orden — RF-30
- **Given** inmersiones de distintas fechas
- **When** se ve el feed
- **Then** aparecen de la fecha de inmersión más reciente a la más antigua, aunque se registraran en otro orden

### CA-7 · Mismo día — ✅ Aprobado
- **Given** varias inmersiones con la misma fecha
- **When** se ordenan
- **Then** va primero la de hora más tarde; las que no tienen hora van después, empezando por la registrada más recientemente

### CA-8 · Qué muestra cada una — ✅ Aprobado
- **Given** un buceador en el feed
- **When** mira una inmersión
- **Then** ve el título, la fecha, el país, el autor, la profundidad, la duración y la primera foto si la tiene

### CA-9 · Muchas inmersiones — ✅ Aprobado
- **Given** un feed con muchas inmersiones
- **When** el buceador lo recorre
- **Then** se van cargando y puede llegar hasta la más antigua

### CA-10 · Volver al feed — ✅ Aprobado
- **Given** un buceador que abre una ficha desde un punto avanzado del feed
- **When** vuelve
- **Then** sigue en el mismo punto

### CA-11 · Feed vacío — ✅ Aprobado
- **Given** que no hay ninguna inmersión pública de otros
- **When** el buceador abre el feed
- **Then** ve un mensaje que lo explica

### CA-12 · Fallo de carga — ✅ Aprobado
- **Given** un feed que no se puede cargar
- **When** el buceador lo abre
- **Then** ve un aviso y puede reintentarlo; no se le dice que no hay inmersiones

### CA-13 · Primeros resultados — RNF-4
- **Given** un móvil de gama media con 4G
- **When** se abre el feed
- **Then** los primeros resultados aparecen en menos de 3 segundos

### CA-14 · Con mucho contenido — RNF-5
- **Given** 1.000 o más inmersiones públicas
- **When** se abre el feed
- **Then** los primeros resultados siguen apareciendo en menos de 3 segundos

### CA-15 · Pantalla de entrada — RF-29
- **Given** un buceador que entra en la aplicación sin venir de un enlace ni de una sesión caducada
- **When** accede
- **Then** ve el feed

### CA-16 · Registrar desde el feed — ✅ Aprobado
- **Given** un buceador en el feed
- **When** quiere registrar una inmersión
- **Then** tiene a la vista la forma de hacerlo, sin buscarla en menús
