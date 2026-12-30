# HU-56 — Vista previa en el mensaje

> Como **buceador**, quiero que el enlace compartido muestre título, primera foto y país en el mensaje para que invite a abrirlo.

**Épica:** [E6 — Compartir](./README.md) · **PRD:** RF-45

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Qué muestra — RF-45
- **Given** un enlace de una inmersión pública con fotos
- **When** se publica en WhatsApp o Facebook
- **Then** la vista previa muestra el título, la primera imagen y el país

### CA-2 · Sin imagen propia — RF-45
- **Given** una inmersión sin fotos
- **When** se publica el enlace
- **Then** la vista previa muestra el título y el país, con una imagen genérica de ScubaLog

### CA-3 · Nada más — RF-46
- **Given** una vista previa
- **When** alguien la ve
- **Then** no incluye notas, compañero, punto del mapa, otras fotos ni quién es el autor

### CA-4 · Foto sin datos ocultos — RF-16
- **Given** una primera foto que lleva dentro dónde y con qué aparato se hizo
- **When** aparece en la vista previa
- **Then** no permite conocer esos datos

### CA-5 · Título tal como se escribió — RF-58
- **Given** una inmersión con título en cualquier idioma
- **When** se ve la vista previa
- **Then** el título aparece sin traducir

### CA-6 · Idioma del país — RF-45
- **Given** un autor que comparte con la aplicación en español o en inglés
- **When** se genera la vista previa
- **Then** el país aparece en el idioma del autor

### CA-7 · Después de editar — ✅ Aprobado
- **Given** una inmersión cuyo título o primera foto cambia
- **When** se vuelve a compartir
- **Then** la vista previa nueva refleja el cambio, aunque los mensajes ya enviados pueden conservar la anterior

### CA-8 · Mensajes ya enviados — ✅ Aprobado
- **Given** una inmersión compartida que deja de estar disponible
- **When** alguien mira un mensaje antiguo
- **Then** su vista previa puede seguir visible en WhatsApp o Facebook, pero el enlace ya no muestra la inmersión

### CA-9 · Aviso al compartir — ✅ Aprobado
- **Given** un buceador en la ficha de una inmersión suya pública
- **When** ve las opciones de compartir
- **Then** un texto breve junto a ellas, siempre visible y sin ventana de confirmación, le indica que el título, la primera foto y el país se verán sin tener cuenta

### CA-10 · Cualquier foto admitida — ✅ Aprobado
- **Given** una inmersión cuya primera foto está en cualquiera de los formatos y tamaños admitidos
- **When** se publica el enlace en WhatsApp o Facebook
- **Then** la vista previa muestra esa imagen

### CA-11 · Procede de ScubaLog — ✅ Aprobado
- **Given** una persona que recibe un enlace compartido
- **When** ve su vista previa
- **Then** puede saber que es de ScubaLog
