# HU-40 — Filtrar el feed por texto del título

> Como **buceador**, quiero filtrar el feed por texto del título, sin preocuparme de mayúsculas ni acentos, para encontrar un sitio concreto.

**Épica:** [E4 — Descubrir inmersiones](./README.md) · **PRD:** RF-32

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Contiene el texto — RF-32
- **Given** inmersiones públicas de otros
- **When** el buceador escribe un texto
- **Then** ve aquellas cuyo título lo contiene, en cualquier posición

### CA-2 · Mayúsculas — RF-32
- **Given** una inmersión titulada «Islas Medas»
- **When** se busca «medas»
- **Then** aparece

### CA-3 · Acentos — RF-32
- **Given** una inmersión titulada «Mediterráneo»
- **When** se busca «mediterraneo», o al revés
- **Then** aparece

### CA-4 · La eñe — ✅ Aprobado
- **Given** una inmersión titulada «Cañón»
- **When** se busca «canon»
- **Then** aparece

### CA-5 · Solo el título — RF-32
- **Given** un texto que solo está en las notas o en el centro de buceo
- **When** se busca
- **Then** esa inmersión no aparece

### CA-6 · Espacios — ✅ Aprobado
- **Given** un texto con espacios al principio o al final, o solo espacios
- **When** se busca
- **Then** los de los extremos se ignoran; si solo hay espacios, no se filtra

### CA-7 · Símbolos — ✅ Aprobado
- **Given** un texto con símbolos
- **When** se busca
- **Then** se buscan tal cual

### CA-8 · Sin resultados — ✅ Aprobado
- **Given** un texto que no está en ningún título
- **When** se busca
- **Then** se avisa de que no hay resultados y se puede borrar el filtro

### CA-9 · Borrar el texto — ✅ Aprobado
- **Given** un feed filtrado por título
- **When** el buceador borra el texto
- **Then** vuelve a ver todas
