# HU-24 — Enlace de vídeo

> Como **buceador**, quiero añadir un enlace de YouTube o Vimeo para incluir el vídeo de la inmersión.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-17

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · YouTube o Vimeo — RF-17
- **Given** un buceador registrando o editando una inmersión
- **When** añade un enlace de un vídeo de YouTube o Vimeo y guarda
- **Then** el vídeo se reproduce dentro de la ficha

### CA-2 · Otra plataforma — RF-17
- **Given** un enlace de otra plataforma
- **When** el buceador intenta añadirlo
- **Then** se rechaza y se explica que solo valen YouTube y Vimeo

### CA-3 · Un solo vídeo — RF-17
- **Given** una inmersión con un enlace
- **When** el buceador quiere añadir otro
- **Then** no puede tener más de uno; puede sustituirlo

### CA-4 · Opcional — RF-10, RF-27
- **Given** un buceador sin vídeo
- **When** guarda
- **Then** la inmersión se crea y la ficha no muestra reproductor

### CA-5 · Cambiar o quitar — RF-19
- **Given** una inmersión con vídeo
- **When** el buceador cambia o borra el enlace y guarda
- **Then** la ficha lo refleja

### CA-6 · Formas del enlace — ✅ Aprobado
- **Given** el enlace que da el botón de compartir de YouTube o Vimeo, incluidos los cortos y los Shorts
- **When** se pega
- **Then** se admite

### CA-7 · No es un vídeo — ✅ Aprobado
- **Given** un enlace a un canal, una lista o la portada de la plataforma
- **When** se intenta añadir
- **Then** se rechaza y se pide el enlace de un vídeo

### CA-8 · Vídeo no disponible — ✅ Aprobado
- **Given** una inmersión cuyo vídeo se ha borrado, es privado o no permite verse fuera de su plataforma
- **When** se pulsa para reproducirlo desde la ficha
- **Then** se avisa de que no se puede reproducir y el resto de la ficha se ve con normalidad

### CA-9 · Sin reproducción automática — ✅ Aprobado
- **Given** una ficha con vídeo
- **When** se abre
- **Then** el vídeo no empieza hasta que se pulsa

### CA-10 · Sin conexión hasta pulsar — RF-17
- **Given** una ficha con vídeo
- **When** la persona que la ve no ha pulsado el vídeo
- **Then** el reproductor de YouTube o Vimeo no se carga, y se avisa de que al reproducirlo se conectará con esa plataforma
