# HU-55 — Privadas y ocultas sin compartir

> Como **buceador**, quiero que una inmersión privada no ofrezca compartir para no exponerla por error.

**Épica:** [E6 — Compartir](./README.md) · **PRD:** RF-44

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Privada — RF-44
- **Given** una inmersión privada
- **When** su autor abre la ficha
- **Then** no se le ofrece compartirla

### CA-2 · Oculta — RF-44
- **Given** una inmersión oculta por moderación
- **When** su autor abre la ficha
- **Then** no se le ofrece compartirla

### CA-3 · Vuelve a ser compartible — RF-43
- **Given** una inmersión privada que su autor pasa a pública
- **When** abre la ficha
- **Then** ya puede compartirla

### CA-4 · Se explica — ✅ Aprobado
- **Given** un autor en la ficha de una inmersión privada
- **When** busca cómo compartirla
- **Then** ve que para compartirla tiene que ser pública

### CA-5 · Cambia con la ficha abierta — ✅ Aprobado
- **Given** una ficha abierta de una inmersión que acaba de pasar a privada u oculta
- **When** el autor pulsa compartir
- **Then** no se comparte y se le explica por qué

### CA-6 · Explicación si está oculta — ✅ Aprobado
- **Given** un autor en la ficha de una inmersión suya oculta por moderación
- **When** busca cómo compartirla
- **Then** ve que no puede compartirla porque está oculta por moderación; si además es privada, no se le indica que baste con hacerla pública
