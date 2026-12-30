# HU-67 — Desbloquear a un usuario

> Como **administrador**, quiero desbloquear a un usuario para devolverle el acceso y la visibilidad de sus inmersiones.

**Épica:** [E7 — Administración](./README.md) · **PRD:** RF-53, RF-54

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Desbloquear — RF-53
- **Given** un usuario bloqueado
- **When** el administrador lo desbloquea
- **Then** deja de estar bloqueado

### CA-2 · Puede entrar — RF-8, RF-53
- **Given** un usuario desbloqueado
- **When** inicia sesión
- **Then** entra con normalidad

### CA-3 · Sus inmersiones vuelven — RF-54
- **Given** un usuario desbloqueado
- **When** otro usuario usa la aplicación
- **Then** ve de nuevo sus inmersiones públicas

### CA-4 · Recuperan lo que tenían — RF-42
- **Given** las inmersiones de un usuario desbloqueado
- **When** se consultan
- **Then** conservan sus «me gusta», vuelven a las favoritas y sus enlaces funcionan

### CA-5 · Las ocultas siguen ocultas — RF-49
- **Given** un usuario desbloqueado con una inmersión oculta por moderación
- **When** otro usuario usa la aplicación
- **Then** no la ve

### CA-6 · Las privadas siguen privadas — RF-36
- **Given** un usuario desbloqueado
- **When** otros usan la aplicación
- **Then** no ven sus inmersiones privadas

### CA-7 · Vuelve a la búsqueda — RF-34
- **Given** un usuario desbloqueado
- **When** otro lo busca
- **Then** aparece

### CA-8 · Tiene que volver a entrar — ✅ Aprobado
- **Given** un usuario cuya sesión se cerró al bloquearlo
- **When** se le desbloquea
- **Then** inicia sesión de nuevo con los mismos datos

### CA-9 · Sin confirmación — RF-53
- **Given** un administrador que pulsa desbloquear
- **When** pulsa
- **Then** se desbloquea sin pedir confirmación

### CA-10 · Sin aviso — PRD §4.2
- **Given** un administrador que desbloquea a un usuario
- **When** lo hace
- **Then** el usuario no recibe ninguna notificación

### CA-11 · Ya desbloqueado — ✅ Aprobado
- **Given** un usuario que otro administrador acaba de desbloquear
- **When** el administrador pulsa desbloquear
- **Then** sigue sin bloqueo y no se produce ningún error

### CA-12 · Fallo al desbloquear — ✅ Aprobado
- **Given** un administrador sin conexión
- **When** intenta desbloquear
- **Then** se le avisa y el usuario sigue bloqueado

### CA-13 · Resultado visible — ✅ Aprobado
- **Given** un administrador que acaba de desbloquear a un usuario
- **When** se completa
- **Then** el usuario deja de aparecer como bloqueado y sale de la vista de solo bloqueados

### CA-14 · La cuenta ya no existe — ✅ Aprobado
- **Given** un usuario cuya cuenta ya se ha borrado y sigue en pantalla
- **When** el administrador pulsa desbloquear
- **Then** ve que la cuenta ya no existe y desaparece del listado
