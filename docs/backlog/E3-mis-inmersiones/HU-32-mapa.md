# HU-32 — Mapa de mis inmersiones

> Como **buceador**, quiero ver mis inmersiones en un mapa para saber dónde he buceado.

**Épica:** [E3 — Mis inmersiones](./README.md) · **PRD:** RF-25

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Un punto por inmersión — RF-25
- **Given** un buceador con inmersiones
- **When** abre su mapa
- **Then** ve un punto por cada una

### CA-2 · Solo las mías — RF-25
- **Given** un buceador cuando otros tienen inmersiones
- **When** abre su mapa
- **Then** no ve puntos ajenos

### CA-3 · También privadas y ocultas — RF-25, RF-28
- **Given** un buceador con inmersiones privadas u ocultas
- **When** abre su mapa
- **Then** aparecen en el mapa; las ocultas, marcadas como «oculta por moderación»

### CA-4 · Vista inicial — ✅ Aprobado
- **Given** un buceador con inmersiones en varios lugares
- **When** abre su mapa
- **Then** el mapa se encuadra para mostrarlas todas

### CA-5 · Puntos juntos — ✅ Aprobado
- **Given** varias inmersiones en el mismo sitio o muy cerca
- **When** se ve el mapa
- **Then** se agrupan indicando cuántas son y se puede llegar a cada una

### CA-6 · Sin inmersiones — ✅ Aprobado
- **Given** un buceador que no ha registrado ninguna
- **When** abre su mapa
- **Then** ve el mapa sin puntos y una invitación a registrar la primera

### CA-7 · Mapa no disponible — ✅ Aprobado
- **Given** un buceador cuyo mapa no se carga
- **When** lo abre
- **Then** ve un aviso, puede reintentarlo y el listado sigue funcionando

### CA-8 · Sin ratón — RNF-10
- **Given** un buceador que usa el teclado o un lector de pantalla
- **When** quiere llegar a una inmersión
- **Then** puede hacerlo desde el mapa o, de forma equivalente, desde el listado

### CA-9 · Distinguir las privadas — ✅ Aprobado
- **Given** un buceador con inmersiones públicas y privadas
- **When** mira su mapa
- **Then** distingue las privadas sin depender solo del color

### CA-10 · Volver al mapa — ✅ Aprobado
- **Given** un buceador que abre una ficha desde una zona ampliada del mapa
- **When** vuelve atrás
- **Then** el mapa sigue en la misma zona y con el mismo zoom
