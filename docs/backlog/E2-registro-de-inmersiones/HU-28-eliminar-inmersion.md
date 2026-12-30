# HU-28 — Eliminar una inmersión

> Como **buceador**, quiero eliminar una inmersión mía, con una confirmación previa, para quitarla sin borrarla por error.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-20

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Confirmación — RF-20
- **Given** un buceador con una inmersión suya
- **When** pide eliminarla
- **Then** se le pide confirmación antes

### CA-2 · Confirmar — RF-20
- **Given** la confirmación en pantalla
- **When** confirma
- **Then** la inmersión desaparece de su listado y su mapa

### CA-3 · Cancelar — RF-20
- **Given** la confirmación en pantalla
- **When** cancela
- **Then** la inmersión no cambia

### CA-4 · Saber qué se borra — ✅ Aprobado
- **Given** un buceador que pide eliminar
- **When** ve la confirmación
- **Then** indica el título de la inmersión y que no se puede deshacer

### CA-5 · Definitiva — ✅ Aprobado
- **Given** una inmersión eliminada
- **When** el buceador quiere recuperarla
- **Then** no puede

### CA-6 · Todo lo asociado — ✅ Aprobado
- **Given** una inmersión con fotos, vídeo, «me gusta» y favoritos
- **When** se elimina
- **Then** se borran sus fotos, sus «me gusta» y sus favoritos; el vídeo sigue en su plataforma

### CA-7 · Enlaces compartidos — RF-47
- **Given** una inmersión eliminada que se había compartido
- **When** alguien abre el enlace
- **Then** ve que la inmersión no está disponible

### CA-8 · Privada u oculta — ✅ Aprobado
- **Given** una inmersión suya privada u oculta por moderación
- **When** el autor la elimina
- **Then** se elimina y, si estaba oculta, sale también del listado del administrador

### CA-9 · Fallo al eliminar — ✅ Aprobado
- **Given** un buceador sin conexión
- **When** confirma la eliminación
- **Then** se le avisa y la inmersión sigue existiendo

### CA-10 · Ya no existe — ✅ Aprobado
- **Given** una inmersión ya eliminada en otro dispositivo o por el administrador, que todavía aparece en pantalla
- **When** el autor confirma su eliminación
- **Then** se avisa de que ya no existe y desaparece de su listado
