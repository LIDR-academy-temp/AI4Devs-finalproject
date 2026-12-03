# HU-71 — El contenido de los usuarios no se traduce

> Como **buceador**, quiero que los títulos y notas se muestren tal como se escribieron para leer las palabras de su autor.

**Épica:** [E8 — Idiomas](./README.md) · **PRD:** RF-58

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Títulos — RF-58
- **Given** una inmersión con título en un idioma distinto del de la interfaz
- **When** se muestra
- **Then** el título aparece tal como se escribió

### CA-2 · Notas — RF-58
- **Given** una inmersión con notas en otro idioma
- **When** se abre la ficha
- **Then** las notas aparecen tal como se escribieron

### CA-3 · Lo demás que se escribe — RF-58
- **Given** un centro de buceo, un compañero, un pie de foto o un nombre visible
- **When** se muestran
- **Then** aparecen tal como se escribieron

### CA-4 · En todas partes — RF-58
- **Given** un texto escrito por un usuario
- **When** aparece en el feed, la ficha, el mapa, las favoritas o la vista previa compartida
- **Then** es el mismo en todos

### CA-5 · Lo de alrededor sí — RF-55, RF-58
- **Given** una ficha con textos de un usuario
- **When** otro la ve en su idioma
- **Then** los rótulos de la aplicación están en su idioma y los textos del usuario no cambian

### CA-6 · Cualquier escritura — ✅ Aprobado
- **Given** un texto con acentos, emojis u otro alfabeto
- **When** se muestra
- **Then** se ve igual que se escribió

### CA-7 · Buscar por título — RF-32, RF-58
- **Given** un buceador con la interfaz en un idioma
- **When** filtra por texto del título
- **Then** se busca en lo que escribió el autor, sin traducirlo

### CA-8 · Saltos de línea — ✅ Aprobado
- **Given** unas notas con varios párrafos
- **When** se muestran
- **Then** conservan los saltos de línea
