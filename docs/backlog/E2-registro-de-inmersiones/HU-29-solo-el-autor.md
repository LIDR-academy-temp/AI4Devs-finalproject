# HU-29 — Solo el autor modifica sus inmersiones

> Como **buceador**, quiero que nadie más pueda editar ni eliminar mis inmersiones para que mi historial sea fiable.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-21

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Sin opciones — RF-21
- **Given** un buceador viendo la inmersión pública de otro
- **When** mira la ficha
- **Then** no tiene opciones para editarla ni eliminarla

### CA-2 · Intento directo — RF-21
- **Given** un buceador que intenta editar o eliminar una inmersión ajena por cualquier otra vía
- **When** lo intenta
- **Then** se rechaza y la inmersión no cambia

### CA-3 · Fotos y vídeo — RF-21
- **Given** un buceador ante una inmersión ajena
- **When** intenta añadir o quitar fotos o el vídeo
- **Then** no puede

### CA-4 · Privada ajena — ✅ Aprobado
- **Given** una inmersión privada de otra persona
- **When** un buceador intenta acceder a ella
- **Then** ve lo mismo que si no existiera

### CA-5 · Administrador — ✅ Aprobado
- **Given** un administrador ante una inmersión pública ajena
- **When** quiere cambiar sus datos
- **Then** no puede editarla; solo ocultarla o eliminarla como moderación

### CA-6 · Visitante — RF-7
- **Given** una persona sin sesión
- **When** intenta editar o eliminar una inmersión
- **Then** se le lleva a iniciar sesión o registrarse y nada cambia
