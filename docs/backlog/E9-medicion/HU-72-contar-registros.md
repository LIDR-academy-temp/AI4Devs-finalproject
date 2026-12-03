# HU-72 — Contar registros por método

> Como **responsable de producto**, quiero que se cuenten los registros por método para saber cómo llegan los usuarios.

**Épica:** [E9 — Medición](./README.md) · **PRD:** RF-59

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Con email — RF-59
- **Given** una persona que se registra con email
- **When** completa el registro
- **Then** se cuenta un registro por email

### CA-2 · Con Google — RF-59
- **Given** una persona que se registra con Google
- **When** completa el registro
- **Then** se cuenta un registro por Google

### CA-3 · Solo los completados — RF-59
- **Given** una persona que abandona el registro o recibe un error
- **When** no llega a tener cuenta
- **Then** no se cuenta como registro completado

### CA-4 · Google sin terminar — RF-4, RF-59
- **Given** una persona que entra con Google por primera vez
- **When** abandona antes de elegir sus nombres
- **Then** no se cuenta como registro completado

### CA-5 · Iniciar sesión no cuenta — RF-59
- **Given** un buceador con cuenta
- **When** inicia sesión con email o con Google
- **Then** no se cuenta ningún registro

### CA-6 · Cuenta ya existente — RF-3, RF-59
- **Given** un buceador registrado con email
- **When** entra por primera vez con Google con ese mismo email
- **Then** no se cuenta un registro nuevo

### CA-7 · Volver a registrarse — ✅ Aprobado
- **Given** una persona que se dio de baja
- **When** se registra otra vez
- **Then** se cuenta como un registro nuevo

### CA-8 · Una sola vez — ✅ Aprobado
- **Given** una persona que pulsa varias veces o reintenta el envío
- **When** se crea su cuenta
- **Then** se cuenta un único registro

### CA-9 · Contar no estorba — ✅ Aprobado
- **Given** un fallo al contar
- **When** una persona completa su registro
- **Then** su cuenta se crea con normalidad y no ve ningún aviso
