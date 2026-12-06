# RF-12. Quiero publicar un spot como mini web

- **Capacidad:** [Mini web](../specs/spec-mini-web.md)
- **Prioridad:** Must
- **Estado:** Pendiente

**Historia**

- **Como** persona que quiere compartir un spot, **quiero** publicarlo como mini web, **para** que alguien vea el recuerdo sin instalar DaSpot.

**Criterios de aceptación**

- Elegir título, fotos y vídeos (por defecto, todos) y ubicación (oculta por defecto, difuminada o exacta)
- la primera vez se confirma el email con un código
- fotos comprimidas (~0,5 MB) y vídeos a 720p sin GPS en los metadatos
- barra de progreso
- al terminar, enlace listo para compartir
- antes de subir, se comprueban el tamaño, el número de archivos y la duración de los vídeos

**Escenarios**

1. **Qué se publica.** CUANDO se publica un spot ENTONCES se eligen el título, las fotos y vídeos (por defecto, todos) y la ubicación (oculta por defecto, difuminada o exacta). — *Pendiente.*
2. **El email.** CUANDO se publica por primera vez ENTONCES se confirma el email con un código. — *Pendiente.*
3. **Sin GPS en los ficheros.** CUANDO se suben ENTONCES las fotos van comprimidas (unos 0,5 MB) y los vídeos a 720p, sin GPS en los metadatos, con una barra de progreso. — *Pendiente.*
4. **El enlace.** CUANDO termina ENTONCES el enlace está listo para compartir. — *Pendiente.*

## Tickets

- [DOC-BE-01](../tickets/doc-be-01-backend-de-mini-webs.md): Backend de mini webs · pendiente
