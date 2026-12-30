# HU-04 — Información sobre tus datos

> Como **visitante**, quiero que se me informe del tratamiento de mis datos al registrarme para decidir si acepto.

**Épica:** [E1 — Cuenta y acceso](./README.md) · **PRD:** RNF-9

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Información al registrarse — RNF-9
- **Given** un visitante registrándose con email o con Google
- **When** está a punto de crear la cuenta
- **Then** puede leer cómo se tratarán sus datos

### CA-2 · Aceptación obligatoria — ✅ Aprobado
- **Given** un visitante que no ha aceptado la información
- **When** intenta terminar el registro
- **Then** no se crea la cuenta y se le indica que debe aceptarla

### CA-3 · Sin aceptación previa — ✅ Aprobado
- **Given** un visitante en el registro
- **When** ve la aceptación
- **Then** no viene marcada de antemano

### CA-4 · Solo dentro del registro — RF-7, RNF-9
- **Given** un visitante sin sesión
- **When** quiere leer la información sobre sus datos
- **Then** la lee dentro del propio registro; fuera de él no se puede consultar sin sesión

### CA-5 · Consulta posterior — ✅ Aprobado
- **Given** un buceador con sesión
- **When** quiere releer la información
- **Then** la encuentra dentro de la aplicación

### CA-6 · Idioma — RF-55, RNF-12
- **Given** un visitante con la aplicación en español o en inglés
- **When** abre la información
- **Then** la lee en ese idioma
