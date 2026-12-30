# HU-69 — Cambiar el idioma y que se recuerde

> Como **buceador**, quiero cambiar el idioma y que se recuerde para no elegirlo cada vez.

**Épica:** [E8 — Idiomas](./README.md) · **PRD:** RF-56

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Cambiar — RF-56
- **Given** un buceador con sesión
- **When** elige el otro idioma
- **Then** la interfaz pasa a ese idioma

### CA-2 · Se recuerda — RF-56
- **Given** un buceador que cambió el idioma
- **When** vuelve a entrar otro día
- **Then** la aplicación sigue en el que eligió

### CA-3 · En otro dispositivo — RF-56
- **Given** un buceador que cambió el idioma
- **When** inicia sesión en otro dispositivo
- **Then** ve la aplicación en el que eligió

### CA-4 · Desde cualquier pantalla — ✅ Aprobado
- **Given** un buceador en cualquier pantalla
- **When** quiere cambiar el idioma
- **Then** tiene a mano la forma de hacerlo

### CA-5 · Cada idioma con su nombre — ✅ Aprobado
- **Given** una persona que no entiende el idioma actual
- **When** busca el cambio de idioma
- **Then** reconoce las opciones porque aparecen como «Español» e «English»

### CA-6 · Sin perder el sitio — ✅ Aprobado
- **Given** un buceador en una pantalla con filtros puestos
- **When** cambia el idioma
- **Then** sigue en la misma pantalla con los mismos filtros

### CA-7 · Formulario a medias — ✅ Aprobado
- **Given** un buceador rellenando un formulario
- **When** cambia el idioma
- **Then** no pierde lo que había escrito ni las imágenes que había elegido

### CA-8 · Al registrarse — RF-56
- **Given** un visitante que usa la aplicación en un idioma
- **When** se registra
- **Then** su cuenta queda con ese idioma

### CA-9 · Manda la cuenta — RF-56
- **Given** un buceador cuya cuenta está en un idioma distinto del que muestra la pantalla de entrada
- **When** inicia sesión
- **Then** ve la aplicación en el idioma de su cuenta

### CA-10 · Al cerrar sesión — ✅ Aprobado
- **Given** un buceador que cierra sesión
- **When** vuelve a la pantalla de entrada
- **Then** sigue en el idioma que estaba usando

### CA-11 · Lo escrito no cambia — RF-58
- **Given** un buceador que cambia el idioma
- **When** lee títulos y notas
- **Then** siguen como los escribió su autor

### CA-12 · Fallo al guardar — ✅ Aprobado
- **Given** un buceador sin conexión
- **When** intenta cambiar el idioma
- **Then** se le avisa si el cambio no se va a recordar

### CA-13 · Accesible — RNF-10
- **Given** una persona que usa el teclado o un lector de pantalla
- **When** cambia el idioma
- **Then** puede hacerlo y sabe cuál está elegido

### CA-14 · Sesión abierta en otro dispositivo — ✅ Aprobado
- **Given** un buceador con sesión abierta en dos dispositivos
- **When** cambia el idioma en uno
- **Then** en el otro se aplica la siguiente vez que carga una pantalla, sin interrumpir lo que esté haciendo
