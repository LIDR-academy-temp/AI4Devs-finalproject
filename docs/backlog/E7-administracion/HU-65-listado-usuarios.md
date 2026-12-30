# HU-65 — Listado de usuarios

> Como **administrador**, quiero consultar el listado de usuarios para localizar a quien necesito gestionar.

**Épica:** [E7 — Administración](./README.md) · **PRD:** RF-53

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Consultar — RF-53
- **Given** un administrador
- **When** abre el listado de usuarios
- **Then** ve los usuarios registrados

### CA-2 · Qué muestra — RF-53
- **Given** un usuario del listado
- **When** el administrador lo mira
- **Then** ve su nombre de usuario, su nombre visible, su email y si está bloqueado

### CA-3 · Sin contraseñas — RNF-7
- **Given** un administrador que consulta usuarios
- **When** mira sus datos
- **Then** no puede ver la contraseña de nadie

### CA-4 · Buscar — ✅ Aprobado
- **Given** un listado con muchos usuarios
- **When** el administrador escribe parte del nombre de usuario, del nombre visible o del email
- **Then** ve los que coinciden, sin distinguir mayúsculas ni acentos

### CA-5 · Orden — ✅ Aprobado
- **Given** varios usuarios
- **When** se muestra el listado
- **Then** aparecen por orden alfabético del nombre de usuario

### CA-6 · Solo bloqueados — ✅ Aprobado
- **Given** un administrador que quiere revisar los bloqueos
- **When** pide ver solo los bloqueados
- **Then** ve únicamente esos

### CA-7 · Están todos — ✅ Aprobado
- **Given** usuarios sin inmersiones públicas, bloqueados y administradores
- **When** se consulta el listado
- **Then** aparecen todos, y los administradores se distinguen

### CA-8 · Dados de baja — RF-9
- **Given** un usuario que se ha dado de baja
- **When** se consulta el listado
- **Then** no aparece

### CA-9 · Ver sus inmersiones — RF-53
- **Given** un usuario del listado, bloqueado o no
- **When** el administrador lo abre
- **Then** ve sus inmersiones públicas y puede moderarlas

### CA-10 · Sin resultados — ✅ Aprobado
- **Given** una búsqueda que no coincide con nadie
- **When** se muestra
- **Then** ve un mensaje que lo indica

### CA-11 · Muchos usuarios — ✅ Aprobado
- **Given** un listado largo
- **When** el administrador lo recorre
- **Then** se van cargando y puede llegar a todos

### CA-12 · Fallo de carga — ✅ Aprobado
- **Given** un listado que no se puede cargar
- **When** el administrador lo abre
- **Then** ve un aviso y puede reintentarlo

### CA-13 · Solo administradores — RF-48
- **Given** una persona que no es administrador
- **When** intenta consultar el listado
- **Then** no puede

### CA-14 · En el móvil — RNF-1
- **Given** una pantalla de 360 px de ancho
- **When** se usa el listado
- **Then** se ve sin desplazarse en horizontal

### CA-15 · Las ocultas, marcadas — ✅ Aprobado
- **Given** un usuario con inmersiones públicas ocultas por moderación
- **When** el administrador ve sus inmersiones
- **Then** aparecen también, marcadas como ocultas

### CA-16 · Solo moderar — ✅ Aprobado
- **Given** una inmersión oculta o de un usuario bloqueado
- **When** el administrador la abre desde la administración
- **Then** puede moderarla, pero no darle «me gusta» ni guardarla como favorita

### CA-17 · Sin inmersiones públicas — ✅ Aprobado
- **Given** un usuario sin inmersiones públicas
- **When** el administrador lo abre
- **Then** ve un mensaje que lo indica, sin saber si tiene privadas
