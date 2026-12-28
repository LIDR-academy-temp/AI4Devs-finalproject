# HU-22 — Adjuntar fotos

> Como **buceador**, quiero adjuntar hasta 5 fotos tal como salen de mi móvil o cámara para ilustrar la inmersión sin convertirlas.

**Épica:** [E2 — Registro de inmersiones](./README.md) · **PRD:** RF-16

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Hasta cinco — RF-16, RF-27
- **Given** un buceador registrando o editando una inmersión
- **When** adjunta entre 1 y 5 fotos de hasta 5 MB cada una
- **Then** se guardan y se ven en la ficha

### CA-2 · Foto de iPhone — RF-16, RNF-11 · *Fase 2*
- **Given** una foto en formato HEIC
- **When** el buceador la adjunta sin convertirla
- **Then** se admite y se ve en cualquiera de los navegadores soportados

### CA-3 · Justo en el límite — RF-16
- **Given** una foto de exactamente 5 MB
- **When** se adjunta
- **Then** se admite

### CA-4 · Sin fotos — RF-10
- **Given** un buceador que no adjunta ninguna
- **When** guarda
- **Then** la inmersión se crea igualmente

### CA-5 · Galería o cámara — ✅ Aprobado
- **Given** un buceador en el móvil
- **When** añade fotos
- **Then** puede elegir varias de su galería a la vez o hacer una en ese momento

### CA-6 · Orientación — ✅ Aprobado
- **Given** una foto hecha en vertical o en horizontal
- **When** se ve en la aplicación
- **Then** aparece con la orientación correcta

### CA-7 · Quitar una foto — RF-19
- **Given** una inmersión con fotos, guardada o no
- **When** el buceador quita una y guarda
- **Then** deja de verse y queda sitio para otra

### CA-8 · Orden y primera foto — RF-16, RF-45
- **Given** una inmersión con varias fotos
- **When** se ve o se comparte
- **Then** aparecen en el orden en que se añadieron, sin poder reordenarlas, y la primera es la de la vista previa

### CA-9 · Datos ocultos de la foto — RF-16
- **Given** una foto que lleva dentro dónde y con qué aparato se hizo
- **When** otra persona la ve o la obtiene desde la aplicación
- **Then** no puede conocer esos datos

### CA-10 · Privada — RNF-6
- **Given** las fotos de una inmersión privada
- **When** otra persona, administrador incluido, intenta verlas
- **Then** no puede

### CA-11 · Subida interrumpida — ✅ Aprobado
- **Given** un buceador cuya conexión se corta al subir fotos
- **When** intenta guardar
- **Then** se le avisa y puede reintentarlo sin perder lo escrito

### CA-12 · Una foto falla — RF-16
- **Given** una inmersión con varias fotos
- **When** una no se puede subir al guardar
- **Then** la inmersión se guarda con las demás, se indica cuál ha fallado y se puede volver a añadir editando

### CA-13 · Subida en curso — ✅ Aprobado
- **Given** un buceador guardando una inmersión con fotos
- **When** las fotos se están subiendo
- **Then** ve que la subida está en curso

### CA-14 · Texto alternativo — ✅ Aprobado
- **Given** una persona que usa un lector de pantalla
- **When** llega a una foto de una inmersión
- **Then** oye un texto automático que la identifica, como «Foto 1 de» seguido del título, sin que el autor haya tenido que escribirlo
