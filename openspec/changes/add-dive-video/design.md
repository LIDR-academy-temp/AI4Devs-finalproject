# Design

## Context

- Parte de `add-dive-records`: modelo `Dive`, validación con todos los errores a la vez, `DiveForm` y ficha.
- RF-17 exige que el reproductor no se cargue hasta pulsar. Eso descarta incrustar el `iframe` al abrir la ficha y también mostrar la miniatura oficial (`i.ytimg.com`, `vumbnail`…), que ya conectaría con la plataforma.
- Motivación y alcance: ver `proposal.md`. Comportamiento: ver `specs/dive-video/spec.md`.

## Goals / Non-Goals

**Goals:**
- Un único analizador de enlaces, probado, con el mismo comportamiento en el frontend y en el backend.
- Ninguna petición a terceros antes de la acción de la persona.

**Non-Goals:**
- Comprobar al guardar que el vídeo existe (oEmbed). Sería una petición a la plataforma desde el servidor y fallaría con los vídeos que no se pueden incrustar, que sí existen. El caso se trata al reproducir (§4).
- Miniaturas del vídeo.

## Decisions

### 1. Qué se guarda
- `Dive` gana `videoProvider` (enum `YOUTUBE | VIMEO`, opcional), `videoId` (`VarChar(32)`, opcional) y `videoHash` (`VarChar(32)`, opcional: el código de privacidad de los vídeos de Vimeo «no listados», del tipo `vimeo.com/123456/abcdef`).
- Una restricción `CHECK` exige que `videoProvider` y `videoId` vayan los dos o ninguno.
- No se guarda el enlace pegado: se guarda la forma normalizada, y la API devuelve `{ provider, id, hash, url }`, con `url` canónica para mostrarla en el formulario. Así no quedan parámetros de seguimiento como `si=` y el enlace del reproductor siempre es válido.

### 2. Analizador de enlaces
Es una función pura `parseVideoUrl(text) → { provider, id, hash? } | { error }`, con una copia idéntica en `backend/src/dives/video/` y `frontend/src/lib/video/`, siguiendo la pauta de validación duplicada de E1-a. Las dos se prueban con la **misma tabla de casos** en JSON, en `backend/test/fixtures/video-urls.json`, que la prueba del frontend lee con una ruta relativa.

| Entrada | Resultado |
|---|---|
| `youtube.com/watch?v=ID`, también con `www.`, `m.` y `music.`, y con otros parámetros (`t`, `si`, `list` junto a `v`) | YouTube `ID` |
| `youtu.be/ID` con o sin `?si=…&t=…` | YouTube `ID` |
| `youtube.com/shorts/ID`, `youtube.com/live/ID`, `youtube.com/embed/ID`, `youtube-nocookie.com/embed/ID` | YouTube `ID` |
| `vimeo.com/123456`, `vimeo.com/123456/abcdef`, `vimeo.com/channels/x/123456`, `vimeo.com/groups/x/videos/123456`, `player.vimeo.com/video/123456?h=abcdef` | Vimeo `123456` (con el código, si lo hay) |
| `youtube.com/@canal`, `/channel/…`, `/c/…`, `/user/…`, `/playlist?list=…`, portada; `vimeo.com/usuario`, `vimeo.com/channels/x`, portada | error `NOT_A_VIDEO` |
| cualquier otro dominio (incluidos los parecidos, como `youtube.com.evil.io`), o un texto que no es una dirección | error `UNSUPPORTED_PLATFORM` |

- El identificador de YouTube se valida con `^[A-Za-z0-9_-]{11}$`, el de Vimeo con `^\d{1,12}$` y el código de Vimeo con `^[0-9a-f]{6,20}$`.
- Se aceptan `http` y `https`, y la ausencia de protocolo (`youtu.be/ID`).
- El dominio se compara de forma **exacta** contra una lista, nunca por subcadenas.
- El momento de inicio (`t=`, `#t=`) se descarta (FA-70).
- En la validación de inmersiones, el campo `videoUrl` (texto o vacío) produce los códigos `UNSUPPORTED_PLATFORM` o `NOT_A_VIDEO`. Un texto vacío o solo con espacios quita el vídeo.

### 3. Reproductor diferido
- Componente `VideoPlayer` en la ficha, dentro de una caja con proporción 16:9.
- **Antes de pulsar**: un marcador hecho por ScubaLog, con un fondo neutro y el icono de reproducir, más el texto «Vídeo de YouTube. Al reproducirlo se conectará con YouTube». Es un `<button>` con nombre accesible «Reproducir el vídeo de YouTube». No hay ningún `<iframe>`, `<img>`, `<script>` ni `<link rel="preconnect">` hacia la plataforma.
- **Al pulsar**:
  - **YouTube**: se carga `https://www.youtube.com/iframe_api` y se crea un `YT.Player` sobre `youtube-nocookie.com` con `autoplay: 1`, `rel: 0` y `playsinline: 1`;
  - **Vimeo**: se carga `https://player.vimeo.com/api/player.js` y se crea un `Vimeo.Player` con `id`, `h` (el código) si lo hay, `autoplay: true` y `dnt: true`;
  - el `iframe` resultante tiene un `title` traducido y el foco pasa a él.
- **En la ficha completa de E3** (HU-35): la caja con proporción 16:9 y `width: 100%`; el `iframe` con `allow="fullscreen; autoplay; picture-in-picture"` (y `fs: 1` en YouTube); y `destroy()` del reproductor al desmontar el componente, para que deje de sonar al navegar a otra pantalla (HU-35 CA-6). Se muestra igual en la ficha propia y en la ajena (E4).
- **Alternativa descartada:** el `iframe` directo sin las API de JavaScript. Funciona, pero no permite detectar que el vídeo no está disponible y mostrar el aviso propio que pide HU-24 CA-8.

### 4. Vídeo no disponible
- **YouTube**: el evento `onError` con los códigos 2, 5, 100, 101 o 150 sustituye el reproductor por el aviso «No se puede reproducir este vídeo», con un enlace para abrirlo en YouTube.
- **Vimeo**: el evento `error`, o el rechazo de `ready()` (vídeo privado o con el incrustado prohibido), muestra el mismo aviso.
- Si la API de la plataforma no carga en 10 segundos (red o bloqueadores), se muestra el mismo aviso con «Reintentar».
- El aviso solo afecta a la caja del vídeo: el resto de la ficha no se vuelve a pintar.

### 5. Formulario
- En `DiveForm`, dentro de «Más datos»: el campo «Enlace de vídeo (YouTube o Vimeo)» (`type="url"`, `inputmode="url"`) con una ayuda.
- La validación se aplica al salir del campo y al guardar. Para editar se muestra la `url` canónica.
- Sustituir es escribir otro enlace, y quitar es vaciar el campo.

### 6. Pruebas
- **Tabla de casos compartida** con al menos 40 enlaces reales en sus distintas formas, válidas y no válidas (design §2). La usan Jest en el backend y Vitest en el frontend.
- **Jest (e2e)**: crear y editar con un enlace de YouTube, uno de Shorts, uno de Vimeo y uno de Vimeo no listado; quitarlo; los rechazos con su código; la `url` canónica sin `si=` en la respuesta; y la restricción `CHECK`.
- **Vitest**: el campo con sus errores en los dos idiomas, y `VideoPlayer`:
  - antes de pulsar no se crea ningún elemento hacia la plataforma (se recorre el DOM buscando `iframe`, `script` e `img` externos);
  - al pulsar se carga la API correcta (simulada);
  - los errores de cada plataforma y el tiempo agotado muestran el aviso sin afectar al resto.
- **Playwright**:
  - abrir una ficha con vídeo y comprobar con `page.on('request')` que **no hay ninguna petición** a `youtube.com`, `youtube-nocookie.com`, `ytimg.com`, `googlevideo.com` ni `vimeo.com` antes de pulsar;
  - al pulsar, el `iframe` aparece. En las pruebas, las peticiones a las plataformas se interceptan con `page.route` y se sirve una API simulada, para no depender de la red.
  - En todos los motores y tamaños. axe en la ficha con el marcador y con el aviso de no disponible.
- **A mano**: reproducir un vídeo real de YouTube, un Short y uno de Vimeo; un vídeo borrado y uno con el incrustado prohibido para ver el aviso; y la reproducción en el móvil con `playsinline`.

## Risks / Trade-offs

- [Las plataformas cambian sus formatos de enlace] → la tabla de casos se amplía y el analizador está en un único sitio por lado.
- [Que el frontend y el backend se desincronicen] → la misma tabla de casos prueba las dos copias.
- [Los bloqueadores de anuncios pueden impedir cargar las API de las plataformas] → el tiempo agotado muestra el aviso con «Reintentar» y el enlace para abrir el vídeo en su web.
- [`youtube-nocookie.com` sigue poniendo cookies al reproducir] → solo después de la acción de la persona, con el aviso previo de RF-17. El consentimiento formal queda en T-3.
- [Los Shorts verticales se ven con bandas en una caja 16:9] → aceptable en el MVP.

## Migration Plan

- Migración `add-dive-video`: tres columnas opcionales en `Dive` y la restricción `CHECK`. No toca datos existentes.
- Vuelta atrás: revertir la migración quita los enlaces de vídeo guardados.
