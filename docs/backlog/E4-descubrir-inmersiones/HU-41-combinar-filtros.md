# HU-41 — Combinar los filtros

> Como **buceador**, quiero combinar los filtros de país y título para afinar los resultados.

**Épica:** [E4 — Descubrir inmersiones](./README.md) · **PRD:** RF-33

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · País y título — RF-33
- **Given** un buceador en el feed
- **When** elige un país y escribe un texto
- **Then** solo ve las inmersiones que cumplen las dos cosas

### CA-2 · Mismo orden — RF-30
- **Given** un feed filtrado
- **When** se muestran los resultados
- **Then** siguen ordenados por fecha de inmersión

### CA-3 · Quitar uno — ✅ Aprobado
- **Given** los dos filtros aplicados
- **When** el buceador quita uno
- **Then** el otro se mantiene

### CA-4 · Quitar los dos — ✅ Aprobado
- **Given** los dos filtros aplicados
- **When** el buceador pide quitar los filtros
- **Then** ambos se quitan de una vez

### CA-5 · Filtros a la vista — ✅ Aprobado
- **Given** un feed filtrado
- **When** el buceador lo mira
- **Then** ve qué filtros tiene aplicados

### CA-6 · Sin resultados — ✅ Aprobado
- **Given** una combinación sin coincidencias
- **When** se aplica
- **Then** se avisa y se pueden quitar los filtros

### CA-7 · Al volver de una ficha — ✅ Aprobado
- **Given** un feed filtrado
- **When** el buceador abre una ficha y vuelve
- **Then** los filtros siguen aplicados

### CA-8 · Nueva sesión — ✅ Aprobado
- **Given** un buceador que dejó filtros aplicados
- **When** vuelve a iniciar sesión
- **Then** ve el feed sin filtros

### CA-9 · Entre el feed y el mapa — ✅ Aprobado
- **Given** un buceador con filtros aplicados en el feed o en el mapa público
- **When** pasa de uno a otro
- **Then** los mismos filtros siguen aplicados
