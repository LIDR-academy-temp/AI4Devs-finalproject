# HU-68 — Interfaz en español o inglés

> Como **buceador**, quiero usar toda la interfaz en español o en inglés para entender la aplicación.

**Épica:** [E8 — Idiomas](./README.md) · **PRD:** RF-55

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Dos idiomas — RF-55
- **Given** un buceador con la aplicación en español o en inglés
- **When** recorre cualquier pantalla
- **Then** los textos de la interfaz aparecen en ese idioma

### CA-2 · Nada sin traducir — RF-55, RNF-12
- **Given** cualquier pantalla en cualquiera de los dos idiomas
- **When** se revisa
- **Then** no hay textos de interfaz en el otro idioma ni sin traducir

### CA-3 · Avisos y errores — RF-55, RNF-12
- **Given** un buceador con la aplicación en español o en inglés
- **When** ve un aviso, un error o una confirmación
- **Then** lo lee en ese idioma

### CA-4 · También la administración — RF-55
- **Given** un administrador con la aplicación en español o en inglés
- **When** usa las pantallas de administración
- **Then** las ve en ese idioma

### CA-5 · Países — ✅ Aprobado (HU-18 CA-7)
- **Given** un buceador con la aplicación en español o en inglés
- **When** ve un país
- **Then** su nombre aparece en ese idioma

### CA-6 · Fechas y cifras — ✅ Aprobado (HU-33 CA-6)
- **Given** un buceador con la aplicación en español o en inglés
- **When** lee una fecha o una cifra
- **Then** tiene el formato propio de ese idioma

### CA-7 · Tipos de gas — ✅ Aprobado
- **Given** un buceador con la aplicación en español o en inglés
- **When** ve el tipo de gas
- **Then** «Aire» se muestra traducido, y «Nitrox» y «Trimix» se escriben igual en los dos

### CA-8 · Mismas unidades — PRD §4.2
- **Given** un buceador que cambia de idioma
- **When** consulta profundidades y duraciones
- **Then** siguen en metros y minutos

### CA-9 · Mapas — RF-55
- **Given** un buceador con la aplicación en español o en inglés
- **When** usa un mapa o busca un lugar
- **Then** los controles, los nombres del mapa y los resultados aparecen en ese idioma cuando el servicio de mapas los ofrece

### CA-10 · Servicios de terceros — ✅ Aprobado
- **Given** un buceador que usa el reproductor de vídeo, Google, WhatsApp o Facebook
- **When** ve textos de ese servicio
- **Then** pueden aparecer en el idioma que decida el servicio

### CA-11 · Correo en inglés — RF-6
- **Given** un buceador que usa la aplicación en español
- **When** recibe el correo para recuperar su contraseña
- **Then** está en inglés

### CA-12 · Título de la pestaña — ✅ Aprobado
- **Given** un buceador con la aplicación en español o en inglés
- **When** mira el título de la pestaña del navegador
- **Then** está en ese idioma, salvo lo que haya escrito un usuario

### CA-13 · Lectores de pantalla — RNF-10, RNF-12
- **Given** una persona que usa un lector de pantalla
- **When** recorre la aplicación
- **Then** las etiquetas y descripciones de la interfaz están en el idioma elegido y se leen con la pronunciación de ese idioma

### CA-14 · Cabe en la pantalla — RNF-1
- **Given** una pantalla de 360 px de ancho
- **When** se usa la aplicación en cualquiera de los dos idiomas
- **Then** ningún texto queda cortado ni obliga a desplazarse en horizontal

### CA-15 · Ventanas del dispositivo — ✅ Aprobado
- **Given** un buceador que abre una ventana propia del dispositivo, como la de elegir un fichero
- **When** la ve
- **Then** puede aparecer en el idioma del dispositivo, pero los botones y textos de ScubaLog están en el idioma elegido

### CA-16 · Imágenes de la aplicación — ✅ Aprobado
- **Given** una imagen propia de ScubaLog, como la genérica de la vista previa
- **When** se muestra en cualquiera de los dos idiomas
- **Then** no lleva texto escrito en un solo idioma
