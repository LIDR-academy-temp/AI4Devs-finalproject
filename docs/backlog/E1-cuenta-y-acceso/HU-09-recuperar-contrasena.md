# HU-09 — Recuperar contraseña

> Como **buceador** registrado con email, quiero recuperar mi contraseña con un enlace en mi correo para volver a entrar si la olvido.

**Épica:** [E1 — Cuenta y acceso](./README.md) · **PRD:** RF-6

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Petición del enlace — RF-6
- **Given** un buceador registrado con email
- **When** pide recuperar su contraseña
- **Then** recibe en su correo un enlace para crear una nueva

### CA-2 · Cambio correcto — RF-6
- **Given** un buceador con un enlace válido
- **When** crea una contraseña nueva
- **Then** puede entrar con ella y la anterior deja de servir

### CA-3 · Email sin cuenta — ✅ Aprobado
- **Given** un email que no está registrado
- **When** alguien pide recuperar su contraseña
- **Then** ve el mismo mensaje que con un email registrado

### CA-4 · Enlace caducado o usado — ✅ Aprobado
- **Given** un enlace de hace más de 1 hora o ya utilizado
- **When** se abre
- **Then** no permite cambiar la contraseña y ofrece pedir otro

### CA-5 · Varias peticiones — ✅ Aprobado
- **Given** un buceador que ha pedido dos enlaces
- **When** abre el primero
- **Then** ya no sirve: solo vale el último

### CA-6 · Longitud de la contraseña — ✅ Aprobado
- **Given** un buceador con un enlace válido
- **When** elige una contraseña de menos de 8 o de más de 64 caracteres
- **Then** no se cambia y se le explica que debe tener de 8 a 64 caracteres

### CA-7 · Sesiones abiertas — ✅ Aprobado
- **Given** un buceador con sesión en otros dispositivos
- **When** cambia la contraseña
- **Then** esas sesiones se cierran

### CA-8 · Cuenta bloqueada — RF-8
- **Given** un usuario bloqueado
- **When** cambia su contraseña
- **Then** sigue sin poder entrar

### CA-9 · Cuenta creada con Google — RF-6
- **Given** un buceador registrado solo con Google
- **When** pide el enlace y crea una contraseña
- **Then** puede entrar tanto con Google como con su email y esa contraseña

### CA-10 · Mostrar la contraseña — ✅ Aprobado
- **Given** un usuario creando su nueva contraseña
- **When** elige mostrarla
- **Then** la ve tal como la ha escrito y puede volver a ocultarla

### CA-11 · Idioma del correo — RF-6
- **Given** un usuario que usa la aplicación en español o en inglés
- **When** pide el enlace para recuperar o crear su contraseña
- **Then** recibe el correo en inglés
