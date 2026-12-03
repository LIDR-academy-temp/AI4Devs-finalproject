# HU-25 — Visibilidad de una inmersión nueva

> Como **buceador**, quiero elegir si una inmersión nueva es pública o privada, con pública por defecto, para controlar quién la ve.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-18

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Pública por defecto — RF-18
- **Given** un buceador que abre una inmersión nueva
- **When** no toca la visibilidad y guarda
- **Then** la inmersión es pública

### CA-2 · Privada — RF-18
- **Given** un buceador creando una inmersión
- **When** la marca como privada y guarda
- **Then** la inmersión es privada

### CA-3 · Pública para los demás — RF-29, RF-35
- **Given** una inmersión recién creada como pública
- **When** otro buceador explora
- **Then** puede encontrarla

### CA-4 · Privada solo para su autor — RF-36, RNF-6
- **Given** una inmersión creada como privada
- **When** otra persona, administrador incluido, intenta verla
- **Then** no puede

### CA-5 · Saber qué se elige — ✅ Aprobado
- **Given** un buceador en el formulario
- **When** va a guardar
- **Then** ve qué visibilidad tiene y que pública significa visible para otros usuarios

### CA-6 · No recuerda la anterior — ✅ Aprobado
- **Given** un buceador que guardó su última inmersión como privada
- **When** crea otra
- **Then** vuelve a venir como pública
