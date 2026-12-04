# HU-74 — Contar las veces que se pulsa compartir

> Como **responsable de producto**, quiero que se cuenten las veces que se pulsa compartir en cada red para conocer la intención de compartir.

**Épica:** [E9 — Medición](./README.md) · **PRD:** RF-59

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · WhatsApp — RF-59
- **Given** un buceador que pulsa compartir por WhatsApp
- **When** pulsa
- **Then** se cuenta una vez para WhatsApp

### CA-2 · Facebook — RF-59
- **Given** un buceador que pulsa compartir en Facebook
- **When** pulsa
- **Then** se cuenta una vez para Facebook

### CA-3 · Aunque no publique — RF-59
- **Given** un buceador que pulsa compartir
- **When** después no envía ni publica nada
- **Then** la pulsación sigue contada

### CA-4 · Cada pulsación — RF-59
- **Given** un buceador que comparte la misma inmersión en dos ocasiones
- **When** pulsa cada vez
- **Then** se cuentan dos

### CA-5 · Si no llega a compartirse — ✅ Aprobado
- **Given** una inmersión que acaba de pasar a privada u oculta con la ficha abierta
- **When** el autor pulsa compartir y se le impide
- **Then** no se cuenta

### CA-6 · Abrir el enlace no cuenta — RF-59
- **Given** una persona que abre un enlace compartido
- **When** lo abre
- **Then** no se cuenta como compartir

### CA-7 · Sin seguir al destinatario — PRD §9.2
- **Given** un buceador que comparte
- **When** se cuenta la pulsación
- **Then** no se registra a quién envía ni si llega a publicarse

### CA-8 · Contar no estorba — ✅ Aprobado
- **Given** un fallo al contar
- **When** un buceador pulsa compartir
- **Then** comparte con normalidad y no ve ningún aviso
