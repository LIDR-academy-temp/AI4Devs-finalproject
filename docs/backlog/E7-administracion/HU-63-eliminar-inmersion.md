# HU-63 — Eliminar una inmersión

> Como **administrador**, quiero eliminar definitivamente una inmersión pública para suprimir contenido inaceptable.

**Épica:** [E7 — Administración](./README.md) · **PRD:** RF-51

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Eliminar — RF-51
- **Given** una inmersión pública de otro
- **When** el administrador la elimina
- **Then** deja de existir

### CA-2 · Definitiva — RF-51
- **Given** una inmersión eliminada por el administrador
- **When** él o su autor intentan recuperarla
- **Then** no pueden

### CA-3 · Confirmación — ✅ Aprobado
- **Given** un administrador que pulsa eliminar
- **When** pulsa
- **Then** se le pide confirmación, indicando el título, el autor y que no se puede deshacer

### CA-4 · Cancela — ✅ Aprobado
- **Given** una confirmación abierta
- **When** el administrador cancela
- **Then** la inmersión no cambia

### CA-5 · Todo lo asociado — ✅ Aprobado (HU-28 CA-6)
- **Given** una inmersión eliminada
- **When** se completa la eliminación
- **Then** se borran sus fotos, sus «me gusta» y sus favoritos; el vídeo sigue en su plataforma

### CA-6 · Para el autor — RF-51
- **Given** una inmersión eliminada por el administrador
- **When** su autor consulta su listado y su mapa
- **Then** ya no está

### CA-7 · Sin aviso — PRD §4.2
- **Given** un administrador que elimina una inmersión
- **When** lo hace
- **Then** el autor no recibe ninguna notificación

### CA-8 · Enlace compartido — RF-47
- **Given** el enlace de una inmersión eliminada
- **When** alguien lo abre
- **Then** ve «inmersión no disponible»

### CA-9 · Una oculta — RF-63
- **Given** una inmersión del listado de ocultas
- **When** el administrador la elimina
- **Then** se elimina y sale del listado

### CA-10 · Privadas — RF-52
- **Given** una inmersión privada de otro
- **When** el administrador quiere eliminarla
- **Then** no puede

### CA-11 · Pasa a privada antes de confirmar — RF-52
- **Given** una inmersión que su autor pasa a privada con la confirmación abierta
- **When** el administrador confirma
- **Then** no se elimina y ve que ya no está disponible

### CA-12 · El autor la está editando — ✅ Aprobado (HU-26 CA-12)
- **Given** una inmersión que el administrador elimina mientras su autor la edita
- **When** el autor intenta guardar
- **Then** ve que ya no existe y no vuelve a crearse

### CA-13 · Ya no existe — ✅ Aprobado
- **Given** una inmersión ya eliminada que sigue en pantalla
- **When** el administrador confirma la eliminación
- **Then** ve que ya no existe

### CA-14 · Fallo al eliminar — ✅ Aprobado
- **Given** un administrador sin conexión
- **When** confirma la eliminación
- **Then** se le avisa y la inmersión sigue existiendo

### CA-15 · Después de eliminar — ✅ Aprobado
- **Given** un administrador que confirma la eliminación
- **When** se completa
- **Then** vuelve a la pantalla desde la que llegó, con un aviso de que se ha eliminado y sin la inmersión en la lista
