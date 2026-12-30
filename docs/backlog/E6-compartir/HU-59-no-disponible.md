# HU-59 — Inmersión no disponible

> Como **visitante**, quiero ver un aviso de "inmersión no disponible" para entender por qué el enlace no muestra nada.

**Épica:** [E6 — Compartir](./README.md) · **PRD:** RF-47

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Privada — RF-47
- **Given** el enlace de una inmersión que ha pasado a privada
- **When** alguien lo abre
- **Then** ve «inmersión no disponible»

### CA-2 · Eliminada — RF-47
- **Given** el enlace de una inmersión eliminada
- **When** alguien lo abre
- **Then** ve «inmersión no disponible»

### CA-3 · Oculta — RF-47
- **Given** el enlace de una inmersión oculta por moderación
- **When** alguien lo abre
- **Then** ve «inmersión no disponible»

### CA-4 · Autor bloqueado o dado de baja — RF-47, RF-9
- **Given** el enlace de una inmersión cuyo autor está bloqueado o se ha dado de baja
- **When** alguien lo abre
- **Then** ve «inmersión no disponible»

### CA-5 · Con y sin sesión — RF-47
- **Given** una inmersión no disponible
- **When** la abre un visitante o un buceador
- **Then** ambos ven el aviso, en la vista previa o en la ficha

### CA-6 · Sin datos — ✅ Aprobado (HU-46 CA-7)
- **Given** un enlace no disponible
- **When** un visitante lo abre
- **Then** no ve título, foto ni país

### CA-7 · Sin motivo — ✅ Aprobado
- **Given** una inmersión no disponible por cualquier causa
- **When** alguien abre el enlace
- **Then** ve el mismo mensaje, sin saber la causa; igual que con el enlace a una inmersión que nunca existió

### CA-8 · La foto tampoco — ✅ Aprobado
- **Given** una inmersión que deja de estar disponible
- **When** alguien pide su primera imagen sin sesión
- **Then** ya no puede obtenerla de ScubaLog

### CA-9 · Qué hacer después — ✅ Aprobado
- **Given** una persona ante el aviso
- **When** lo lee
- **Then** un visitante puede registrarse o iniciar sesión, y un buceador puede ir al feed

### CA-10 · El autor — ✅ Aprobado
- **Given** un autor con sesión que abre el enlace de una inmersión suya privada u oculta
- **When** lo abre
- **Then** ve su ficha

### CA-11 · Vuelve a estar disponible — RF-42
- **Given** una inmersión que vuelve a ser pública, se vuelve a mostrar o cuyo autor es desbloqueado
- **When** alguien abre el enlace antiguo
- **Then** vuelve a funcionar

### CA-12 · Iniciar sesión desde el aviso — ✅ Aprobado
- **Given** una persona sin sesión ante «inmersión no disponible»
- **When** inicia sesión
- **Then** si puede ver la inmersión, por ejemplo porque es su autor, llega a la ficha; si no, sigue viendo «inmersión no disponible»
