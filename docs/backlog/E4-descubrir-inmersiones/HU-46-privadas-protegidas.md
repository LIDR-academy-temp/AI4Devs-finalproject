# HU-46 — Mis privadas no se ven

> Como **buceador**, quiero que mis inmersiones privadas no aparezcan ni se puedan abrir desde otras cuentas para proteger mi privacidad.

**Épica:** [E4 — Descubrir inmersiones](./README.md) · **PRD:** RF-36, RF-31

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Ni en el feed — RF-36
- **Given** una inmersión privada
- **When** otro buceador abre el feed
- **Then** no aparece

### CA-2 · Ni en la búsqueda — RF-36
- **Given** una inmersión privada
- **When** otro abre la lista de su autor
- **Then** no aparece

### CA-3 · Ni en el mapa — RF-36
- **Given** una inmersión privada
- **When** otro abre el mapa público
- **Then** no aparece

### CA-4 · Ni su ficha — RF-36
- **Given** una inmersión privada
- **When** otro buceador intenta abrirla
- **Then** no puede

### CA-5 · Con enlace directo — RNF-6
- **Given** alguien que tiene la dirección de una inmersión privada
- **When** la abre desde otra cuenta
- **Then** no ve su contenido

### CA-6 · Tampoco el administrador — RNF-6, RF-52
- **Given** una inmersión privada
- **When** un administrador intenta verla
- **Then** no puede

### CA-7 · Tampoco sin sesión — RF-47
- **Given** una persona sin sesión con el enlace de una inmersión privada
- **When** lo abre
- **Then** ve que no está disponible, sin título, foto ni país

### CA-8 · Las fotos tampoco — RNF-6
- **Given** las fotos de una inmersión privada
- **When** otra persona intenta verlas
- **Then** no puede

### CA-9 · Como si no existiera — ✅ Aprobado (HU-29 CA-4)
- **Given** una inmersión privada ajena
- **When** un buceador intenta acceder
- **Then** ve lo mismo que si no existiera

### CA-10 · Efecto inmediato — ✅ Aprobado
- **Given** una inmersión que acaba de pasar a privada
- **When** otro buceador hace su siguiente acción sobre ella
- **Then** ya no puede verla

### CA-11 · Sin rastro indirecto — RF-31, RF-36
- **Given** un país en el que solo hay inmersiones privadas de otros
- **When** un buceador mira el filtro de países
- **Then** esas inmersiones no hacen que el país aparezca
