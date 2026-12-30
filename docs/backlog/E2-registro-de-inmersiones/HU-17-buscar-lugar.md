# HU-17 — Buscar un lugar por su nombre

> Como **buceador**, quiero buscar un lugar por su nombre para situar el punto sin recorrer todo el mapa.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-13

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Buscar y centrar — RF-13
- **Given** un buceador registrando una inmersión
- **When** busca un lugar, por ejemplo «Islas Medas»
- **Then** el mapa se centra en ese lugar

### CA-2 · Ajustar tras buscar — RF-13
- **Given** un mapa centrado en el lugar buscado
- **When** el buceador ajusta el punto exacto
- **Then** ese es el punto que se guarda

### CA-3 · Punto propuesto — ✅ Aprobado
- **Given** un buceador que elige un resultado
- **When** el mapa se centra
- **Then** aparece ya un punto en ese lugar, que puede mover

### CA-4 · Varios resultados — ✅ Aprobado
- **Given** una búsqueda que coincide con varios lugares
- **When** se muestran los resultados
- **Then** el buceador elige uno

### CA-5 · Sin resultados — ✅ Aprobado
- **Given** una búsqueda sin coincidencias
- **When** termina
- **Then** se le avisa y puede probar otro nombre o marcar el punto a mano

### CA-6 · Búsqueda no disponible — ✅ Aprobado
- **Given** un buceador cuando la búsqueda falla
- **When** busca un lugar
- **Then** ve un aviso y puede marcar el punto a mano

### CA-7 · El punto solo cambia al elegir — ✅ Aprobado
- **Given** una inmersión con un punto marcado
- **When** el buceador escribe otra búsqueda sin elegir ningún resultado
- **Then** el punto se mantiene

### CA-8 · El nombre buscado no se guarda — ✅ Aprobado
- **Given** un buceador que ha situado el punto buscando
- **When** guarda
- **Then** se guarda el punto; el texto buscado no rellena el título ni ningún otro dato

### CA-9 · Lugares con el mismo nombre — ✅ Aprobado
- **Given** una búsqueda con varios lugares de nombre igual o parecido
- **When** se muestran los resultados
- **Then** cada uno indica dónde está, por ejemplo su región y país, para distinguirlos
