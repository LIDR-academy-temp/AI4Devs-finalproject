# HU-58 — Llegar a la ficha compartida

> Como **visitante**, quiero llegar a la ficha compartida después de registrarme o iniciar sesión para no tener que buscarla.

**Épica:** [E6 — Compartir](./README.md) · **PRD:** RF-46

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Tras iniciar sesión — RF-46
- **Given** un visitante que llega desde una vista previa y tiene cuenta
- **When** inicia sesión
- **Then** llega directamente a la ficha de esa inmersión

### CA-2 · Tras registrarse — RF-46
- **Given** un visitante sin cuenta que llega desde una vista previa
- **When** completa el registro con email
- **Then** llega directamente a la ficha

### CA-3 · Con Google — RF-2, RF-46
- **Given** un visitante que llega desde una vista previa
- **When** se registra o entra con Google
- **Then** llega directamente a la ficha

### CA-4 · Con errores por el camino — ✅ Aprobado
- **Given** un visitante que se equivoca en un formulario o pasa del registro al inicio de sesión
- **When** termina de identificarse
- **Then** sigue llegando a la ficha

### CA-5 · Abandona — ✅ Aprobado
- **Given** un visitante que cierra sin identificarse
- **When** otro día entra normalmente en la aplicación
- **Then** ve el feed, no aquella ficha

### CA-6 · Deja de estar disponible — RF-47
- **Given** una inmersión que deja de estar disponible mientras el visitante se registra
- **When** termina el registro
- **Then** su cuenta se crea y ve que la inmersión no está disponible

### CA-7 · Es el autor — ✅ Aprobado
- **Given** el autor de la inmersión sin sesión
- **When** abre su enlace e inicia sesión
- **Then** llega a su propia ficha, con sus opciones

### CA-8 · Usuario bloqueado — RF-8
- **Given** un usuario bloqueado que llega desde una vista previa
- **When** intenta iniciar sesión
- **Then** ve que su cuenta está bloqueada y no llega a la ficha

### CA-9 · Volver desde la ficha — ✅ Aprobado
- **Given** un buceador que ha llegado a la ficha desde un enlace
- **When** vuelve atrás dentro de la aplicación
- **Then** va al feed

### CA-10 · Registro contado — RF-59
- **Given** un visitante que empieza a registrarse desde una vista previa
- **When** lo hace
- **Then** se cuenta como registro iniciado desde una vista previa

### CA-11 · Cancela el acceso con Google — ✅ Aprobado
- **Given** un visitante que llega desde una vista previa y empieza a entrar con Google
- **When** lo cancela
- **Then** vuelve a ScubaLog, puede intentarlo de nuevo o con email, y sigue llegando a la ficha
