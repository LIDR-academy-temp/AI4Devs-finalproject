# HU-73 — Contar inmersiones creadas por visibilidad

> Como **responsable de producto**, quiero que se cuenten las inmersiones creadas por visibilidad para saber cuánto contenido público se genera.

**Épica:** [E9 — Medición](./README.md) · **PRD:** RF-59, RF-60

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Pública — RF-59
- **Given** un buceador que crea una inmersión pública
- **When** la guarda
- **Then** se cuenta una inmersión creada pública

### CA-2 · Privada — RF-59
- **Given** un buceador que crea una inmersión privada
- **When** la guarda
- **Then** se cuenta una inmersión creada privada

### CA-3 · La visibilidad al crearla — ✅ Aprobado
- **Given** una inmersión que después cambia de visibilidad
- **When** se consultan los totales
- **Then** sigue contada con la que tenía al crearse

### CA-4 · Editar no cuenta — RF-59
- **Given** un buceador que edita una inmersión
- **When** guarda los cambios
- **Then** no se cuenta otra inmersión creada

### CA-5 · Sin guardar no cuenta — RF-59
- **Given** un buceador que cancela o a quien le faltan datos
- **When** la inmersión no se guarda
- **Then** no se cuenta

### CA-6 · Una sola vez — ✅ Aprobado
- **Given** un buceador que pulsa guardar varias veces o reintenta
- **When** se crea la inmersión
- **Then** se cuenta una única vez

### CA-7 · Ocultarla no la resta — RF-60
- **Given** una inmersión que el administrador oculta o elimina
- **When** se consultan los totales
- **Then** sigue contada como creada

### CA-8 · Porcentaje de públicas — PRD §9.2
- **Given** los totales de una semana
- **When** se consultan
- **Then** permiten saber qué porcentaje de las inmersiones creadas son públicas

### CA-9 · Sin exponer las privadas — RF-52, RNF-6
- **Given** las inmersiones privadas contadas
- **When** se consultan los totales
- **Then** no se ve su contenido ni de quién son

### CA-10 · Contar no estorba — ✅ Aprobado
- **Given** un fallo al contar
- **When** un buceador guarda su inmersión
- **Then** se guarda con normalidad y no ve ningún aviso
