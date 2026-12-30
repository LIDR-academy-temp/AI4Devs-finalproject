# HU-05 — Iniciar sesión con email

> Como **buceador**, quiero iniciar sesión con mi email y contraseña para acceder a mis inmersiones.

**Épica:** [E1 — Cuenta y acceso](./README.md) · **PRD:** RF-5

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Acceso correcto — RF-5
- **Given** un buceador registrado y no bloqueado
- **When** introduce su email y contraseña correctos
- **Then** entra en la aplicación con su cuenta

### CA-2 · Datos incorrectos — ✅ Aprobado
- **Given** un visitante en el inicio de sesión
- **When** introduce un email sin cuenta o una contraseña equivocada
- **Then** no entra y ve el mismo mensaje en ambos casos, sin revelar si el email existe

### CA-3 · Datos vacíos — ✅ Aprobado
- **Given** un visitante en el inicio de sesión
- **When** intenta entrar sin email o sin contraseña
- **Then** se le indica qué falta

### CA-4 · Intentos repetidos — ✅ Aprobado
- **Given** un email con 5 intentos fallidos seguidos
- **When** se vuelve a intentar
- **Then** hay que esperar 15 minutos; recuperar la contraseña sigue disponible y, al cambiarla, la espera se anula

### CA-5 · Cuenta bloqueada — RF-8
- **Given** un usuario bloqueado
- **When** introduce sus datos correctos
- **Then** no entra y ve que su cuenta está bloqueada

### CA-6 · Mayúsculas en el email — ✅ Aprobado
- **Given** un buceador registrado con «ana@correo.com»
- **When** escribe «ANA@correo.com»
- **Then** puede entrar

### CA-7 · Mostrar la contraseña — ✅ Aprobado
- **Given** un visitante escribiendo su contraseña para iniciar sesión
- **When** elige mostrarla
- **Then** la ve tal como la ha escrito y puede volver a ocultarla

### CA-8 · Cuenta creada con Google — ✅ Aprobado
- **Given** un visitante en el inicio de sesión
- **When** no puede entrar porque los datos no son correctos
- **Then** el mensaje recuerda siempre que, si usa Google, puede entrar con Google o crear una contraseña

### CA-9 · Sesión ya abierta — ✅ Aprobado
- **Given** un buceador con la sesión abierta
- **When** abre la pantalla de acceso
- **Then** se le lleva directamente a la aplicación
