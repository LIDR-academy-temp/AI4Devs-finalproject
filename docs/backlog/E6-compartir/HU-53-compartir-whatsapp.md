# HU-53 — Compartir por WhatsApp

> Como **buceador**, quiero compartir una inmersión mía pública por WhatsApp para enseñarla a mis contactos.

**Épica:** [E6 — Compartir](./README.md) · **PRD:** RF-43, RF-45

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Compartir mi inmersión — RF-43
- **Given** un buceador en la ficha de una inmersión suya pública
- **When** elige compartir por WhatsApp
- **Then** se abre WhatsApp con un mensaje que incluye el enlace a esa inmersión

### CA-2 · Solo las propias — RF-43
- **Given** la ficha de una inmersión de otro
- **When** el buceador la mira
- **Then** no se ofrece compartirla

### CA-3 · Texto del mensaje — RF-45
- **Given** un buceador que comparte por WhatsApp
- **When** se prepara el mensaje
- **Then** lleva el título de la inmersión y el enlace

### CA-4 · Decide el buceador — ✅ Aprobado
- **Given** un mensaje preparado en WhatsApp
- **When** el buceador lo revisa
- **Then** elige a quién enviarlo y puede cambiar el texto; ScubaLog no envía nada por su cuenta

### CA-5 · Sin acceso a los contactos — ✅ Aprobado
- **Given** un buceador que comparte
- **When** elige destinatario
- **Then** lo hace en WhatsApp; ScubaLog no ve sus contactos

### CA-6 · Móvil y ordenador — ✅ Aprobado
- **Given** un buceador en el móvil o en un ordenador
- **When** comparte por WhatsApp
- **Then** puede hacerlo con la aplicación o con la versión web de WhatsApp

### CA-7 · Cancela — ✅ Aprobado
- **Given** un buceador que abre WhatsApp y no envía
- **When** vuelve a ScubaLog
- **Then** sigue en la ficha

### CA-8 · Intención contada — RF-59
- **Given** un buceador que pulsa compartir por WhatsApp
- **When** pulsa
- **Then** se cuenta, aunque luego no envíe el mensaje
