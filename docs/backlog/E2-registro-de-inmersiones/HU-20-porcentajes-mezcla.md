# HU-20 — Porcentajes de la mezcla

> Como **buceador**, quiero poder indicar los porcentajes de la mezcla en Nitrox o Trimix para registrarla con detalle cuando lo sé.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-15, RF-22

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Nitrox — RF-15
- **Given** un buceador que elige Nitrox
- **When** quiere detallar la mezcla
- **Then** puede indicar el % de oxígeno

### CA-2 · Trimix — RF-15
- **Given** un buceador que elige Trimix
- **When** quiere detallar la mezcla
- **Then** puede indicar el % de oxígeno y el de helio

### CA-3 · Opcionales — RF-15
- **Given** una inmersión con Nitrox o Trimix
- **When** se guarda sin porcentajes, o con solo uno en Trimix
- **Then** se admite

### CA-4 · Fuera de rango — RF-22
- **Given** un buceador indicando un porcentaje
- **When** escribe menos de 1 o más de 100
- **Then** no se guarda y se explica el rango

### CA-5 · Suma excesiva — RF-22
- **Given** una mezcla Trimix
- **When** el oxígeno y el helio suman más de 100
- **Then** no se guarda y se explica el motivo

### CA-6 · Suma exacta — RF-22
- **Given** una mezcla Trimix
- **When** el oxígeno y el helio suman 100
- **Then** se admite

### CA-7 · Sin decimales — ✅ Aprobado
- **Given** un buceador indicando un porcentaje
- **When** escribe decimales
- **Then** se le pide un número entero

### CA-8 · Cambio de gas — ✅ Aprobado
- **Given** una inmersión con porcentajes indicados
- **When** se cambia el tipo de gas
- **Then** solo se conservan los que valen para el nuevo: de Trimix a Nitrox, el oxígeno si es de 22 o más; a Aire, ninguno

### CA-9 · Sin dato, sin valor — ✅ Aprobado
- **Given** una inmersión sin porcentajes
- **When** se abre la ficha
- **Then** no se muestra ningún porcentaje supuesto

### CA-10 · Mínimo en Nitrox — RF-22
- **Given** un buceador que elige Nitrox
- **When** indica menos de 22 % de oxígeno
- **Then** no se guarda y se explica que en Nitrox va de 22 a 100
