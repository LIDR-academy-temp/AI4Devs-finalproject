# HU-70 — Idioma en la primera visita

> Como **visitante**, quiero que la primera visita use el idioma de mi navegador, o inglés si no está disponible, para entenderla desde el principio.

**Épica:** [E8 — Idiomas](./README.md) · **PRD:** RF-57, RF-56

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Navegador en español — RF-57
- **Given** una persona en su primera visita con el navegador en español
- **When** abre la aplicación
- **Then** la ve en español

### CA-2 · Navegador en inglés — RF-57
- **Given** una persona en su primera visita con el navegador en inglés
- **When** abre la aplicación
- **Then** la ve en inglés

### CA-3 · Otro idioma — RF-57
- **Given** un navegador que no está en español ni en inglés
- **When** se abre la aplicación por primera vez
- **Then** se muestra en inglés

### CA-4 · Variantes regionales — ✅ Aprobado
- **Given** un navegador en una variante, como español de México o inglés británico
- **When** se abre la aplicación
- **Then** se usa el español o el inglés correspondiente

### CA-5 · Varios idiomas preferidos — RF-57
- **Given** un navegador con varios idiomas en orden de preferencia, como catalán y después español
- **When** se abre la aplicación
- **Then** se usa el primero de la lista que sea español o inglés; si no hay ninguno, inglés

### CA-6 · Sin idioma declarado — RF-57
- **Given** un navegador que no indica ningún idioma
- **When** se abre la aplicación
- **Then** se muestra en inglés

### CA-7 · Sea cual sea la entrada — RF-57
- **Given** una persona en su primera visita
- **When** entra por el inicio de sesión, el registro, la recuperación de contraseña o un enlace compartido
- **Then** el idioma se elige igual

### CA-8 · Cambiar antes de registrarse — RF-56
- **Given** un visitante en cualquier pantalla sin sesión
- **When** quiere leerla en el otro idioma
- **Then** puede cambiarlo

### CA-9 · Se recuerda en el dispositivo — RF-56
- **Given** un visitante que cambió el idioma
- **When** vuelve otro día sin iniciar sesión en el mismo navegador
- **Then** ve el que eligió

### CA-10 · Sin preguntar — ✅ Aprobado
- **Given** una persona en su primera visita
- **When** abre la aplicación
- **Then** la ve directamente, sin tener que elegir idioma antes

### CA-11 · No se puede recordar — ✅ Aprobado
- **Given** un visitante con un navegador que no permite recordar la elección, como en modo privado
- **When** cambia el idioma
- **Then** se mantiene mientras dura la visita y la aplicación funciona con normalidad
