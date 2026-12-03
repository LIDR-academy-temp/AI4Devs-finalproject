# HU-12 — Darse de baja

> Como **buceador**, quiero darme de baja, con una confirmación previa, para que se borren mi cuenta y mis datos.

**Épica:** [E1 — Cuenta y acceso](./README.md) · **PRD:** RF-9

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Confirmación y borrado — RF-9
- **Given** un buceador con sesión
- **When** pide la baja y la confirma
- **Then** se eliminan su cuenta, inmersiones, imágenes, «me gusta» y favoritas

### CA-2 · Cancelación — RF-9
- **Given** un buceador ante la confirmación
- **When** la cancela
- **Then** no se borra nada

### CA-3 · Aviso claro — ✅ Aprobado
- **Given** un buceador que pide la baja
- **When** ve la confirmación
- **Then** se le explica qué se borra, que no se puede deshacer y que lo ya enviado por WhatsApp o Facebook puede seguir viéndose en esos mensajes

### CA-4 · Verificar identidad — ✅ Aprobado
- **Given** un buceador que pide la baja
- **When** va a confirmarla
- **Then** antes tiene que volver a identificarse

### CA-5 · Efecto en los demás — RF-9, RF-42
- **Given** otros usuarios que ven o guardaron sus inmersiones, e inmersiones ajenas a las que él dio «me gusta»
- **When** se completa la baja
- **Then** sus inmersiones desaparecen de todas partes y sus «me gusta» dejan de contar

### CA-6 · Enlaces compartidos — RF-47
- **Given** un enlace compartido de una inmersión suya
- **When** alguien lo abre tras la baja
- **Then** ve «inmersión no disponible»

### CA-7 · Otros dispositivos — ✅ Aprobado
- **Given** un buceador con sesión en varios dispositivos
- **When** completa la baja
- **Then** todas sus sesiones se cierran

### CA-8 · Volver a registrarse — ✅ Aprobado
- **Given** una persona que se dio de baja
- **When** se registra con el mismo email
- **Then** obtiene una cuenta nueva y vacía

### CA-9 · Nombre liberado — ✅ Aprobado
- **Given** un nombre de usuario de una cuenta dada de baja
- **When** otra persona intenta elegirlo
- **Then** está disponible

### CA-10 · Recuentos del MVP — ✅ Aprobado
- **Given** una cuenta dada de baja
- **When** se consultan los totales del MVP
- **Then** los recuentos se mantienen sin que se pueda identificar a la persona

### CA-11 · Administrador — RF-9
- **Given** un administrador, aunque sea el único
- **When** pide la baja y la confirma
- **Then** su cuenta se elimina como la de cualquier usuario

### CA-12 · Baja completada — ✅ Aprobado
- **Given** un buceador que ha confirmado la baja
- **When** el borrado termina
- **Then** ve la confirmación y vuelve a la pantalla de acceso

### CA-13 · Fallo durante el borrado — ✅ Aprobado
- **Given** un buceador que ha confirmado la baja
- **When** el borrado no se puede completar
- **Then** no queda una cuenta a medio borrar, se le avisa y puede reintentarlo
