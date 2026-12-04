# HU-26 — Editar una inmersión

> Como **buceador**, quiero editar los datos de mis inmersiones para corregir errores o completarlas.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-19

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Editar cualquier dato — RF-19
- **Given** un buceador con una inmersión suya
- **When** cambia cualquier dato y guarda
- **Then** la inmersión queda con los datos nuevos

### CA-2 · Mismas reglas — RF-11, RF-22
- **Given** un buceador editando
- **When** vacía un campo obligatorio o pone un dato no válido
- **Then** no se guarda y se indica el problema

### CA-3 · Datos actuales — ✅ Aprobado
- **Given** un buceador que abre la edición
- **When** ve el formulario
- **Then** aparece con los datos, las fotos y el vídeo actuales

### CA-4 · Cancelar — ✅ Aprobado
- **Given** un buceador con cambios sin guardar
- **When** cancela y lo confirma
- **Then** la inmersión queda como estaba

### CA-5 · Fallo al guardar — ✅ Aprobado
- **Given** un buceador cuyo guardado falla
- **When** ve el aviso
- **Then** la inmersión conserva su versión anterior y los cambios siguen en pantalla para reintentar

### CA-6 · Cambio de fecha — RF-23, RF-30
- **Given** una inmersión cuya fecha se cambia
- **When** se ven los listados
- **Then** aparece en el lugar que corresponde a la nueva fecha

### CA-7 · Cambios para los demás — ✅ Aprobado
- **Given** una inmersión pública editada
- **When** otro buceador la abre
- **Then** ve la versión nueva

### CA-8 · Conserva me gusta y favoritos — ✅ Aprobado
- **Given** una inmersión con «me gusta» y guardada como favorita
- **When** su autor la edita sin cambiar la visibilidad
- **Then** se conservan

### CA-9 · Inmersión oculta — RF-49
- **Given** una inmersión oculta por moderación
- **When** su autor la edita
- **Then** se guardan los cambios y sigue oculta

### CA-10 · Dos dispositivos — ✅ Aprobado
- **Given** la misma inmersión editada en dos dispositivos
- **When** se guarda en uno y después en el otro
- **Then** queda lo guardado en último lugar

### CA-11 · Ya eliminada — ✅ Aprobado
- **Given** una inmersión eliminada desde otro dispositivo mientras se editaba
- **When** se intenta guardar
- **Then** se avisa de que ya no existe y no vuelve a crearse

### CA-12 · La elimina el administrador — ✅ Aprobado
- **Given** una inmersión que el administrador elimina mientras su autor la edita
- **When** el autor intenta guardar
- **Then** se avisa de que ya no existe y no vuelve a crearse
