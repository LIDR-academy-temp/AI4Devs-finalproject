# HU-14 — Aviso de campos obligatorios

> Como **buceador**, quiero que se me indique qué campo obligatorio falta para poder completar el registro.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-11

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Falta un campo — RF-11
- **Given** un buceador que ha dejado un campo obligatorio sin rellenar
- **When** intenta guardar
- **Then** la inmersión no se guarda y se indica qué campo falta

### CA-2 · Faltan varios — ✅ Aprobado
- **Given** un buceador al que le faltan varios campos
- **When** intenta guardar
- **Then** se indican todos a la vez

### CA-3 · Conserva lo escrito — ✅ Aprobado
- **Given** un buceador cuyo guardado se ha rechazado
- **When** ve el aviso
- **Then** todo lo que había escrito y las fotos añadidas siguen ahí

### CA-4 · Solo espacios — ✅ Aprobado
- **Given** un buceador que ha escrito solo espacios en el título
- **When** intenta guardar
- **Then** el título se considera sin rellenar

### CA-5 · Localizar el aviso — ✅ Aprobado
- **Given** un buceador que usa el móvil o un lector de pantalla
- **When** se rechaza el guardado
- **Then** cada aviso aparece junto a su campo, se anuncia y se le lleva al primero

### CA-6 · Título demasiado largo — ✅ Aprobado
- **Given** un buceador escribiendo el título
- **When** supera los 100 caracteres
- **Then** se le avisa del máximo y no se recorta sin que lo sepa

### CA-7 · Idioma de los avisos — RF-55, RNF-12
- **Given** un buceador con la aplicación en español o en inglés
- **When** ve un aviso
- **Then** lo lee en ese idioma

### CA-8 · Saber qué es obligatorio — ✅ Aprobado
- **Given** un buceador que abre el formulario de una inmersión
- **When** todavía no ha intentado guardar
- **Then** distingue qué campos son obligatorios, también con un lector de pantalla
