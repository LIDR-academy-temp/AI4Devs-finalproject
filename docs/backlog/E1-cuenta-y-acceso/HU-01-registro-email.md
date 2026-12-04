# HU-01 — Registro con email

> Como **visitante**, quiero registrarme con email y contraseña para tener una cuenta sin depender de un servicio externo.

**Épica:** [E1 — Cuenta y acceso](./README.md) · **PRD:** RF-1

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Registro correcto — RF-1, RF-4
- **Given** un visitante cuyo email no tiene cuenta
- **When** completa el registro con email, contraseña, nombre de usuario libre y nombre visible
- **Then** se crea su cuenta y puede entrar con ese email y contraseña

### CA-2 · Acceso inmediato — ✅ Aprobado
- **Given** un visitante que acaba de registrarse
- **When** termina el registro
- **Then** entra directamente en la aplicación, sin volver a identificarse

### CA-3 · Email ya registrado — RF-3
- **Given** un email que ya tiene cuenta
- **When** alguien intenta registrarse con él
- **Then** no se crea otra cuenta

### CA-4 · Salida para el email repetido — ✅ Aprobado
- **Given** un visitante cuyo registro se ha rechazado por email repetido
- **When** ve el aviso
- **Then** se le ofrece iniciar sesión o recuperar la contraseña

### CA-5 · Datos incompletos — ✅ Aprobado
- **Given** un visitante en el registro
- **When** deja algún dato sin rellenar
- **Then** no se crea la cuenta, se indica qué falta y se conserva lo ya escrito (salvo la contraseña)

### CA-6 · Email mal escrito — ✅ Aprobado
- **Given** un visitante en el registro
- **When** escribe un email sin formato válido
- **Then** no se crea la cuenta y se le pide que lo corrija

### CA-7 · Longitud de la contraseña — ✅ Aprobado
- **Given** un visitante en el registro
- **When** elige una contraseña de menos de 8 o de más de 64 caracteres
- **Then** no se crea la cuenta y se le explica que debe tener de 8 a 64 caracteres

### CA-8 · Mayúsculas y espacios — ✅ Aprobado
- **Given** una cuenta creada con «ana@correo.com»
- **When** alguien intenta registrar « Ana@Correo.com »
- **Then** se considera el mismo email

### CA-9 · Sin verificación de email — PRD §4.2
- **Given** un visitante registrándose con email
- **When** completa el registro
- **Then** puede usar su cuenta sin tener que confirmar el email

### CA-10 · Revisar el email antes de crear la cuenta — ✅ Aprobado
- **Given** un visitante que ha rellenado el registro con un email de formato válido
- **When** va a crear la cuenta
- **Then** se le muestra el email para que lo revise y pueda corregirlo antes de confirmar

### CA-11 · Mostrar la contraseña — ✅ Aprobado
- **Given** un visitante escribiendo su contraseña
- **When** elige mostrarla
- **Then** la ve tal como la ha escrito y puede volver a ocultarla; no se le pide escribirla dos veces
