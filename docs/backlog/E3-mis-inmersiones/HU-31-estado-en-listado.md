# HU-31 — Públicas, privadas y ocultas en el listado

> Como **buceador**, quiero distinguir en el listado cuáles son públicas, privadas u ocultas por moderación para saber qué ven los demás.

**Épica:** [E3 — Mis inmersiones](./README.md) · **PRD:** RF-24

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Pública — RF-24
- **Given** una inmersión pública
- **When** aparece en el listado
- **Then** está indicada como pública

### CA-2 · Privada — RF-24
- **Given** una inmersión privada
- **When** aparece en el listado
- **Then** está indicada como privada

### CA-3 · Oculta — RF-24, RF-28
- **Given** una inmersión ocultada por el administrador
- **When** aparece en el listado
- **Then** está indicada como «oculta por moderación»

### CA-4 · Oculta y privada — RF-24
- **Given** una inmersión oculta que su autor tiene como privada
- **When** aparece en el listado
- **Then** se indican las dos cosas

### CA-5 · Sin depender del color — RNF-10
- **Given** un buceador que no distingue colores o usa un lector de pantalla
- **When** recorre el listado
- **Then** conoce el estado de cada inmersión

### CA-6 · Al día — ✅ Aprobado
- **Given** una inmersión cuyo estado cambia
- **When** el autor vuelve al listado
- **Then** ve el estado nuevo

### CA-7 · Idioma — RF-55, RNF-12
- **Given** un buceador con la aplicación en español o en inglés
- **When** ve los estados
- **Then** los lee en ese idioma
