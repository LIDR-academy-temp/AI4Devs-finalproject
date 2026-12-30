# HU-66 — Bloquear a un usuario

> Como **administrador**, quiero bloquear a un usuario para cerrar su sesión, impedirle volver a entrar y dejar de mostrar sus inmersiones.

**Épica:** [E7 — Administración](./README.md) · **PRD:** RF-8, RF-53, RF-54

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Bloquear — RF-53
- **Given** un usuario no bloqueado
- **When** el administrador lo bloquea
- **Then** queda bloqueado

### CA-2 · Cierra su sesión — RF-8
- **Given** un usuario con sesión al que se bloquea
- **When** hace su siguiente acción
- **Then** no se realiza, su sesión se cierra y ve que su cuenta está bloqueada

### CA-3 · En todos sus dispositivos — RF-8
- **Given** un usuario con sesión en varios dispositivos
- **When** se le bloquea
- **Then** pierde el acceso en todos

### CA-4 · No puede entrar — RF-8
- **Given** un usuario bloqueado
- **When** intenta entrar con email o con Google, incluso tras cambiar su contraseña
- **Then** no entra

### CA-5 · Sus inmersiones dejan de verse — RF-47, RF-54
- **Given** un usuario bloqueado con inmersiones públicas
- **When** otro usuario usa el feed, la búsqueda, el mapa o sus favoritas, o abre un enlace compartido
- **Then** no las ve

### CA-6 · No aparece en la búsqueda — RF-34
- **Given** un usuario bloqueado
- **When** otro lo busca
- **Then** no aparece

### CA-7 · Sus «me gusta» siguen — RF-54
- **Given** un usuario bloqueado que había dado «me gusta»
- **When** se consultan esas inmersiones
- **Then** siguen contando

### CA-8 · No se borra nada — RF-54
- **Given** un usuario que se bloquea
- **When** se completa el bloqueo
- **Then** su cuenta, sus inmersiones y sus fotos se conservan

### CA-9 · Confirmación — ✅ Aprobado
- **Given** un administrador que pulsa bloquear
- **When** pulsa
- **Then** se le pide confirmación, indicando a quién y qué efectos tiene

### CA-10 · No a sí mismo — RF-53
- **Given** un administrador
- **When** se ve a sí mismo en el listado
- **Then** no puede bloquearse

### CA-11 · No a otro administrador — RF-53
- **Given** un administrador ante otro administrador
- **When** quiere bloquearlo
- **Then** no puede

### CA-12 · Ya bloqueado — ✅ Aprobado
- **Given** un usuario que otro administrador acaba de bloquear
- **When** el administrador pulsa bloquear
- **Then** sigue bloqueado y no se produce ningún error

### CA-13 · Sin aviso — PRD §4.2
- **Given** un administrador que bloquea a un usuario
- **When** lo hace
- **Then** el usuario no recibe ninguna notificación; lo ve al usar la aplicación o intentar entrar

### CA-14 · Se ha dado de baja — ✅ Aprobado
- **Given** un usuario que se ha dado de baja y sigue en pantalla
- **When** el administrador pulsa bloquear
- **Then** ve que la cuenta ya no existe

### CA-15 · Fallo al bloquear — ✅ Aprobado
- **Given** un administrador sin conexión
- **When** confirma el bloqueo
- **Then** se le avisa y el usuario no queda bloqueado

### CA-16 · Cancela — ✅ Aprobado
- **Given** una confirmación de bloqueo abierta
- **When** el administrador cancela
- **Then** el usuario no queda bloqueado

### CA-17 · Resultado visible — ✅ Aprobado
- **Given** un administrador que acaba de bloquear a un usuario
- **When** se completa
- **Then** el usuario aparece como bloqueado y se le ofrece desbloquearlo
