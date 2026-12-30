# HU-61 — Ocultar una inmersión

> Como **administrador**, quiero ocultar una inmersión pública para retirar contenido inapropiado de la vista de los demás, aunque su autor la edite o cambie su visibilidad.

**Épica:** [E7 — Administración](./README.md) · **PRD:** RF-49, RF-50

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Ocultar — RF-49
- **Given** una inmersión pública de otro
- **When** el administrador la oculta
- **Then** queda oculta por moderación

### CA-2 · Desaparece para los demás — RF-49
- **Given** una inmersión recién ocultada
- **When** otro usuario recorre el feed, la búsqueda, el mapa o sus favoritas, o abre un enlace compartido
- **Then** no la ve

### CA-3 · Sigue oculta al editarla — RF-49
- **Given** una inmersión oculta
- **When** su autor la edita
- **Then** sigue oculta

### CA-4 · Sigue oculta al cambiar la visibilidad — RF-49
- **Given** una inmersión oculta
- **When** su autor la pasa a privada y después a pública
- **Then** sigue oculta; solo el administrador puede volver a mostrarla

### CA-5 · El autor la sigue viendo — RF-28
- **Given** una inmersión oculta
- **When** su autor consulta su listado, su mapa o la ficha
- **Then** la ve marcada como «oculta por moderación»

### CA-6 · Sin aviso — RF-28
- **Given** un administrador que oculta una inmersión
- **When** lo hace
- **Then** el autor no recibe ninguna notificación

### CA-7 · Desde la ficha — ✅ Aprobado
- **Given** un administrador en la ficha de una inmersión pública de otro
- **When** busca cómo moderarla
- **Then** puede ocultarla desde ahí

### CA-8 · Sin confirmación — RF-50
- **Given** un administrador que pulsa ocultar
- **When** pulsa
- **Then** se oculta sin pedir confirmación, porque se puede deshacer

### CA-9 · Resultado visible — ✅ Aprobado
- **Given** un administrador que acaba de ocultar una inmersión
- **When** termina la acción
- **Then** ve que se ha ocultado y cómo volver a mostrarla

### CA-10 · Las propias — ✅ Aprobado
- **Given** un administrador en la ficha de una inmersión suya
- **When** la mira
- **Then** no se le ofrecen acciones de moderación; la gestiona como autor

### CA-11 · Privadas — RF-52
- **Given** una inmersión privada de otro
- **When** el administrador quiere ocultarla
- **Then** no puede

### CA-12 · Ha cambiado mientras tanto — ✅ Aprobado
- **Given** una inmersión que su autor ha pasado a privada o eliminado mientras el administrador la tenía en pantalla
- **When** el administrador pulsa ocultar
- **Then** ve que ya no está disponible y no se oculta

### CA-13 · Ya estaba oculta — ✅ Aprobado
- **Given** una inmersión que otro administrador acaba de ocultar
- **When** el administrador pulsa ocultar
- **Then** sigue oculta y no se produce ningún error

### CA-14 · No se pierde nada — RF-42
- **Given** una inmersión con «me gusta» y guardada en favoritas
- **When** se oculta
- **Then** no se borra nada y todo se recupera si vuelve a mostrarse

### CA-15 · Fallo al ocultar — ✅ Aprobado
- **Given** un administrador sin conexión
- **When** intenta ocultar
- **Then** se le avisa y la inmersión no cambia

### CA-16 · Ficha de una ya oculta — ✅ Aprobado
- **Given** una inmersión oculta
- **When** el administrador abre su ficha
- **Then** la ve marcada como oculta y se le ofrece volver a mostrarla en lugar de ocultarla
