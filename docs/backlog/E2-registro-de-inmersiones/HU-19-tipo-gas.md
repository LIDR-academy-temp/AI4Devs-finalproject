# HU-19 — Elegir el tipo de gas

> Como **buceador**, quiero elegir el tipo de gas (Aire, Nitrox o Trimix) para dejar constancia de con qué buceé.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-15

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Elección — RF-15
- **Given** un buceador registrando una inmersión
- **When** elige el gas
- **Then** puede elegir entre Aire, Nitrox y Trimix

### CA-2 · Obligatorio — RF-10, RF-11
- **Given** un buceador que no ha elegido gas
- **When** intenta guardar
- **Then** no se guarda y se indica que falta

### CA-3 · Sin elección previa — ✅ Aprobado
- **Given** un buceador que abre una inmersión nueva
- **When** ve el tipo de gas
- **Then** no hay ninguno elegido de antemano

### CA-4 · Uno por inmersión — ✅ Aprobado
- **Given** un buceador que usó más de un gas
- **When** registra la inmersión
- **Then** solo puede elegir uno; los demás los puede anotar en las notas

### CA-5 · Aire — RF-15
- **Given** un buceador que elige Aire
- **When** ve los datos del gas
- **Then** no se le piden porcentajes

### CA-6 · En la ficha — RF-27
- **Given** una inmersión guardada
- **When** se abre la ficha
- **Then** se ve el tipo de gas
