# HU-13 — Crear una inmersión

> Como **buceador**, quiero crear una inmersión con sus datos obligatorios para guardarla en mi historial.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-10

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Creación correcta — RF-10, RF-64
- **Given** un buceador con sesión
- **When** rellena título, ubicación, país, fecha, duración, profundidad máxima, tipo de gas y visibilidad, y guarda
- **Then** se crea una inmersión suya con esos datos

### CA-2 · Solo lo obligatorio — RF-10, RF-12
- **Given** un buceador que no rellena ningún dato opcional
- **When** guarda con los obligatorios completos
- **Then** la inmersión se crea

### CA-3 · Registro rápido — RNF-3
- **Given** un buceador real con un móvil, sin ayuda
- **When** registra una inmersión solo con los campos obligatorios
- **Then** lo consigue en menos de 2 minutos

### CA-4 · Valores ya puestos — ✅ Aprobado
- **Given** un buceador que abre una inmersión nueva
- **When** ve el formulario
- **Then** la fecha y el resto de datos obligatorios, salvo la visibilidad, están vacíos

### CA-5 · Después de guardar — ✅ Aprobado
- **Given** un buceador que guarda una inmersión nueva
- **When** se completa el guardado
- **Then** ve la ficha de esa inmersión

### CA-6 · Guardar dos veces — ✅ Aprobado
- **Given** un buceador en el formulario completo
- **When** pulsa guardar varias veces seguidas
- **Then** se crea una sola inmersión

### CA-7 · Fallo al guardar — ✅ Aprobado
- **Given** un buceador que se ha quedado sin conexión
- **When** intenta guardar
- **Then** se le avisa de que no se ha guardado y lo escrito sigue en pantalla para reintentarlo

### CA-8 · Salir a medias — ✅ Aprobado
- **Given** un buceador con datos escritos sin guardar
- **When** intenta salir del formulario
- **Then** se le pide confirmación; si sale, no se guarda ninguna inmersión ni borrador

### CA-9 · Inmersiones parecidas — ✅ Aprobado
- **Given** un buceador con una inmersión guardada
- **When** crea otra con el mismo título, fecha y lugar
- **Then** se admite
