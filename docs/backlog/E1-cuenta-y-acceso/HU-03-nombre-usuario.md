# HU-03 — Nombre de usuario y nombre visible

> Como **visitante**, quiero elegir un nombre de usuario único y un nombre visible al registrarme para que otros me encuentren y me distingan.

**Épica:** [E1 — Cuenta y acceso](./README.md) · **PRD:** RF-4

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Elección de nombres — RF-4
- **Given** un visitante registrándose con email o con Google
- **When** completa el registro
- **Then** su cuenta tiene un nombre de usuario único y un nombre visible

### CA-2 · Nombre de usuario ocupado — RF-4
- **Given** un nombre de usuario que ya usa otra persona
- **When** el visitante intenta elegirlo
- **Then** se le rechaza y no puede terminar hasta elegir otro

### CA-3 · Nombre visible repetido — RF-4
- **Given** otra persona con el nombre visible «Marc García»
- **When** el visitante elige el mismo nombre visible
- **Then** se admite

### CA-4 · Mayúsculas — ✅ Aprobado
- **Given** un usuario con el nombre de usuario «marc»
- **When** alguien intenta elegir «Marc»
- **Then** se considera ocupado

### CA-5 · Formato permitido — ✅ Aprobado
- **Given** un visitante eligiendo nombre de usuario
- **When** usa espacios, tildes, ñ, símbolos distintos de punto o guion bajo, o menos de 3 o más de 30 caracteres
- **Then** se le rechaza y se le explican las reglas

### CA-6 · Ocupado en el último momento — ✅ Aprobado
- **Given** dos personas que eligen a la vez el mismo nombre libre
- **When** una termina antes
- **Then** la otra recibe el aviso de ocupado y conserva el resto de lo escrito

### CA-7 · Aviso de permanencia — ✅ Aprobado
- **Given** un visitante eligiendo nombre de usuario
- **When** ve ese dato
- **Then** se le avisa de que no podrá cambiarlo después

### CA-8 · Reglas del nombre visible al registrarse — ✅ Aprobado
- **Given** un visitante eligiendo su nombre visible, escrito por él o traído de Google
- **When** lo deja vacío, solo con espacios o con más de 50 caracteres
- **Then** no puede continuar hasta corregirlo y se le explica el motivo

### CA-9 · Espacios sobrantes al registrarse — ✅ Aprobado
- **Given** un visitante que escribe su nombre visible con espacios al principio o al final
- **When** completa el registro
- **Then** el nombre queda sin esos espacios
