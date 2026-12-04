# HU-35 — Vídeo en la ficha

> Como **buceador**, quiero reproducir el vídeo dentro de la ficha para verlo sin salir de la aplicación.

**Épica:** [E3 — Mis inmersiones](./README.md) · **PRD:** RF-17, RF-27

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Reproducir sin salir — RF-17, RF-27
- **Given** una inmersión con enlace de vídeo
- **When** el buceador lo pulsa en la ficha
- **Then** se reproduce dentro de la aplicación

### CA-2 · Sin conexión hasta pulsar — RF-17
- **Given** una ficha con vídeo
- **When** no se ha pulsado
- **Then** el reproductor de la plataforma no se carga y se avisa de que al reproducirlo se conectará con ella

### CA-3 · Sin vídeo — RF-27
- **Given** una inmersión sin enlace
- **When** se abre la ficha
- **Then** no hay reproductor

### CA-4 · En el móvil — RNF-1
- **Given** una pantalla de 360 px de ancho
- **When** se ve el vídeo
- **Then** se ajusta al ancho sin desplazarse en horizontal

### CA-5 · Pantalla completa — ✅ Aprobado
- **Given** un vídeo reproduciéndose
- **When** el buceador lo pide
- **Then** puede verlo a pantalla completa

### CA-6 · Salir de la ficha — ✅ Aprobado
- **Given** un vídeo reproduciéndose
- **When** el buceador sale de la ficha
- **Then** deja de sonar

### CA-7 · Vídeo no disponible — ✅ Aprobado (HU-24 CA-8)
- **Given** un vídeo que se ha borrado, es privado o no permite verse fuera de su plataforma
- **When** se pulsa
- **Then** se avisa de que no se puede reproducir y el resto de la ficha se ve con normalidad
