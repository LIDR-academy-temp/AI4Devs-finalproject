# HU-10 — Contenido solo con sesión

> Como **buceador**, quiero que el contenido solo se vea con sesión iniciada para que mis inmersiones no estén abiertas a cualquiera.

**Épica:** [E1 — Cuenta y acceso](./README.md) · **PRD:** RF-7

**Origen:** cada criterio cita su requisito o va marcado ✅ Aprobado (propuesta revisada y aceptada). No quedan propuestas pendientes en esta historia.

## Criterios de aceptación

### CA-1 · Visitante — RF-7
- **Given** un visitante sin sesión
- **When** intenta abrir el feed, un mapa, una ficha o un perfil
- **Then** no ve el contenido y se le pide iniciar sesión o registrarse

### CA-2 · Vista previa compartida — RF-46
- **Given** una inmersión pública compartida y disponible
- **When** un visitante abre su enlace
- **Then** ve el título, la primera imagen y el país, con una invitación a registrarse

### CA-3 · Volver al destino — ✅ Aprobado
- **Given** un visitante que intentó abrir una pantalla
- **When** inicia sesión
- **Then** llega a esa pantalla

### CA-4 · Sesión caducada — RF-5, RF-7
- **Given** un buceador cuya sesión ha caducado
- **When** intenta ver contenido
- **Then** se le pide iniciar sesión de nuevo

### CA-5 · Privadas ajenas — RF-36, RNF-6
- **Given** un buceador con sesión
- **When** abre el enlace directo a una inmersión privada de otro
- **Then** no puede verla

### CA-6 · Fotos privadas — RNF-6
- **Given** el enlace directo a una foto de una inmersión privada
- **When** lo abre alguien que no es su autor
- **Then** no ve la foto

### CA-7 · Dirección que no existe — ✅ Aprobado
- **Given** un buceador con sesión
- **When** abre una dirección de la aplicación que no existe
- **Then** ve un aviso de «página no encontrada» con un enlace al inicio

### CA-8 · Buscadores — ✅ Aprobado
- **Given** la vista previa pública de una inmersión compartida
- **When** alguien busca en un buscador de internet
- **Then** la vista previa no aparece entre los resultados, y sigue mostrándose al compartirla en WhatsApp o Facebook
