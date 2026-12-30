# Proposal

> **Fase 2.** Este cambio está aplazado a después del MVP (§4.3 del PRD). No se implementa hasta que el MVP esté terminado.

## Why

Muchos buceadores graban sus inmersiones y las suben a YouTube o Vimeo. Este cambio permite enlazar ese vídeo y verlo dentro de la ficha, sin que ScubaLog tenga que almacenar vídeos y sin conectar con la plataforma hasta que la persona decide reproducirlo. Es el tercer y último bloque de la épica **E2 — Registro de inmersiones**.

**Cubre:** épica E2, historias **HU-24** y **HU-35**, y requisito **RF-17**, con la parte del vídeo de **RF-27**. Completa el flujo de éxito **C-2** (crear una inmersión con un enlace de vídeo y verla en la ficha).

**Depende de** `add-dive-records` (inmersiones y formulario) y `add-my-dives` (ficha completa), y se implementa después de los cambios del MVP. La ficha de una inmersión ajena (`add-dive-discovery`) también muestra el vídeo.

## What Changes

- **Un enlace de vídeo opcional** por inmersión, al crearla o al editarla. Se puede sustituir por otro o quitar.
- **Solo YouTube y Vimeo**:
  - se aceptan los enlaces que da el botón de compartir de cada plataforma, incluidos los cortos (`youtu.be`) y los Shorts;
  - se rechazan, con su motivo, los de otras plataformas y los que no son de un vídeo (canales, listas, portadas);
  - se comprueba también en el servidor.
- **Reproductor dentro de la ficha que no se carga hasta pulsarlo**:
  - antes de pulsar se muestra un marcador propio, sin imágenes ni código de la plataforma, con un aviso de que al reproducir se conectará con YouTube o Vimeo;
  - al pulsar se carga el reproductor y empieza el vídeo. No hay reproducción automática al abrir la ficha;
  - se ajusta al ancho del móvil, permite la pantalla completa y deja de sonar al salir de la ficha (HU-35).
- **Vídeo no disponible**: si al reproducir el vídeo resulta borrado, privado o sin permiso para verse fuera de su plataforma, se avisa y el resto de la ficha se ve con normalidad.
- **Al eliminar la inmersión**, el enlace desaparece con ella. El vídeo sigue en su plataforma.

## Capabilities

### New Capabilities
- `dive-video`: el enlace de vídeo de una inmersión, qué enlaces se admiten y el reproductor diferido de la ficha.

### Modified Capabilities
- Ninguna en `openspec/specs/`. El campo en el formulario y el reproductor en la ficha amplían `dive-records`, aún sin archivar: se especifican en `dive-video`. El vídeo en la ficha completa amplía `dive-detail` (`add-my-dives`).

## Impact

- **Backend**: dos columnas nuevas en `Dive`, la plataforma y el identificador del vídeo, con su validación y normalización en la creación y la edición.
- **Frontend**: el campo del enlace en `DiveForm` y un componente de reproductor diferido en la ficha. Textos en los dos idiomas. No hay dependencias nuevas: las API de reproductor de YouTube y Vimeo se cargan desde la plataforma, solo después de pulsar.
- **Externo**: ninguno. No hace falta clave de API.

## Fuera de este cambio

- **Empezar el vídeo en el momento que indica el enlace** (FA-70): fuera del MVP. Si el enlace lo indica, se ignora.
- La **vista previa compartida** (E6) no muestra vídeo.
- **Subir vídeos a ScubaLog**: fuera del MVP.
- **Consentimiento de cookies** de YouTube y Vimeo (T-3): antes de publicar. El reproductor diferido ya evita conectar sin una acción de la persona.
