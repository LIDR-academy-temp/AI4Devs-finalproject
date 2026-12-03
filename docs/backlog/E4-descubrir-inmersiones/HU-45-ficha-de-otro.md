# HU-45 — Ficha de una inmersión de otro

> Como **buceador**, quiero abrir la ficha de una inmersión de otro desde el feed, la búsqueda o el mapa para ver sus detalles.

**Épica:** [E4 — Descubrir inmersiones](./README.md) · **PRD:** RF-27, RF-34, RF-35, RF-43

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Desde dónde — RF-34, RF-35
- **Given** un buceador en el feed, en la lista de un usuario o en el mapa
- **When** pulsa una inmersión pública de otro
- **Then** se abre su ficha

### CA-2 · Qué se ve — RF-27
- **Given** la ficha de una inmersión pública de otro
- **When** se abre
- **Then** se ven sus datos rellenados, el país, las imágenes, el vídeo si lo hay y el número de «me gusta»

### CA-3 · Opcionales visibles — ✅ Aprobado (HU-21 CA-6)
- **Given** una inmersión pública con hora, centro, compañero y notas
- **When** otro buceador abre su ficha
- **Then** los ve

### CA-4 · Autor — ✅ Aprobado
- **Given** la ficha de una inmersión de otro
- **When** se abre
- **Then** se ve el nombre visible y el nombre de usuario de su autor

### CA-5 · Fotos sin datos ocultos — RF-16
- **Given** unas fotos que llevan dentro dónde y con qué aparato se hicieron
- **When** otro buceador las ve
- **Then** no puede conocer esos datos

### CA-6 · Vídeo — RF-17
- **Given** una ficha ajena con vídeo
- **When** el buceador no lo ha pulsado
- **Then** el reproductor de la plataforma no se carga

### CA-7 · Sin editar ni eliminar — RF-21
- **Given** la ficha de una inmersión de otro
- **When** se abre
- **Then** no hay opciones para editarla ni eliminarla

### CA-8 · Me gusta y favorita — RF-37, RF-39
- **Given** la ficha de una inmersión pública de otro
- **When** se abre
- **Then** se puede dar «me gusta» y guardarla como favorita

### CA-9 · Ha dejado de estar disponible — ✅ Aprobado
- **Given** una inmersión que ha pasado a privada, se ha eliminado, se ha ocultado o cuyo autor está bloqueado
- **When** el buceador intenta abrirla
- **Then** ve que la inmersión no está disponible

### CA-10 · Volver — ✅ Aprobado
- **Given** un buceador que abrió la ficha desde el feed, una lista o el mapa
- **When** vuelve atrás
- **Then** regresa a donde estaba, con sus filtros

### CA-11 · Sin compartir — RF-43
- **Given** la ficha de una inmersión de otro
- **When** se abre
- **Then** no se ofrece compartirla

### CA-12 · El punto en el mapa — ✅ Aprobado
- **Given** una inmersión pública de otro
- **When** se abre su ficha
- **Then** se ve su punto en un mapa

### CA-13 · Ampliar las fotos — ✅ Aprobado
- **Given** la ficha de otro con fotos
- **When** el buceador pulsa una
- **Then** la ve ampliada y completa, sin deformarse, puede pasar a las demás deslizando, con los controles o con el teclado, y puede cerrarla

### CA-14 · Formato según idioma — ✅ Aprobado
- **Given** un buceador con la aplicación en español o en inglés
- **When** lee la fecha y las cifras en la ficha de otro
- **Then** tienen el formato propio de ese idioma
