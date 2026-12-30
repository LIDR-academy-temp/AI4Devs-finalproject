# Design

## Context

- **Base técnica**: next-intl con la cookie `NEXT_LOCALE` (`es` o `en`), textos en `messages/`, la regla de lint `no-untranslated-text`, las pruebas de claves iguales en los dos idiomas y `<html lang>`.
- **E6**:
  - `src/i18n/request.ts` elige con `Accept-Language` cuando no hay cookie;
  - `LocaleSwitcher` escribe `NEXT_LOCALE` y llama a `router.refresh()` en las pantallas sin sesión.
- **E1**:
  - el registro con email y el registro a medias con Google (`PendingGoogleSignup`);
  - el inicio de sesión con email y la vuelta de Google;
  - el cierre de sesión;
  - `GET /api/auth/me`;
  - el `/api/*` del mismo origen gracias a `proxy.ts`, así que el backend puede leer y escribir la cookie `NEXT_LOCALE`;
  - el correo de recuperación, en inglés.
- **E2-a**: el mapa con MapLibre y el estilo de OpenFreeMap, y la búsqueda de lugares con el `Geocoder` de Photon. Las notas ya se muestran con `white-space: pre-line`.
- **E3**: fechas y cifras con `Intl`.
- Motivación y alcance: ver `proposal.md`. Comportamiento: ver `specs/`.

## Goals / Non-Goals

**Goals:**
- **Un único orden** para elegir el idioma: cuenta, cookie, `Accept-Language` e inglés, aplicado en el servidor en cada petición.
- Cambiar de idioma **sin recargar la página**, para no perder el estado del cliente (filtros, formularios y ficheros elegidos).
- Que la cookie sea solo una copia del idioma de la cuenta cuando hay sesión.

**Non-Goals:**
- Direcciones con el idioma (`/es/...`): las direcciones compartidas y guardadas no deben depender del idioma.
- Traducir el contenido de los usuarios.

## Decisions

### 1. Modelo y API
- `User.locale` es un `enum Locale { es en }` con `@default(en)`. La migración pone `en` en las cuentas que ya existen.
- `GET /api/auth/me` añade `locale`.
- `PATCH /api/me/locale` `{ locale: 'es' | 'en' }`:
  - responde 200 `{ locale }` o 400 `VALIDATION`;
  - guarda el idioma y escribe la cookie `NEXT_LOCALE` en la respuesta.
- **Cookie `NEXT_LOCALE`**: un año, `Path=/`, `SameSite=Lax`, `Secure` en producción y **sin `HttpOnly`**, porque el `LocaleSwitcher` sin sesión la escribe desde el cliente. No es un dato sensible. La escribe una función común del backend, `setLocaleCookie(res, locale)`.

### 2. Al registrarse e iniciar sesión
- **Registro con email**: el backend lee `NEXT_LOCALE` de la petición. Si es válida, la cuenta toma ese idioma, y si no, `en`. La interfaz siempre la tiene, porque la escribe `i18n/request.ts` (§3) (HU-69 CA-8).
- **Registro con Google**: `GET /api/auth/google/start` guarda en la cookie firmada `scubalog_oauth` el idioma de `NEXT_LOCALE`, y al crear la cuenta (directamente o al completar el registro a medias) se usa ese. Así no depende de que la cookie siga igual al volver de Google.
- **Inicio de sesión** con email o con Google: tras crear la sesión, `setLocaleCookie(res, user.locale)` (HU-69 CA-9). La redirección posterior ya pinta en el idioma de la cuenta.
- **Cierre de sesión**: no toca `NEXT_LOCALE`. La pantalla de entrada sigue en el último idioma (HU-69 CA-10).

### 3. Cómo se elige el idioma de cada petición
`src/i18n/request.ts`, en el servidor:
1. **Con la cookie de sesión**: `getMe()`, que pide `GET /api/auth/me` y está memorizada con `React.cache` para que el layout y las páginas de la misma petición no la repitan. Con un usuario, se usa `user.locale`.
2. Si no, la cookie `NEXT_LOCALE`, si es válida.
3. Si no, `Accept-Language`: se recorre por orden de preferencia (ordenando por `q`) y se elige la primera etiqueta cuyo idioma principal sea `es` o `en` (`es-MX` → `es`, `en-GB` → `en`) (HU-70 CA-4 y CA-5).
4. Si no, `en`.

- **Copia de la cookie**: cuando no hay cookie válida, o cuando el usuario con sesión tiene un idioma distinto del de la cookie, un componente cliente `LocaleCookieSync`, puesto en el layout raíz, escribe `NEXT_LOCALE` con el idioma elegido. Así:
  - la siguiente visita ya no depende de `Accept-Language` (HU-70 CA-9);
  - al cerrar sesión se mantiene el idioma de la cuenta;
  - el registro lo encuentra (§2).
- **Otro dispositivo** (HU-69 CA-14): como el servidor usa `user.locale` en cada carga, el cambio hecho en otro dispositivo se aplica en la siguiente navegación que pida datos al servidor. No se fuerza ninguna recarga, así que no se interrumpe lo que se esté haciendo.
- **Alternativa descartada:** decidir el idioma solo con la cookie. Sería más barato, pero el otro dispositivo no se enteraría del cambio hasta volver a iniciar sesión.

### 4. Selector de idioma
- `LocaleSwitcher` (de E6) se amplía:
  - es un grupo de dos botones con `aria-pressed`, dentro de un `role="group"` con el nombre accesible «Idioma» / «Language»;
  - cada opción lleva su texto fijo, «Español» o «English», con su atributo `lang` (`lang="es"` o `lang="en"`) para que el lector de pantalla la pronuncie bien (HU-69 CA-5 y CA-13). Los dos nombres viven en un `const` que la regla de lint admite de forma explícita, porque deben verse igual en los dos idiomas;
  - **sin sesión**: escribe la cookie y llama a `router.refresh()`;
  - **con sesión**: llama a `PATCH /api/me/locale` y, si responde 200, a `router.refresh()`. Si falla, muestra con `role="alert"` el aviso «No se ha podido cambiar el idioma» y no cambia nada (HU-69 CA-12).
- `router.refresh()` vuelve a pintar los componentes del servidor con el nuevo idioma y **conserva** el estado de los componentes del cliente (los filtros de la dirección, `useState` de los formularios y los `File` elegidos) (HU-69 CA-6 y CA-7). El `NextIntlClientProvider` recibe los textos nuevos del servidor.
- **Dónde**:
  - en la cabecera de `(app)`, junto al menú de usuario en escritorio y dentro del menú desplegable en el móvil;
  - en la cabecera mínima de `(auth)` y de `(shared)`, que viene de E6;
  - en la pantalla `/account-blocked` (HU-69 CA-4, HU-70 CA-8).
- **Modo privado** (HU-70 CA-11): la cookie dura lo que dura la sesión del navegador, así que se cumple sin hacer nada especial. Si el navegador bloquea las cookies del todo, el idioma vuelve a elegirse por `Accept-Language` en cada carga. La aplicación funciona, pero tampoco podría mantener una sesión: es una limitación aceptada.

### 5. Mapas
- **Nombres del mapa**: al cargar el estilo y cada vez que cambia el idioma, el proveedor de MapLibre cambia el `text-field` de cada capa de etiquetas por `["coalesce", ["get", "name:{locale}"], ["get", "name"]]`, con `setLayoutProperty`. Los mapas de OpenFreeMap traen los nombres de OpenStreetMap en cada idioma, y donde falta el del idioma se ve el nombre local. El cambio es inmediato y no recarga el mapa, así que no se pierde el punto ni lo escrito (HU-69 CA-7).
- **Controles**: los botones de zoom y el nombre accesible del mapa ya salen de `messages/` desde E2-a, así que cambian de idioma como el resto de la interfaz. La atribución de OpenStreetMap es un texto de terceros que no se traduce (HU-68 CA-10).
- **Búsqueda**: cada petición a Photon lleva `lang` con el idioma activo, así que los resultados cambian de idioma al momento (HU-68 CA-9).
- Decisión confirmada: **la instancia pública de Photon no tiene los nombres en español** (solo en el idioma local, inglés, alemán y francés). Con la interfaz en español se pide `lang=default` y los resultados salen con su nombre local («Illes Medes», «Mallorca»). RF-55 lo admite («cuando el servicio de mapas lo ofrezca»). Una instancia propia de Photon importada con el español lo resolvería sin tocar el código: basta con cambiar `NEXT_PUBLIC_GEOCODER_URL` y la lista de idiomas admitidos de `Geocoder`.

### 6. Revisión de lo que ya está traducido
Casi todo HU-68 ya lo garantizan la regla de lint y las pruebas de la base técnica. Este cambio añade comprobaciones para lo que la regla no ve:
- **Títulos de pestaña**: cada página define su `generateMetadata` con un texto de `messages/`. Los que incluyen contenido de un usuario, como el título de la ficha, lo concatenan sin traducirlo (HU-68 CA-12). Una prueba de Playwright recorre las pantallas en los dos idiomas y comprueba que `document.title` no contiene textos del otro idioma, con una lista de palabras centinela por idioma.
- **Etiquetas accesibles**: la misma prueba recoge `aria-label`, `alt` y los nombres accesibles calculados por Playwright, y los compara con las palabras centinela (HU-68 CA-13).
- **Errores del servidor**: el backend devuelve códigos (`INVALID_CREDENTIALS`, `DIVE_UNAVAILABLE`…), nunca textos. Una prueba de Vitest comprueba que cada código que puede devolver la API tiene su texto en `messages/errors` en los dos idiomas, a partir de una lista exportada por el backend (HU-68 CA-3).
- **Gas**: `AIR` → «Aire» / «Air». `NITROX` y `TRIMIX` usan la misma clave con el mismo texto en los dos idiomas (HU-68 CA-7).
- **Imágenes propias**: `og-default.jpg` (E6) y los iconos no llevan más texto que el nombre ScubaLog (HU-68 CA-16).

### 7. Contenido de los usuarios
- Se muestra siempre como texto (React lo escapa), sin pasar por `t()` ni por `Intl`, y sin atributo `lang`, porque no se sabe en qué idioma está.
- Las notas mantienen `white-space: pre-line` (E2-a), y los títulos y nombres usan `overflow-wrap: anywhere`, para que un texto largo sin espacios o en otro alfabeto no rompa la pantalla de 360 px (HU-71 CA-6 y CA-8).
- La regla de lint ya distingue entre los textos de la interfaz (prohibido escribirlos directamente) y los datos (permitidos).
- La búsqueda por título (E4) compara con lo que se escribió.

### 8. Pruebas
- **Jest (unidad)**: `setLocaleCookie`; la validación de `locale`.
- **Jest (e2e)**:
  - el registro con email con la cookie `es`, con `en` y sin cookie;
  - el registro con Google con el servidor OAuth falso, empezado en `es`;
  - el inicio de sesión que escribe la cookie con el idioma de la cuenta;
  - el cierre de sesión que no la toca;
  - `PATCH /api/me/locale` con un valor válido, uno no válido y sin sesión;
  - `/me` con `locale`.
- **Vitest**:
  - la elección del idioma en `i18n/request.ts`: la cuenta por encima de la cookie, la cookie por encima de la cabecera, `ca,es;q=0.8` → `es`, `fr` → `en`, sin cabecera → `en`, `es-MX` → `es` y `en-GB` → `en`;
  - `LocaleSwitcher` con y sin sesión (llamada, `refresh`, aviso y sin cambio si falla, `aria-pressed`, `lang` de cada opción);
  - `LocaleCookieSync`;
  - el `text-field` de las etiquetas del mapa y los textos de los controles al cambiar de idioma, y el `lang` de las peticiones a Photon (`en` en inglés y `default` en español);
  - que cada código de error de la API tiene su texto.
- **Playwright y axe**:
  - primera visita con `locale` de Playwright `es-MX`, `en-GB` y `fr-FR`;
  - un visitante cambia de idioma, cierra el navegador (contexto persistente) y vuelve;
  - se registra en español y la cuenta queda en español;
  - inicia sesión con la cuenta en inglés desde una pantalla en español y ve inglés;
  - cambia de idioma en el feed filtrado y en el formulario a medias con fotos, sin perder nada;
  - cambia de idioma en un contexto y otro contexto con la misma sesión ve el cambio en su siguiente navegación;
  - el fallo al guardar con la red cortada;
  - el recorrido de títulos y etiquetas accesibles con las palabras centinela;
  - en todos los motores y tamaños. axe en el selector, dentro y fuera del menú del móvil.

## Risks / Trade-offs

- [`getMe()` en cada petición con sesión] → el layout de `(app)` ya la hacía. Con `React.cache` no se repite dentro de la misma petición.
- [El mapa ya cargado sigue en el idioma anterior hasta la siguiente carga completa] → la búsqueda de lugares y todos los textos de ScubaLog cambian al momento. Se acepta para no perder lo escrito.
- [Las palabras centinela pueden dar falsos positivos con nombres propios] → la lista se ajusta a palabras de la interfaz («Guardar» / «Save», «Inmersión» / «Dive»…), y el contenido de los usuarios de las pruebas evita esas palabras.
- [Cookies bloqueadas del todo] → el idioma vuelve a elegirse por el navegador en cada carga. Sin cookies tampoco hay sesión, así que no afecta a los buceadores.

## Migration Plan

- Migración `add-language-preference`: `Locale` y `User.locale` con `en` para las cuentas existentes.
- Vuelta atrás: revertir la migración. El idioma vuelve a decidirse solo por la cookie y el navegador.
