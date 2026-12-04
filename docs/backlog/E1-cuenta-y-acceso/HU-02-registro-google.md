# HU-02 — Registro con Google

> Como **visitante**, quiero registrarme con Google para crear mi cuenta sin tener que recordar otra contraseña.

**Épica:** [E1 — Cuenta y acceso](./README.md) · **PRD:** RF-2

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Registro correcto — RF-2, RF-4
- **Given** un visitante con una cuenta de Google cuyo email no está registrado
- **When** se registra con Google y elige nombre de usuario y nombre visible
- **Then** se crea su cuenta sin tener que inventar una contraseña

### CA-2 · Nombre sugerido — ✅ Aprobado
- **Given** un visitante que vuelve de Google
- **When** ve el paso de elegir nombres
- **Then** el nombre visible aparece rellenado con su nombre de Google y lo puede cambiar

### CA-3 · Registro a medias — ✅ Aprobado
- **Given** un visitante que ha elegido su cuenta de Google
- **When** abandona antes de elegir el nombre de usuario
- **Then** no se crea ninguna cuenta y la próxima vez empieza ese paso de nuevo

### CA-4 · Cancela en Google — ✅ Aprobado
- **Given** un visitante en la pantalla de Google
- **When** cancela o no concede el acceso
- **Then** vuelve al registro sin cuenta creada y puede reintentarlo o usar email

### CA-5 · Google no responde — ✅ Aprobado
- **Given** un visitante que elige registrarse con Google
- **When** Google no está disponible
- **Then** ve un aviso comprensible y puede registrarse con email

### CA-6 · Email ya registrado — RF-3, ✅ Aprobado
- **Given** un email que ya tiene cuenta
- **When** alguien elige registrarse con la cuenta de Google de ese email
- **Then** no se crea otra cuenta y entra directamente en la existente
