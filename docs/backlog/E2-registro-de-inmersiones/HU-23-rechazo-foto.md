# HU-23 — Motivo del rechazo de una foto

> Como **buceador**, quiero saber por qué se rechaza una foto para poder corregirlo.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-16

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Demasiado grande — RF-16
- **Given** una foto de más de 5 MB
- **When** el buceador intenta adjuntarla
- **Then** se rechaza y se indica que supera el máximo de 5 MB

### CA-2 · La sexta — RF-16
- **Given** una inmersión con 5 fotos
- **When** el buceador intenta añadir otra
- **Then** se rechaza y se indica que el máximo son 5

### CA-3 · Formato no admitido — ✅ Aprobado
- **Given** un archivo que no es JPEG ni PNG (ni HEIC, a partir de la fase 2), como un GIF, un PDF, un RAW o un vídeo
- **When** el buceador intenta adjuntarlo
- **Then** se rechaza y se indican los formatos admitidos

### CA-4 · Archivo dañado — ✅ Aprobado
- **Given** una foto que no se puede abrir
- **When** el buceador intenta adjuntarla
- **Then** se rechaza y se le explica

### CA-5 · Varias a la vez — ✅ Aprobado
- **Given** una selección con fotos válidas y no válidas
- **When** se adjuntan
- **Then** entran las válidas y de cada rechazada se dice cuál es y por qué

### CA-6 · Más de las que caben — ✅ Aprobado
- **Given** una inmersión con 3 fotos
- **When** el buceador selecciona 4 válidas
- **Then** entran las 2 primeras y se le informa de que las otras no caben

### CA-7 · No se pierde nada — ✅ Aprobado
- **Given** un buceador al que se le rechaza una foto
- **When** ve el motivo
- **Then** conserva lo escrito y las fotos ya añadidas, y puede guardar

### CA-8 · Idioma — RF-55, RNF-12
- **Given** un buceador con la aplicación en español o en inglés
- **When** ve el motivo
- **Then** lo lee en ese idioma
