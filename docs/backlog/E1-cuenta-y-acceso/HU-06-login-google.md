# HU-06 — Iniciar sesión con Google

> Como **buceador**, quiero iniciar sesión con Google para entrar más rápido.

**Épica:** [E1 — Cuenta y acceso](./README.md) · **PRD:** RF-2, RF-5

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Acceso correcto — RF-2, RF-3
- **Given** un buceador con cuenta y no bloqueado
- **When** entra con la cuenta de Google de su mismo email
- **Then** accede a su cuenta

### CA-2 · Primera vez — RF-2, RF-4
- **Given** un visitante sin cuenta
- **When** elige iniciar sesión con Google
- **Then** pasa a completar el registro eligiendo sus nombres

### CA-3 · Cancela en Google — ✅ Aprobado
- **Given** un visitante en la pantalla de Google
- **When** cancela
- **Then** vuelve al inicio de sesión sin haber entrado

### CA-4 · Google no responde — ✅ Aprobado
- **Given** un buceador que intenta entrar con Google
- **When** Google no está disponible
- **Then** ve un aviso comprensible y puede usar su contraseña si la tiene; el aviso le recuerda que, si no tiene, puede crear una por email

### CA-5 · Cuenta bloqueada — RF-8
- **Given** un usuario bloqueado
- **When** intenta entrar con Google
- **Then** no entra y ve que su cuenta está bloqueada

### CA-6 · Elegir la cuenta de Google — ✅ Aprobado
- **Given** un dispositivo en el que ya se ha usado una cuenta de Google en la aplicación
- **When** alguien elige entrar con Google después de cerrar sesión
- **Then** puede escoger con qué cuenta de Google entra
