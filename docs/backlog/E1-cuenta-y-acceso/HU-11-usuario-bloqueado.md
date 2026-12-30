# HU-11 — Aviso de cuenta bloqueada

> Como **usuario bloqueado**, quiero ver un mensaje que me indique que mi cuenta está bloqueada para entender por qué no puedo entrar.

**Épica:** [E1 — Cuenta y acceso](./README.md) · **PRD:** RF-8

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Intento de acceso — RF-8
- **Given** un usuario bloqueado
- **When** intenta iniciar sesión con sus datos correctos
- **Then** no entra y ve que su cuenta está bloqueada

### CA-2 · Sesión abierta — RF-8
- **Given** un usuario con sesión al que se bloquea
- **When** hace su siguiente acción
- **Then** la acción no se realiza, su sesión se cierra y ve el aviso

### CA-3 · Contraseña equivocada — ✅ Aprobado
- **Given** un usuario bloqueado
- **When** introduce una contraseña incorrecta
- **Then** ve el mensaje general de datos incorrectos, no el de bloqueo

### CA-4 · Registro nuevo — RF-3
- **Given** un usuario bloqueado
- **When** intenta registrarse otra vez con el mismo email
- **Then** no se crea una cuenta nueva

### CA-5 · Desbloqueo — RF-53, RF-54
- **Given** un usuario que ha sido desbloqueado
- **When** inicia sesión
- **Then** entra con normalidad y sus inmersiones públicas vuelven a verse

### CA-6 · Cómo reclamar — ✅ Aprobado
- **Given** un usuario bloqueado
- **When** ve el aviso
- **Then** se le indica cómo contactar con el equipo

### CA-7 · Baja no disponible — RF-9, PRD §4.2
- **Given** un usuario bloqueado
- **When** quiere darse de baja
- **Then** no puede hacerlo desde la aplicación

### CA-8 · Enlace compartido — ✅ Aprobado
- **Given** un usuario bloqueado sin sesión
- **When** abre el enlace de una inmersión compartida y disponible, e intenta identificarse
- **Then** ve la vista previa pública como cualquier visitante y, al intentar entrar, el aviso de cuenta bloqueada
