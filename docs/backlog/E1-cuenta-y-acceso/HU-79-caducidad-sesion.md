# HU-79 — Caducidad de la sesión

> Como **buceador**, quiero que mi sesión caduque tras 2 horas de inactividad para que nadie use mi cuenta si dejo el dispositivo desatendido.

**Épica:** [E1 — Cuenta y acceso](./README.md) · **PRD:** RF-5

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Caduca por inactividad — RF-5
- **Given** un buceador sin actividad durante 2 horas
- **When** intenta hacer algo
- **Then** se le pide iniciar sesión

### CA-2 · Sigue abierta en uso — RF-5
- **Given** un buceador que entró hace más de 2 horas y no ha parado 2 horas seguidas
- **When** hace una acción
- **Then** sigue dentro

### CA-3 · Qué es actividad — ✅ Aprobado
- **Given** un buceador rellenando un formulario o con la aplicación abierta sin tocarla
- **When** pasan 2 horas
- **Then** escribir cuenta como actividad; tenerla abierta sin tocarla, no

### CA-4 · Cerrar y volver — ✅ Aprobado
- **Given** un buceador que cierra el navegador
- **When** vuelve antes de 2 horas
- **Then** sigue dentro

### CA-5 · Formulario a medias — ✅ Aprobado
- **Given** un buceador rellenando una inmersión cuya sesión ha caducado
- **When** intenta guardarla e inicia sesión
- **Then** lo que había escrito y las fotos sin guardar se han perdido, y tiene que volver a introducirlos

### CA-6 · Volver donde estaba — ✅ Aprobado
- **Given** un buceador cuya sesión ha caducado
- **When** inicia sesión
- **Then** regresa a la pantalla en la que estaba

### CA-7 · Dispositivos independientes — ✅ Aprobado
- **Given** un buceador con sesión en dos dispositivos
- **When** usa solo uno durante más de 2 horas
- **Then** la del otro caduca y la del que usa sigue

### CA-8 · Entra otra persona — ✅ Aprobado
- **Given** un dispositivo en el que ha caducado la sesión de un buceador que tenía algo a medias
- **When** inicia sesión una cuenta distinta
- **Then** no ve nada de lo que la anterior dejó a medias
