# HU-47 — Dar «me gusta»

> Como **buceador**, quiero dar "me gusta" a una inmersión de otro para valorarla.

**Épica:** [E5 — Interacción social](./README.md) · **PRD:** RF-37, RF-38, RF-40, RF-48

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Dar «me gusta» — RF-37
- **Given** la ficha de una inmersión pública de otro
- **When** el buceador da «me gusta»
- **Then** queda registrado como suyo

### CA-2 · El contador sube — RF-38
- **Given** una ficha con un número de «me gusta»
- **When** el buceador da el suyo
- **Then** el número aumenta en uno

### CA-3 · Uno por persona — RF-37
- **Given** una inmersión a la que el buceador ya ha dado «me gusta»
- **When** vuelve a la ficha
- **Then** no puede sumar un segundo

### CA-4 · Se recuerda — ✅ Aprobado
- **Given** un buceador que dio «me gusta»
- **When** abre la ficha otro día o desde otro dispositivo
- **Then** ve que ya lo ha dado

### CA-5 · No a las propias — RF-40
- **Given** la ficha de una inmersión suya
- **When** el buceador la mira
- **Then** no puede darle «me gusta»

### CA-6 · Desde la ficha — PRD §4.2
- **Given** un buceador en el feed
- **When** quiere dar «me gusta»
- **Then** tiene que abrir la ficha

### CA-7 · Pulsaciones seguidas — ✅ Aprobado
- **Given** un buceador que pulsa varias veces muy rápido
- **When** deja de pulsar
- **Then** queda el estado de su última pulsación, con un «me gusta» como máximo

### CA-8 · Fallo al darlo — ✅ Aprobado
- **Given** un buceador sin conexión
- **When** intenta dar «me gusta»
- **Then** se le avisa y el botón y el número vuelven a como estaban

### CA-9 · Ya no disponible — ✅ Aprobado
- **Given** una inmersión que deja de estar disponible mientras se ve su ficha
- **When** el buceador da «me gusta»
- **Then** ve que no está disponible y no se registra

### CA-10 · Sin aviso al autor — PRD §4.2
- **Given** un buceador que da «me gusta»
- **When** lo hace
- **Then** el autor no recibe ninguna notificación

### CA-11 · Perceptible sin color — RNF-10
- **Given** un buceador que usa el teclado o un lector de pantalla
- **When** llega al botón
- **Then** puede usarlo y sabe si ya ha dado «me gusta»

### CA-12 · El administrador también — RF-48
- **Given** un administrador en la ficha de una inmersión pública de otro
- **When** da «me gusta»
- **Then** cuenta como el de cualquier buceador
