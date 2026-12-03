# HU-77 — Cambiar el nombre visible

> Como **buceador**, quiero cambiar mi nombre visible para corregirlo o actualizarlo.

**Épica:** [E1 — Cuenta y acceso](./README.md) · **PRD:** RF-61

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Cambio correcto — RF-61
- **Given** un buceador con sesión
- **When** guarda un nuevo nombre visible
- **Then** su cuenta muestra el nuevo nombre

### CA-2 · Visible para los demás — RF-34, RF-61
- **Given** un buceador que ha cambiado su nombre visible
- **When** otro lo busca por el nombre nuevo
- **Then** lo encuentra

### CA-3 · Nombre de usuario fijo — RF-61
- **Given** un buceador editando sus datos
- **When** quiere cambiar su nombre de usuario
- **Then** no puede

### CA-4 · Nombre repetido — RF-4
- **Given** otra persona con un nombre visible
- **When** el buceador elige ese mismo nombre
- **Then** se admite

### CA-5 · Vacío — ✅ Aprobado
- **Given** un buceador editando su nombre visible
- **When** lo deja vacío o solo con espacios
- **Then** no se guarda y se mantiene el anterior

### CA-6 · Demasiado largo — ✅ Aprobado
- **Given** un buceador editando su nombre visible
- **When** supera los 50 caracteres
- **Then** no se guarda y se le explica el límite

### CA-7 · Cancelar — ✅ Aprobado
- **Given** un buceador editando su nombre visible
- **When** cancela
- **Then** se mantiene el anterior

### CA-8 · Espacios sobrantes — ✅ Aprobado
- **Given** un buceador que escribe su nombre visible con espacios al principio o al final
- **When** lo guarda
- **Then** el nombre queda sin esos espacios
