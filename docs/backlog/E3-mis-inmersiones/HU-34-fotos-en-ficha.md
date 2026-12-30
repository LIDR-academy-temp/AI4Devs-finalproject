# HU-34 — Fotos en la ficha

> Como **buceador**, quiero ver las fotos en la ficha para revivir la inmersión.

**Épica:** [E3 — Mis inmersiones](./README.md) · **PRD:** RF-27

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Se ven — RF-27
- **Given** una inmersión con fotos
- **When** se abre la ficha
- **Then** se ven sus fotos

### CA-2 · Orden — RF-16
- **Given** una inmersión con varias fotos
- **When** se abre la ficha
- **Then** aparecen en el orden en que se añadieron

### CA-3 · Ampliar — ✅ Aprobado
- **Given** un buceador viendo una ficha con fotos
- **When** pulsa una
- **Then** la ve ampliada y completa, sin deformarse, y puede cerrarla para volver a la ficha

### CA-4 · Pasar de una a otra — ✅ Aprobado
- **Given** una foto ampliada de una inmersión con varias
- **When** el buceador desliza, pulsa los controles o usa el teclado
- **Then** pasa a la siguiente o a la anterior

### CA-5 · Sin fotos — ✅ Aprobado
- **Given** una inmersión sin fotos
- **When** se abre la ficha
- **Then** no hay huecos ni imágenes de relleno

### CA-6 · Foto que no carga — ✅ Aprobado
- **Given** una foto que no se puede mostrar
- **When** se abre la ficha
- **Then** en su lugar hay un aviso y el resto se ve con normalidad

### CA-7 · Conexión lenta — ✅ Aprobado
- **Given** un buceador con mala conexión
- **When** abre una ficha con fotos
- **Then** puede leer los datos mientras las fotos se cargan

### CA-8 · Texto alternativo — RNF-10
- **Given** un buceador que usa un lector de pantalla
- **When** llega a una foto
- **Then** oye el texto que la identifica
