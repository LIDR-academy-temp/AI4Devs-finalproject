# HU-76 — Consultar los totales semanales

> Como **responsable de producto**, quiero consultar los totales semanales de esos eventos para evaluar el MVP.

**Épica:** [E9 — Medición](./README.md) · **PRD:** RF-60

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Totales por semana — RF-60
- **Given** el equipo que evalúa el MVP
- **When** consulta los resultados
- **Then** obtiene los totales de cada semana

### CA-2 · Desglose — RF-59, RF-60
- **Given** los totales de una semana
- **When** se consultan
- **Then** muestran los registros por método, las inmersiones creadas por visibilidad, las pulsaciones de compartir por red y los registros iniciados y completados desde una vista previa

### CA-3 · Sin pantalla — RF-60
- **Given** cualquier persona que usa la aplicación, administrador incluido
- **When** la recorre
- **Then** no hay ninguna pantalla con estos totales

### CA-4 · Solo el equipo — ✅ Aprobado
- **Given** una persona ajena al equipo
- **When** intenta obtener los totales
- **Then** no puede

### CA-5 · Qué es una semana — RF-60
- **Given** un evento ocurrido en cualquier momento
- **When** se asigna a una semana
- **Then** las semanas van de lunes a domingo, con la misma zona horaria (UTC) para todos

### CA-6 · Semanas sin actividad — ✅ Aprobado
- **Given** una semana sin ningún evento
- **When** se consultan los totales
- **Then** aparece con ceros

### CA-7 · Semana en curso — ✅ Aprobado
- **Given** una semana que no ha terminado
- **When** se consultan los totales
- **Then** se distingue de las semanas completas

### CA-8 · Todo el histórico — ✅ Aprobado
- **Given** varias semanas desde que la aplicación está en uso
- **When** se consultan los totales
- **Then** se pueden obtener todas

### CA-9 · Sin datos personales — RF-60
- **Given** los totales
- **When** se consultan
- **Then** no contienen nombres, emails ni contenido de las inmersiones

### CA-10 · Sin analítica de terceros — ✅ Aprobado
- **Given** una persona que usa la aplicación
- **When** genera un evento que se cuenta
- **Then** no se envía a ningún servicio externo de analítica

### CA-11 · Las bajas no restan — RF-60
- **Given** una persona que se da de baja
- **When** se consultan totales de semanas anteriores
- **Then** no cambian

### CA-12 · Todos cuentan — RF-59
- **Given** las acciones de un administrador como buceador
- **When** se consultan los totales
- **Then** están incluidas como las de cualquier otro
