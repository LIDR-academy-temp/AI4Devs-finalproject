# HU-16 — Marcar el punto en el mapa

> Como **buceador**, quiero marcar un punto en el mapa para indicar dónde buceé.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-13

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Marcar directamente — RF-13
- **Given** un buceador registrando una inmersión
- **When** marca un punto en el mapa sin buscar
- **Then** ese punto queda como ubicación

### CA-2 · Ajustar el punto — RF-13
- **Given** una inmersión con un punto marcado
- **When** el buceador lo mueve
- **Then** la ubicación pasa a ser el nuevo punto; solo hay uno por inmersión

### CA-3 · Sin punto — RF-10, RF-11
- **Given** un buceador que no ha marcado ningún punto
- **When** intenta guardar
- **Then** no se guarda y se indica que falta la ubicación

### CA-4 · Cualquier lugar — ✅ Aprobado
- **Given** un buceador que ha buceado en el mar, un lago o una cantera
- **When** marca ese punto
- **Then** se admite

### CA-5 · Sin cambios por accidente — ✅ Aprobado
- **Given** un buceador con un punto marcado en el móvil
- **When** desplaza el mapa o hace zoom
- **Then** el punto no se mueve

### CA-6 · Mapa no disponible — ✅ Aprobado
- **Given** un buceador cuyo mapa no se carga
- **When** registra una inmersión
- **Then** ve un aviso, puede reintentarlo y no pierde el resto de lo escrito

### CA-7 · Sin pantalla táctil ni ratón — RNF-10
- **Given** un buceador que usa solo el teclado
- **When** quiere indicar la ubicación
- **Then** puede situar el punto

### CA-8 · Editar sin mapa — ✅ Aprobado
- **Given** una inmersión guardada con su punto y un mapa que no carga
- **When** el buceador cambia otros datos y guarda
- **Then** los cambios se guardan y la ubicación se mantiene
