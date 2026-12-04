# HU-18 — País asignado automáticamente

> Como **buceador**, quiero que el país se asigne solo, también si buceé mar adentro, para no tener que indicarlo.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-14

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Punto en tierra — RF-14
- **Given** un punto situado en un país
- **When** se guarda la inmersión
- **Then** la inmersión queda asignada a ese país

### CA-2 · Punto en el mar — RF-14
- **Given** un punto mar adentro
- **When** se guarda la inmersión
- **Then** se le asigna el país de la costa más cercana

### CA-3 · No se elige — RF-14
- **Given** un buceador registrando o editando
- **When** quiere cambiar el país
- **Then** no puede; solo cambia si cambia el punto

### CA-4 · En la ficha — RF-14
- **Given** una inmersión guardada
- **When** el buceador abre su ficha
- **Then** ve el país

### CA-5 · Antes de guardar — ✅ Aprobado
- **Given** un buceador que marca o mueve el punto
- **When** todavía no ha guardado
- **Then** ve qué país se asignará

### CA-6 · Cambio de punto — ✅ Aprobado
- **Given** una inmersión guardada
- **When** su punto se mueve a otro país
- **Then** el país se actualiza

### CA-7 · Idioma — ✅ Aprobado
- **Given** un buceador con la aplicación en español o en inglés
- **When** ve el país
- **Then** su nombre aparece en ese idioma

### CA-8 · Lugar sin país — ✅ Aprobado
- **Given** un punto en la Antártida o junto a ella
- **When** se guarda la inmersión
- **Then** se admite y la zona que se muestra es «Antártida»

### CA-9 · No se puede determinar — ✅ Aprobado
- **Given** un fallo al averiguar el país
- **When** el buceador intenta guardar
- **Then** no se guarda sin país: se le avisa y puede reintentarlo sin perder lo escrito

### CA-10 · Territorios alejados de su país — RF-14
- **Given** un punto en un territorio alejado de su país, como Bonaire o la Polinesia Francesa
- **When** se asigna la zona
- **Then** se muestra el territorio con su propio nombre; una región integrada en el país, como Canarias, se muestra como España
