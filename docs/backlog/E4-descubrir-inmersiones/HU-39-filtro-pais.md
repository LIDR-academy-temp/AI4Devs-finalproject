# HU-39 — Filtrar el feed por país

> Como **buceador**, quiero filtrar el feed por país para explorar un destino.

**Épica:** [E4 — Descubrir inmersiones](./README.md) · **PRD:** RF-31

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Filtrar — RF-31
- **Given** un feed con inmersiones de varios países
- **When** el buceador elige un país
- **Then** solo ve las de ese país

### CA-2 · Elegir de una lista — RF-31
- **Given** un buceador que quiere filtrar
- **When** abre el filtro
- **Then** elige el país de una lista

### CA-3 · Qué países aparecen — RF-31
- **Given** un país sin ninguna inmersión visible para el buceador
- **When** abre la lista
- **Then** ese país no aparece

### CA-4 · Un país cada vez — ✅ Aprobado
- **Given** un filtro con un país elegido
- **When** el buceador elige otro
- **Then** sustituye al anterior

### CA-5 · Lista en su idioma — ✅ Aprobado
- **Given** un buceador con la aplicación en español o en inglés
- **When** abre la lista
- **Then** ve los países en ese idioma y en orden alfabético

### CA-6 · Territorios — RF-14
- **Given** una inmersión en un territorio alejado, como Bonaire
- **When** se filtra
- **Then** se encuentra por el nombre del territorio

### CA-7 · Quitar el filtro — ✅ Aprobado
- **Given** un feed filtrado por país
- **When** el buceador quita el filtro
- **Then** vuelve a ver todas

### CA-8 · Sin resultados — ✅ Aprobado
- **Given** un país cuyas inmersiones han dejado de estar visibles
- **When** se aplica el filtro
- **Then** se avisa de que no hay resultados y se puede quitar
