# Design

## Context

- Parte de E1:
  - `proxy.ts`, que redirige a `/login?next=…` las rutas protegidas sin cookie;
  - el layout de `(app)`, que valida la sesión con `GET /api/auth/me`;
  - el destino `next` validado, que se conserva al pasar de `/login` a `/register` y en el flujo de Google (`/api/auth/google/start?next=…`);
  - la cookie `NEXT_LOCALE`, y el inglés por defecto sin ella (base técnica);
  - `COOKIE_SECRET` y `APP_ORIGIN`.
- Parte de E2-b: las rutas de fotos son `@Public()` y `DiveAccessPolicy` decide quién ve cada foto. Hay versiones `display` (2048 px) y `thumb` (640 px) sin metadatos, y la primera foto es la de menor `position`.
- Parte de E4 y E5: `visibility.ts` (`canViewDive` y `visibleToOthersWhere`), y la ficha en modo autor y en modo ajeno con «Volver» según `from`.
- Los `id` de las inmersiones son UUID, así que sus direcciones no se pueden adivinar ni recorrer.
- Motivación y alcance: ver `proposal.md`. Comportamiento: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- **Una única dirección** por inmersión, que sirva para compartir, para la vista previa sin sesión y para la ficha con sesión.
- Que la vista previa no pueda filtrar nada más que título, primera foto y país, porque el servidor solo devuelve eso.
- Que «disponible sin sesión» y «se puede compartir» sean dos funciones de `visibility.ts`, para que E7 añada la moderación y el bloqueo en un solo sitio.

**Non-Goals:**
- Los SDK de Facebook o WhatsApp, el inicio de sesión con Facebook o la publicación automática.
- Medir las veces que se comparte (E9).

## Decisions

### 1. Una dirección por inmersión
- **El enlace compartido es la dirección de la ficha**: `{APP_ORIGIN}/dives/{id}?share={locale}&v={version}`.
  - `share` es el idioma del autor al compartir (`es` o `en`), y marca que se llega por un enlace compartido. Solo se usa para las etiquetas del mensaje y para «Volver» (§6).
  - `v` es un resumen corto (8 caracteres de SHA-256) del título, el `id` de la primera foto y el país. Si cambia alguno, cambia la dirección, y WhatsApp y Facebook leen la vista previa de nuevo en lugar de usar la que tienen guardada (HU-56 CA-7). La página ignora su valor.
- La página `/dives/[id]` **sale del grupo `(app)`** a un grupo `(shared)` cuyo layout no redirige sin sesión. La página llama en el servidor a `GET /api/auth/me`:
  - **con sesión**: pinta la ficha de E3, E4 y E5 dentro de la estructura de la aplicación, con su cabecera (HU-57 CA-8). El autor ve la suya aunque sea privada (HU-59 CA-10);
  - **sin sesión**: pinta la vista previa (§4).
- `proxy.ts` trata como pública **solo** la ruta `/dives/{uuid}` exacta. `/dives`, `/dives/new`, `/dives/map` y `/dives/{id}/edit` siguen protegidas.
- **Alternativa descartada:** una dirección aparte (`/s/{id}`) para compartir. Obliga a redirigir según haya o no sesión, y con ella habría dos direcciones de la misma inmersión.

### 2. Disponibilidad sin sesión y comprobación de compartir
- `visibility.ts` añade:
  - `isPubliclyAvailable(dive)`, que es `dive.visibility === 'PUBLIC'`. E7 añadirá «no oculta» y «autor no bloqueado»;
  - `canShare(viewer, dive)`, que es `dive.authorId === viewer.id && isPubliclyAvailable(dive)`.
- `DiveAccessPolicy.canView` para alguien **sin sesión**: solo la foto de menor `position` de una inmersión con `isPubliclyAvailable`. El resto da el 404 idéntico de E2-b (HU-57 CA-4, HU-59 CA-8). Las respuestas a quien no tiene sesión llevan `Cache-Control: private, no-cache`, igual que las demás fotos.
- Una inmersión de un autor que se ha dado de baja ya no existe (E1-c), así que da el 404 de una inexistente.

### 3. API
| Ruta | Sesión | Respuesta |
|---|---|---|
| `POST /api/dives/:id/share` `{ network: 'whatsapp' \| 'facebook', locale }` | Sí | 200 `{ url, text }` · 409 `NOT_SHAREABLE` `{ reason: 'PRIVATE' }` · 404 |
| `GET /api/public/dives/:id` | No (`@Public()`) | 200 `{ title, countryCode, firstPhotoId \| null, ogVersion }` · 404 `DIVE_UNAVAILABLE` |
| `GET /api/public/dives/:id/og-image` | No | JPEG de 1200 × 630 · 404 |

- **`POST …/share`**:
  - comprueba `canShare` en el momento (HU-55 CA-5);
  - una inmersión ajena que se puede ver da 404, igual que una que no se puede ver, para no confirmar nada a quien no es el autor. Una privada propia da 409 con su motivo, que la interfaz explica. E7 añadirá el motivo `HIDDEN`, que tendrá prioridad sobre `PRIVATE` (HU-55 CA-6);
  - devuelve la `url` del §1 y, para WhatsApp, el `text` «{título} {url}»;
  - es `POST` porque es una acción. El interceptor de E1 exige el `Origin`, y E9 contará aquí la intención de compartir.
- **`GET /api/public/dives/:id`**: devuelve exactamente esos cuatro campos y nada más (HU-57 CA-3). Una prueba compara las claves de la respuesta con esa lista. `ogVersion` es el `v` del §1.
- **`og-image`**:
  - se genera al pedirla con `sharp` a partir de la versión `display` de la primera foto, que ya no tiene metadatos (HU-56 CA-4). Se recorta a 1200 × 630 (`fit: cover`, `position: attention`) y se guarda como JPEG de calidad 80, de unos 150 KB, por debajo del límite de WhatsApp;
  - como parte de la versión `display`, sirve para cualquier formato de origen admitido (HU-56 CA-10);
  - sin fotos, redirige (302) a la imagen genérica `/og-default.jpg` del frontend: 1200 × 630, con el logotipo y el nombre de ScubaLog sobre un fondo marino (HU-56 CA-2 y CA-11);
  - `Cache-Control: public, max-age=300`. Así los rastreadores de WhatsApp y Facebook no la regeneran en cada lectura, y una inmersión que deja de estar disponible deja de servirse como mucho en 5 minutos desde cualquier caché intermedia. El servidor deja de entregarla al momento (HU-59 CA-8);
  - **alternativa descartada:** generarla y guardarla al subir la foto. Añade una versión más que mantener y borrar, cuando solo se pide al compartir.

### 4. Vista previa sin sesión
- **Etiquetas del mensaje**: `generateMetadata` de `/dives/[id]` pide `GET /api/public/dives/:id` y emite:
  - `og:title` (el título tal cual), `og:description` (el país en el idioma de `share`, con `Intl.DisplayNames`; sin `share`, en inglés) y `og:image` (`{APP_ORIGIN}/api/public/dives/{id}/og-image?v=…`, absoluta, con `og:image:width`, `og:image:height` y `og:image:alt`);
  - `og:url`, `og:type=website`, `og:site_name=ScubaLog`, `twitter:card=summary_large_image` y `og:locale`;
  - las mismas etiquetas con sesión y sin ella, para que la ficha también genere vista previa;
  - **nada más**: ni notas, ni autor, ni punto (HU-56 CA-3).
  - Si la inmersión no está disponible, solo título y descripción genéricos de ScubaLog, sin imagen ni datos (HU-56 CA-8, HU-59 CA-6).
  - Los rastreadores de WhatsApp (`WhatsApp/…`) y Facebook (`facebookexternalhit`) leen la página sin cookie, así que reciben la vista previa sin tratamiento especial.
- **Página para el visitante** (componente `SharedDivePreview`):
  - una cabecera mínima con el logotipo y el selector de idioma (§5);
  - la primera foto (`/api/photos/{firstPhotoId}/display`, con `width` y `height`) o la imagen genérica, con `alt` del título;
  - el título como `h1`, el país, una frase sobre qué es ScubaLog («ScubaLog es la bitácora para registrar tus inmersiones, verlas en un mapa y descubrir dónde bucean otros») y los botones «Crear cuenta» (`/register?next=/dives/{id}`) e «Iniciar sesión» (`/login?next=/dives/{id}`);
  - ningún otro enlace interno salvo el logotipo, que lleva a `/login`;
  - `<meta name="robots" content="noindex">`, para que los buscadores no indexen las vistas previas;
  - adaptación a 360 px y axe.
- **Estados**:
  - **no disponible**: 404 del backend. La página responde con estado 404 y muestra el aviso (§7);
  - **fallo**: error de red o 5xx. La página responde con estado 503 y muestra «No se ha podido cargar» con «Reintentar», que recarga la página (HU-57 CA-11).

### 5. Idioma sin una elección guardada
- `src/i18n/request.ts`: si no hay cookie `NEXT_LOCALE`, se elige con la cabecera `Accept-Language` el primer idioma admitido (`es` o `en`), y si no hay ninguno, inglés (RF-57, HU-57 CA-6). Se aplica a toda la aplicación, como pide RF-57.
- Componente `LocaleSwitcher`: un selector «Español | English» que escribe `NEXT_LOCALE` (un año, `SameSite=Lax`) y recarga la página con `router.refresh()`. Se pone en las pantallas sin sesión: la vista previa, el acceso y el registro (HU-57 CA-7).
- E8 reutilizará los dos y añadirá el idioma guardado en la cuenta y el selector para quien tiene sesión.

### 6. Volver y llegar desde un enlace
- **`next`**: los botones de la vista previa y del aviso llevan `next=/dives/{id}`. El mecanismo de E1 ya lo conserva:
  - al pasar de `/login` a `/register` y al revés;
  - en los errores de los formularios, porque se queda en la dirección;
  - en el flujo de Google, incluido cancelarlo (vuelve a `/login?next=…`) y el registro a medias de `/register/google?next=…`.

  No hace falta nada nuevo, solo pruebas (HU-58 CA-1 a CA-4 y CA-11).
- **Abandonar** (HU-58 CA-5): `next` solo vive en la dirección, no en una cookie ni en el almacenamiento del navegador. Entrar otro día por `/` lleva al feed.
- **Volver** (HU-58 CA-9): con `share` en la dirección, y sin `from`, «Volver» lleva a `/`, también en las propias. Esto sustituye, solo en este caso, a lo que hace E3 al llegar directamente («al listado»).

### 7. Aviso de «inmersión no disponible»
- Componente `DiveUnavailable`, el mismo con y sin sesión, y el mismo para cualquier causa (HU-59 CA-5 y CA-7):
  - el texto «Esta inmersión no está disponible»;
  - sin sesión, «Crear cuenta» e «Iniciar sesión» con `next=/dives/{id}`;
  - con sesión, «Ir al feed».
- Sustituye al «no disponible» de E4 en la ficha, para que haya un único aviso.
- **Iniciar sesión desde el aviso** (HU-59 CA-12): tras entrar, se vuelve a `/dives/{id}`, que ya con sesión pinta la ficha si se puede ver (`canViewDive`: el autor siempre) y el aviso si no.
- **Vuelve a estar disponible** (CA-11): nada se borra al pasar a privada. La dirección es la misma, así que vuelve a funcionar.

### 8. Opciones de compartir en la ficha
- Componente `ShareOptions`, solo en la ficha del autor:
  - **pública**: un grupo con el título «Compartir», dos botones («WhatsApp» y «Facebook», con su icono y el texto «Se abre en otra ventana» oculto a la vista) y el aviso siempre visible «El título, la primera foto y el país se podrán ver sin tener cuenta» (HU-56 CA-9);
  - **privada**: sin botones, con el texto «Para compartir esta inmersión, hazla pública» y un enlace a editarla (HU-55 CA-4).
- **Al pulsar**:
  1. se abre de forma síncrona una ventana vacía (`window.open('', '_blank')`). Hacerlo dentro del mismo gesto evita que el navegador la bloquee;
  2. se llama a `POST …/share`;
  3. con 200, se le quita `opener` y se navega a `https://wa.me/?text={encodeURIComponent(text)}` o a `https://www.facebook.com/sharer/sharer.php?u={encodeURIComponent(url)}`. `wa.me` abre la aplicación en el móvil y ofrece WhatsApp Web en el ordenador (HU-53 CA-6). `sharer.php` no necesita SDK ni permisos (HU-54 CA-6);
  4. con 409 o 404, se cierra la ventana vacía y se muestra el motivo con `role="alert"` (HU-55 CA-5). Con 409, la ficha se actualiza y pasa al estado «privada»;
  5. si el navegador no deja abrir la ventana, se navega en la misma pestaña tras la respuesta.
- La ficha queda en su pestaña, así que, si se cancela, se sigue en ella con la sesión (HU-53 CA-7, HU-54 CA-4 y CA-5).
- No se muestra en las fichas ajenas (HU-53 CA-2), lo que ya cumple la condición de E4 «sin compartir».

### 9. Pruebas
- **Jest (unidad)**: `isPubliclyAvailable` y `canShare`; el cálculo de `v`; el texto de WhatsApp; la imagen de la vista previa (dimensiones de 1200 × 630, JPEG, sin EXIF ni XMP, y por debajo de 300 KB) con un HEIC vertical, un PNG con transparencia y un JPEG grande de prueba.
- **Jest (e2e)**:
  - **`share`**: 200 en una propia pública con `url` y `text`, 409 `PRIVATE` en una propia privada, 404 en una ajena pública, en una privada ajena y en una inexistente, y 401 sin sesión;
  - **`public/dives`**: solo las cuatro claves, 404 idéntico para una privada, una eliminada, la de un autor dado de baja y una inexistente, y que vuelve a funcionar al hacerla pública;
  - **fotos sin sesión**: la primera de una disponible sí, la segunda no, y la primera de una que ha pasado a privada no, con el 404 idéntico;
  - **`og-image`**: 302 a la genérica sin fotos y 404 si no está disponible.
- **Vitest**:
  - `proxy.ts` deja pasar `/dives/{uuid}` y protege `/dives/new`, `/dives/map` y `/dives/{id}/edit`;
  - el idioma según `Accept-Language` (`ca` → `en`, `es-ES` → `es`, cookie por encima de la cabecera);
  - `LocaleSwitcher`;
  - `SharedDivePreview` (contenido, sin otros enlaces, imagen genérica, fallo con «Reintentar»);
  - `DiveUnavailable` con y sin sesión;
  - `ShareOptions` (pública con aviso, privada con explicación, ausente en ajenas, ventana vacía cerrada con 409 y aviso);
  - «Volver» con `share`;
  - `generateMetadata` (etiquetas esperadas, idioma de `share` y ninguna con la inmersión no disponible).
- **Playwright y axe**:
  - compartir por WhatsApp y Facebook comprobando la dirección de la ventana nueva, sin seguirla;
  - compartir tras pasar a privada en otra pestaña;
  - abrir el enlace sin sesión y ver la vista previa;
  - registrarse desde ella con un error por el camino y llegar a la ficha;
  - entrar con el servidor OAuth falso tras cancelar una vez y llegar a la ficha;
  - el autor inicia sesión desde el aviso de su privada y llega a su ficha;
  - abrir con sesión y ver la ficha, con «Volver» al feed;
  - el aviso con y sin sesión;
  - cambiar de idioma en la vista previa;
  - en todos los motores y tamaños. axe en la vista previa, en el aviso y en la ficha con las opciones de compartir en los dos estados.
- **A mano**: compartir una inmersión real en WhatsApp (móvil y web) y en Facebook desde un entorno accesible desde internet, y comprobar la vista previa con el depurador de Facebook (Sharing Debugger). Se puede usar un túnel temporal a `localhost`.

## Risks / Trade-offs

- [WhatsApp y Facebook guardan las vistas previas] → `v` cambia la dirección cuando cambia lo que se muestra. Los mensajes ya enviados pueden conservar la anterior, como admite HU-56 CA-8.
- [Las vistas previas solo funcionan si los rastreadores pueden llegar a la aplicación] → en local no se pueden ver en WhatsApp ni en Facebook. Se comprueban las etiquetas con pruebas y, a mano, desde un entorno accesible desde internet. Depende del despliegue, que aún no se ha decidido.
- [Cualquiera con el enlace de una inmersión pública ve su vista previa, se haya compartido o no] → es la regla de RF-46, y los UUID no se pueden adivinar. La vista previa solo muestra lo que el autor ha aceptado al hacerla pública.
- [`og-image` se genera en cada petición sin caché en el servidor] → los rastreadores la piden pocas veces y la guardan. Si fuera un problema, se guardaría la versión generada en `PhotoStorage`.
- [`max-age=300` en la imagen de la vista previa] → una caché intermedia podría servirla hasta 5 minutos después de que la inmersión deje de estar disponible. El servidor deja de entregarla al momento, que es lo que pide HU-59 CA-8 («de ScubaLog»).
- [Elegir el idioma con `Accept-Language` cambia el idioma por defecto de toda la aplicación] → es lo que pide RF-57. La base técnica usaba el inglés de forma provisional.

## Migration Plan

- Sin cambios en la base de datos.
- `/dives/[id]` pasa del grupo `(app)` al grupo `(shared)`, y `proxy.ts` deja pasar esa ruta.
- Vuelta atrás: devolver la página a `(app)` y quitar la excepción de `proxy.ts` vuelve a exigir sesión para todo.
