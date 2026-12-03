# HU-08 — Cerrar sesión

> Como **buceador**, quiero cerrar sesión para que nadie más use mi cuenta en ese dispositivo.

**Épica:** [E1 — Cuenta y acceso](./README.md) · **PRD:** RF-5

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Cierre correcto — RF-5
- **Given** un buceador con sesión
- **When** cierra sesión
- **Then** deja de estar identificado

### CA-2 · Sin acceso después — RF-7
- **Given** un buceador que ha cerrado sesión
- **When** intenta ver cualquier contenido
- **Then** se le pide iniciar sesión

### CA-3 · Botón atrás — ✅ Aprobado
- **Given** un buceador que ha cerrado sesión
- **When** usa el botón atrás del navegador
- **Then** no ve contenido de su cuenta

### CA-4 · Solo este dispositivo — ✅ Aprobado
- **Given** un buceador con sesión en el móvil y en el ordenador
- **When** cierra sesión en el móvil
- **Then** la del ordenador sigue abierta

### CA-5 · Sesión ya caducada — ✅ Aprobado
- **Given** un buceador cuya sesión ha caducado
- **When** elige cerrar sesión
- **Then** llega a la pantalla de acceso sin ver ningún error

### CA-6 · Varias pestañas — ✅ Aprobado
- **Given** un buceador con la aplicación abierta en varias pestañas del mismo navegador
- **When** cierra sesión en una y hace una acción en otra
- **Then** la acción no se realiza y se le pide iniciar sesión
