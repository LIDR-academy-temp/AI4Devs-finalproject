# HU-75 — Contar registros desde una vista previa

> Como **responsable de producto**, quiero que se cuenten los registros iniciados y completados desde una vista previa para saber si compartir atrae usuarios.

**Épica:** [E9 — Medición](./README.md) · **PRD:** RF-59

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Desde la vista previa — RF-59
- **Given** un visitante en la vista previa de una inmersión compartida
- **When** inicia un registro desde ella
- **Then** se cuenta como registro iniciado desde una vista previa

### CA-2 · Qué es iniciar — RF-59
- **Given** un visitante en la vista previa
- **When** pulsa para registrarse
- **Then** se cuenta en ese momento, aunque no llegue a enviar nada

### CA-3 · Iniciar sesión no cuenta — RF-59
- **Given** un visitante en la vista previa
- **When** pulsa para iniciar sesión
- **Then** no se cuenta como registro iniciado

### CA-4 · Una vez por visita — RF-59
- **Given** un visitante que pulsa varias veces o va y vuelve entre la vista previa y el registro
- **When** lo hace en la misma visita
- **Then** se cuenta una sola vez

### CA-5 · Solo mirar no cuenta — RF-59
- **Given** un visitante que ve la vista previa
- **When** se marcha sin pulsar nada
- **Then** no se cuenta

### CA-6 · Registro por otro camino — RF-59
- **Given** una persona que se registra sin pasar por una vista previa
- **When** completa el registro
- **Then** no se cuenta como iniciado desde una vista previa

### CA-7 · Con sesión iniciada — RF-59
- **Given** un buceador con sesión
- **When** abre un enlace compartido
- **Then** no se cuenta ningún registro

### CA-8 · Desde «no disponible» — ✅ Aprobado
- **Given** una persona ante «inmersión no disponible»
- **When** pulsa para registrarse
- **Then** no se cuenta como registro desde una vista previa

### CA-9 · Completado desde la vista previa — RF-59
- **Given** un visitante que inició el registro desde una vista previa
- **When** lo completa
- **Then** se cuenta además como registro completado desde una vista previa

### CA-10 · Contar no estorba — ✅ Aprobado
- **Given** un fallo al contar
- **When** un visitante se registra desde una vista previa
- **Then** se registra con normalidad y llega a la ficha

### CA-11 · Ya tenía cuenta — ✅ Aprobado
- **Given** un visitante que pulsa registrarse con Google desde una vista previa
- **When** resulta que ya tenía cuenta
- **Then** se cuenta como registro iniciado, pero no como completado

### CA-12 · Termina en otra visita — ✅ Aprobado
- **Given** un visitante que abandona el registro iniciado desde una vista previa
- **When** otro día se registra sin pasar por ninguna
- **Then** no se cuenta como completado desde una vista previa
