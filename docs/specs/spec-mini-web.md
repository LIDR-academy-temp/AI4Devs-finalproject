# Mini web

- **Capacidad:** Mini web
- **RF:** RF-12–RF-15
- **Historias:** —
- **Tickets:** DOC-BE-01

Publicar un spot como mini web, gestionar lo publicado y verlo sin instalar nada.

Parte del [PRD](../prd.md), que manda (ADR-0119): si el código no cumple lo de aquí, se corrige el código; si se decide algo que lo contradice, primero se cambia aquí y después el código. Lo que vale para toda la app (privacidad, permisos, rendimiento, modelo de datos, arquitectura) está en el PRD.

- **Código:** aún no hay.
- **Pruebas:** aún no hay.
- **ADR:** ninguno.

## Qué es

- **Publicar un spot como mini web:** título, fotos y vídeos elegidos y ubicación oculta, difuminada o exacta; la app genera un enlace para compartir.
- **Gestionar publicaciones:** copiar el enlace, ver las visitas y retirar la mini web cuando se quiera.

## RF-12. Quiero publicar un spot como mini web

- **Prioridad:** Must
- **Estado:** Pendiente

**Criterios de aceptación**

- Elegir título, fotos y vídeos (por defecto, todos) y ubicación (oculta por defecto, difuminada o exacta)
- la primera vez se confirma el email con un código
- fotos comprimidas (~0,5 MB) y vídeos a 720p sin GPS en los metadatos
- barra de progreso
- al terminar, enlace listo para compartir

**Escenarios**

1. **Qué se publica.** CUANDO se publica un spot ENTONCES se eligen el título, las fotos y vídeos (por defecto, todos) y la ubicación (oculta por defecto, difuminada o exacta). — *Pendiente.*
2. **El email.** CUANDO se publica por primera vez ENTONCES se confirma el email con un código. — *Pendiente.*
3. **Sin GPS en los ficheros.** CUANDO se suben ENTONCES las fotos van comprimidas (unos 0,5 MB) y los vídeos a 720p, sin GPS en los metadatos, con una barra de progreso. — *Pendiente.*
4. **El enlace.** CUANDO termina ENTONCES el enlace está listo para compartir. — *Pendiente.*

## RF-13. Quiero gestionar lo que he publicado

- **Prioridad:** Must
- **Estado:** Pendiente

**Criterios de aceptación**

- Lista de mini webs con sus visitas
- copiar el enlace
- retirar la mini web, lo que borra sus archivos de R2

**Escenarios**

1. **La lista.** CUANDO se abre lo publicado ENTONCES salen las mini webs con sus visitas y se puede copiar el enlace de cada una. — *Pendiente.*
2. **Retirar.** CUANDO se retira una mini web ENTONCES se borran sus archivos de R2 y el enlace deja de funcionar. — *Pendiente.*

## RF-14. Quien recibe el enlace quiere verlo sin instalar nada

- **Prioridad:** Must
- **Estado:** Pendiente

**Criterios de aceptación**

- Web adaptada al móvil con título, fecha, galería y vídeos
- no indexada en buscadores
- botón para denunciar contenido
- enlace "Crea el tuyo con DaSpot"

**Escenarios**

1. **Verlo sin instalar nada.** CUANDO alguien abre el enlace en el móvil ENTONCES ve el título, la fecha, la galería y los vídeos, sin instalar nada, y un enlace «Crea el tuyo con DaSpot». — *Pendiente.*
2. **Fuera de los buscadores.** CUANDO un buscador llega a la mini web ENTONCES no la indexa. — *Pendiente.*
3. **Denunciar.** CUANDO quien la ve toca el botón de denunciar ENTONCES se avisa del contenido. — *Pendiente.*

## RF-15. Quiero que la subida no se pierda

- **Prioridad:** Should
- **Estado:** Pendiente

**Criterios de aceptación**

- Si se corta la red, se reanuda archivo a archivo
- en Android la app avisa de mantenerla abierta hasta terminar

**Escenarios**

1. **Se corta la red.** CUANDO se corta la red durante la subida ENTONCES, al volver, sigue archivo a archivo sin repetir lo ya subido. — *Pendiente.*
2. **Android.** CUANDO se sube en Android ENTONCES la app avisa de mantenerla abierta hasta terminar. — *Pendiente.*

## Cómo se publica

**Publicar un spot**

1. Abrir la ficha del spot y tocar "Publicar".
2. Poner título (se propone el nombre del spot y la fecha) y elegir fotos y vídeos; por defecto, todos.
3. Elegir cómo se ve la ubicación: oculta (por defecto), difuminada o exacta.
4. La primera vez, confirmar el email con el código que llega por correo.
5. La app comprime y sube los archivos con una barra de progreso.
6. Enlace listo para compartir por WhatsApp o donde se quiera.
