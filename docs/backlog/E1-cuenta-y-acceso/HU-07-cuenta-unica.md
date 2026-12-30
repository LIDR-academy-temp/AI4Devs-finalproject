# HU-07 — Una sola cuenta por email

> Como **buceador**, quiero llegar a la misma cuenta entre con email o con Google para no tener mi historial repartido.

**Épica:** [E1 — Cuenta y acceso](./README.md) · **PRD:** RF-3, RF-6

**Origen:** cada criterio cita su requisito. No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · De email a Google — RF-3
- **Given** un buceador registrado con email y contraseña
- **When** entra con Google usando ese email
- **Then** accede a su cuenta, con sus inmersiones y nombres, sin registrarse de nuevo

### CA-2 · De Google a registro con email — RF-3
- **Given** un buceador registrado con Google
- **When** intenta registrarse con email y contraseña usando ese email
- **Then** no se crea una segunda cuenta

### CA-3 · Añadir contraseña — RF-6
- **Given** un buceador registrado solo con Google
- **When** quiere entrar también con email y contraseña
- **Then** puede crear una contraseña desde un enlace que recibe en ese email

### CA-4 · La contraseña anterior se anula — RF-3
- **Given** una cuenta creada con email y contraseña en la que nunca se ha entrado con Google
- **When** se entra por primera vez con Google usando ese email
- **Then** esa contraseña deja de servir, las demás sesiones se cierran y se avisa de que se puede crear otra contraseña por email

### CA-5 · Emails distintos — RF-3
- **Given** un buceador con cuenta
- **When** entra con una cuenta de Google de otro email
- **Then** no accede a esa cuenta: se trata como un registro nuevo

### CA-6 · Bloqueo por cualquier vía — RF-3, RF-8
- **Given** un usuario bloqueado
- **When** intenta entrar con email o con Google
- **Then** no puede por ninguna de las dos

### CA-7 · Solo la primera vez — RF-3, RF-6
- **Given** un buceador que, después de entrar con Google, ha creado una contraseña nueva
- **When** vuelve a entrar con Google
- **Then** su contraseña sigue sirviendo
