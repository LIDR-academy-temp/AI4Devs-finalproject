# HU-54 — Compartir en Facebook

> Como **buceador**, quiero compartir una inmersión mía pública en Facebook para enseñarla a mi red.

**Épica:** [E6 — Compartir](./README.md) · **PRD:** RF-43

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Compartir mi inmersión — RF-43
- **Given** un buceador en la ficha de una inmersión suya pública
- **When** elige compartir en Facebook
- **Then** se abre Facebook con el enlace listo para publicar

### CA-2 · Solo dos redes — RF-43, R-8
- **Given** un buceador que quiere compartir
- **When** ve las opciones
- **Then** solo puede elegir WhatsApp o Facebook

### CA-3 · Decide el buceador — ✅ Aprobado
- **Given** una publicación preparada en Facebook
- **When** el buceador la revisa
- **Then** puede añadir su texto y decide si publica; ScubaLog nunca publica por su cuenta

### CA-4 · Sin sesión en Facebook — ✅ Aprobado
- **Given** un buceador que no ha entrado en Facebook
- **When** elige compartir
- **Then** Facebook le pide entrar y su sesión de ScubaLog no se pierde

### CA-5 · Cancela — ✅ Aprobado
- **Given** un buceador que abre Facebook y no publica
- **When** vuelve a ScubaLog
- **Then** sigue en la ficha

### CA-6 · Sin acceso a la cuenta — ✅ Aprobado
- **Given** un buceador que comparte en Facebook
- **When** publica
- **Then** ScubaLog no necesita permisos sobre su cuenta de Facebook

### CA-7 · Intención contada — RF-59
- **Given** un buceador que pulsa compartir en Facebook
- **When** pulsa
- **Then** se cuenta, aunque luego no publique
