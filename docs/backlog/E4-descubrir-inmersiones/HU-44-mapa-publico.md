# HU-44 — Mapa de inmersiones de otros

> Como **buceador**, quiero explorar en un mapa las inmersiones públicas de otros para descubrir destinos.

**Épica:** [E4 — Descubrir inmersiones](./README.md) · **PRD:** RF-35

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Públicas de otros — RF-35
- **Given** inmersiones públicas de otros usuarios
- **When** el buceador abre el mapa público
- **Then** ve un punto por cada una

### CA-2 · Mismas exclusiones que el feed — RF-35, RF-29
- **Given** inmersiones propias, ocultas o de usuarios bloqueados
- **When** se abre el mapa público
- **Then** no aparecen

### CA-3 · Sin privadas — RF-36
- **Given** una inmersión privada de otro
- **When** se abre el mapa
- **Then** no aparece

### CA-4 · Abrir la ficha — RF-35
- **Given** un punto del mapa
- **When** el buceador lo pulsa
- **Then** se abre la ficha de esa inmersión

### CA-5 · Filtros — RF-35
- **Given** un buceador en el mapa público
- **When** filtra por país o por título
- **Then** solo ve los puntos que cumplen, con las mismas reglas que en el feed

### CA-6 · Vista inicial — ✅ Aprobado
- **Given** un buceador que abre el mapa público
- **When** se muestra
- **Then** el encuadre permite ver dónde hay inmersiones

### CA-7 · Puntos juntos — ✅ Aprobado
- **Given** varias inmersiones en el mismo sitio o muy cerca
- **When** se ve el mapa
- **Then** se agrupan indicando cuántas son y se puede llegar a cada una, distinguiéndolas por título y autor

### CA-8 · Volver al mapa — ✅ Aprobado
- **Given** un buceador que abre una ficha desde una zona ampliada
- **When** vuelve
- **Then** el mapa sigue en la misma zona y con el mismo zoom

### CA-9 · Sin puntos — ✅ Aprobado
- **Given** que no hay inmersiones que mostrar
- **When** se abre el mapa
- **Then** se explica que no hay ninguna

### CA-10 · Mapa no disponible — ✅ Aprobado
- **Given** un mapa que no se carga
- **When** el buceador lo abre
- **Then** ve un aviso, puede reintentarlo y el feed sigue funcionando

### CA-11 · Sin ratón — RNF-10
- **Given** un buceador que usa el teclado o un lector de pantalla
- **When** quiere llegar a una inmersión
- **Then** puede hacerlo desde el mapa o, de forma equivalente, desde el feed

### CA-12 · Encuadrar los resultados — ✅ Aprobado
- **Given** un buceador en el mapa público
- **When** aplica un filtro con resultados
- **Then** el mapa se encuadra para mostrarlos
