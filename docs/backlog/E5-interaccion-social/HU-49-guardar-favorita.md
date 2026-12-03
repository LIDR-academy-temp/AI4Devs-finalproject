# HU-49 — Guardar como favorita

> Como **buceador**, quiero guardar como favorita una inmersión de otro para recuperarla cuando planifique un viaje.

**Épica:** [E5 — Interacción social](./README.md) · **PRD:** RF-39, RF-40, RF-48

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Guardar — RF-39, RF-41
- **Given** la ficha de una inmersión pública de otro
- **When** el buceador la guarda como favorita
- **Then** queda en sus favoritas

### CA-2 · Se recuerda — ✅ Aprobado
- **Given** una inmersión ya guardada
- **When** el buceador abre su ficha
- **Then** ve que está en favoritas y no puede guardarla dos veces

### CA-3 · No las propias — RF-40
- **Given** la ficha de una inmersión suya
- **When** el buceador la mira
- **Then** no puede guardarla como favorita

### CA-4 · Solo públicas — RF-36, RF-39
- **Given** una inmersión privada de otro
- **When** el buceador quiere guardarla
- **Then** no puede

### CA-5 · Independiente del «me gusta» — ✅ Aprobado
- **Given** un buceador que guarda una favorita
- **When** lo hace
- **Then** no se da «me gusta»; y al revés

### CA-6 · Solo suyas — RF-39
- **Given** las favoritas de un buceador
- **When** otra persona usa la aplicación
- **Then** no ve qué ha guardado ni cuánta gente ha guardado una inmersión

### CA-7 · Sin límite — ✅ Aprobado
- **Given** un buceador con muchas favoritas
- **When** guarda otra
- **Then** se admite

### CA-8 · Fallo al guardar — ✅ Aprobado
- **Given** un buceador sin conexión
- **When** intenta guardarla
- **Then** se le avisa y no aparece como guardada

### CA-9 · Ya no disponible — ✅ Aprobado
- **Given** una inmersión que deja de estar disponible mientras se ve su ficha
- **When** el buceador la guarda
- **Then** ve que no está disponible y no se guarda

### CA-10 · Perceptible sin color — RNF-10
- **Given** un buceador que usa el teclado o un lector de pantalla
- **When** llega al botón
- **Then** puede usarlo y sabe si ya es favorita

### CA-11 · El administrador también — RF-48
- **Given** un administrador en la ficha de una inmersión pública de otro
- **When** la guarda como favorita
- **Then** queda en sus favoritas, como las de cualquier buceador
