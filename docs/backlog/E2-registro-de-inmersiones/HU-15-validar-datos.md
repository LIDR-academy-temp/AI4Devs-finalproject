# HU-15 — Fecha, duración y profundidad válidas

> Como **buceador**, quiero que se me avise si la fecha, la duración o la profundidad no son válidas para no guardar datos erróneos.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-22

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Fecha futura — RF-22
- **Given** un buceador registrando una inmersión
- **When** indica una fecha posterior a hoy
- **Then** no se guarda y se explica que la fecha no puede ser futura

### CA-2 · Fecha de hoy — RF-22
- **Given** un buceador que acaba de salir del agua
- **When** indica la fecha de hoy
- **Then** se admite

### CA-3 · Cuál es «hoy» — ✅ Aprobado
- **Given** un buceador de viaje en otra zona horaria
- **When** indica la fecha que es hoy en su dispositivo
- **Then** se admite

### CA-4 · Hora futura — ✅ Aprobado
- **Given** una inmersión con fecha de hoy
- **When** se indica una hora que todavía no ha llegado
- **Then** no se guarda y se pide corregirla

### CA-5 · Fecha antigua — ✅ Aprobado
- **Given** un buceador que registra una inmersión de hace años
- **When** indica esa fecha
- **Then** se admite, si no es anterior al 1 de enero de 1900

### CA-6 · Duración no válida — RF-22
- **Given** un buceador registrando una inmersión
- **When** indica una duración de 0 o negativa
- **Then** no se guarda y se explica que debe ser mayor que 0

### CA-7 · Profundidad no válida — RF-22
- **Given** un buceador registrando una inmersión
- **When** indica una profundidad de 0 o negativa
- **Then** no se guarda y se explica que debe ser mayor que 0

### CA-8 · Decimales — ✅ Aprobado
- **Given** un buceador indicando los datos
- **When** escribe «18,5» o «18.5» de profundidad
- **Then** se admite con un decimal; la duración solo admite minutos enteros

### CA-9 · No es un número — ✅ Aprobado
- **Given** un buceador indicando duración o profundidad
- **When** escribe algo que no es un número
- **Then** no se guarda y se le pide un número

### CA-10 · Valores imposibles — RF-22
- **Given** un buceador registrando una inmersión
- **When** indica más de 350 metros o más de 1.440 minutos
- **Then** no se guarda y se le pide que revise el dato

### CA-11 · Unidades — RF-22, R-6
- **Given** un buceador en el formulario o en la ficha
- **When** ve la duración y la profundidad
- **Then** se indican en minutos y metros

### CA-12 · Fecha demasiado antigua — RF-22
- **Given** un buceador registrando una inmersión
- **When** indica una fecha anterior al 1 de enero de 1900
- **Then** no se guarda y se le pide que revise la fecha
