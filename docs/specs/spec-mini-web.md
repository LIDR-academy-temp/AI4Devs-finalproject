# Mini web

- **Capacidad:** Mini web

Publicar un spot como mini web, gestionar lo publicado y verlo sin instalar nada.

Parte del [PRD](../prd.md), que manda (ADR-0119): si el código no cumple lo de aquí, se corrige el código; si se decide algo que lo contradice, primero se cambia aquí y después el código. Lo que vale para toda la app (privacidad, permisos, rendimiento, modelo de datos, arquitectura) está en el PRD.

- **Código:** aún no hay.
- **Pruebas:** aún no hay.
- **ADR:** ninguno.

## Qué es

- **Publicar un spot como mini web:** título, fotos y vídeos elegidos y ubicación oculta, difuminada o exacta; la app genera un enlace para compartir.
- **Gestionar publicaciones:** copiar el enlace, ver las visitas y retirar la mini web cuando se quiera.

## Requisitos

- [RF-12](../requisitos/rf-12-publicar-una-mini-web.md): Quiero publicar un spot como mini web · Must · Pendiente
- [RF-13](../requisitos/rf-13-gestionar-lo-publicado.md): Quiero gestionar lo que he publicado · Must · Pendiente
- [RF-14](../requisitos/rf-14-ver-la-mini-web-sin-instalar.md): Quien recibe el enlace quiere verlo sin instalar nada · Must · Pendiente
- [RF-15](../requisitos/rf-15-subida-que-no-se-pierde.md): Quiero que la subida no se pierda · Should · Pendiente

## Cómo se publica

**Publicar un spot**

1. Abrir la ficha del spot y tocar "Publicar".
2. Poner título (se propone el nombre del spot y la fecha) y elegir fotos y vídeos; por defecto, todos.
3. Elegir cómo se ve la ubicación: oculta (por defecto), difuminada o exacta.
4. La primera vez, confirmar el email con el código que llega por correo.
5. La app comprime y sube los archivos con una barra de progreso.
6. Enlace listo para compartir por WhatsApp o donde se quiera.

