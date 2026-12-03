# HU-57 — Vista previa para el visitante

> Como **visitante**, quiero ver una vista previa de la inmersión que me han compartido para decidir si me registro.

**Épica:** [E6 — Compartir](./README.md) · **PRD:** RF-46

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Ver la vista previa — RF-46
- **Given** una persona sin sesión con el enlace de una inmersión disponible
- **When** lo abre
- **Then** ve el título, la primera imagen y el país

### CA-2 · Invitación — RF-46
- **Given** un visitante en la vista previa
- **When** la mira
- **Then** se le invita a registrarse o iniciar sesión para ver la ficha completa

### CA-3 · Nada más — RF-46
- **Given** un visitante en la vista previa
- **When** la recorre
- **Then** no ve otros datos, otras fotos, el vídeo, el punto ni el autor

### CA-4 · Resto protegido — RF-7
- **Given** un visitante en la vista previa
- **When** intenta llegar a otro contenido
- **Then** se le pide iniciar sesión o registrarse

### CA-5 · Sin imagen — RF-46
- **Given** una inmersión sin fotos
- **When** el visitante abre el enlace
- **Then** ve el título, el país y una imagen genérica

### CA-6 · Idioma — RF-57
- **Given** un visitante con el navegador en un idioma
- **When** abre el enlace
- **Then** la página aparece en español o inglés según ese idioma, e inglés si no es ninguno

### CA-7 · Cambiar idioma — ✅ Aprobado
- **Given** un visitante en la vista previa
- **When** quiere leerla en el otro idioma
- **Then** puede cambiarlo

### CA-8 · Con sesión iniciada — ✅ Aprobado
- **Given** un buceador que ya tiene la sesión iniciada
- **When** abre el enlace
- **Then** ve directamente la ficha

### CA-9 · En el móvil — RNF-1
- **Given** una pantalla de 360 px de ancho
- **When** se abre la vista previa
- **Then** se ve sin desplazarse en horizontal

### CA-10 · Qué es ScubaLog — ✅ Aprobado
- **Given** un visitante que no conoce la aplicación
- **When** ve la vista previa
- **Then** encuentra una frase que explica qué es ScubaLog

### CA-11 · Fallo de carga — ✅ Aprobado
- **Given** una vista previa que no se puede cargar
- **When** el visitante abre el enlace
- **Then** ve un aviso y puede reintentarlo; no se le dice que la inmersión no está disponible
