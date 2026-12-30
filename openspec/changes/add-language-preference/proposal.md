# Proposal

> **Fase 2.** Este cambio está aplazado a después del MVP (§4.3 del PRD). No se implementa hasta que el MVP esté terminado. Los cambios del MVP son `add-email-auth`, `add-dive-records`, `add-dive-photos`, `add-my-dives`, `add-dive-discovery` y `add-dive-sharing`.

## Why

La interfaz ya está en español e inglés: lo dejan preparado la base técnica, la regla de lint de textos sin traducir y cada cambio anterior. E6 añadió además el idioma según el navegador y el selector en las pantallas sin sesión. Falta que el idioma **se recuerde en la cuenta y en todos los dispositivos**, que se pueda cambiar **desde cualquier pantalla con sesión**, y fijar en un solo sitio las reglas de traducción que hasta ahora estaban repartidas. Es la épica **E8 — Idiomas**.

**Cubre:** épica E8, historias **HU-68 a HU-71**, y los requisitos **RF-55 a RF-58** y **RNF-12**.

**Depende de** `add-administration` y, a través de él, de los cambios de E1 a E7.

## What Changes

- **Idioma de la cuenta** (HU-69):
  - la cuenta guarda su idioma. Al registrarse, con email o con Google, toma el que se está usando;
  - al iniciar sesión, manda el de la cuenta;
  - cambiarlo con sesión lo guarda en la cuenta y se aplica en los demás dispositivos la siguiente vez que cargan una pantalla, sin interrumpir lo que hacen;
  - al cerrar sesión, la pantalla de entrada sigue en ese idioma;
  - si no se puede guardar, se avisa y no cambia.
- **Selector de idioma en todas las pantallas** (HU-69 CA-4, HU-70 CA-8):
  - el `LocaleSwitcher` de E6 pasa también a la cabecera de la aplicación, dentro del menú en el móvil;
  - las opciones aparecen como «Español» y «English», cada una pronunciada en su idioma;
  - es accesible con el teclado y con lector de pantalla;
  - al cambiar, se queda en la misma pantalla, con los mismos filtros y sin perder lo escrito ni las imágenes elegidas en un formulario.
- **Primera visita y visitantes** (HU-70): se mantiene lo de E6 (el primer idioma del navegador que sea español o inglés, con sus variantes regionales, e inglés si no hay ninguno, sin preguntar y por cualquier entrada) y se recuerda en el navegador. En modo privado se mantiene mientras dura la visita.
- **Toda la interfaz en el idioma elegido** (HU-68):
  - textos, avisos, errores, confirmaciones, administración, título de la pestaña, etiquetas accesibles, países, fechas y cifras, y «Aire» (no «Nitrox» ni «Trimix»);
  - el mapa y la búsqueda de lugares, cuando el servicio de mapas lo ofrece;
  - las unidades no cambian;
  - las imágenes propias no llevan texto en un solo idioma;
  - el correo de recuperación sigue en inglés.
- **El contenido de los usuarios no se traduce** (HU-71): títulos, notas, centro, compañero y nombres visibles se muestran tal como se escribieron, en cualquier escritura y con sus saltos de línea, en todas las pantallas.

## Capabilities

### New Capabilities
- `language-preference`: el idioma de la cuenta y del navegador, el selector, el cambio de idioma y cómo se elige el idioma de cada pantalla.
- `user-content-language`: el contenido escrito por los usuarios se muestra sin traducir.

### Modified Capabilities
- `web-interface`: el requisito «Interfaz en español e inglés» pasa a cubrir toda la interfaz, el idioma de la cuenta y el idioma según el navegador. Este último lo introdujo `add-dive-sharing` sin modificar todavía el requisito archivado.

## Impact

- **Base de datos**: `User.locale` (`es` o `en`).
- **Backend**:
  - el registro con email y con Google toma el idioma de la cookie `NEXT_LOCALE`;
  - el inicio de sesión con email y con Google escribe la cookie con el idioma de la cuenta;
  - nueva ruta `PATCH /api/me/locale`;
  - `GET /api/auth/me` devuelve `locale`.
- **Frontend**:
  - `i18n/request.ts` elige el idioma por este orden: cuenta, cookie, navegador e inglés;
  - el selector en la cabecera;
  - la sincronización de la cookie con la cuenta;
  - el idioma de los nombres y los controles del mapa (MapLibre) y de la búsqueda (Photon);
  - una revisión de las etiquetas accesibles y los títulos de las pestañas.
- **Dependencias**: ninguna nueva.

## Fuera de este cambio

- Más idiomas, elegir el idioma del correo según el usuario y traducir el contenido de los usuarios: fuera del MVP.
- Los textos de servicios de terceros (Google, YouTube, Vimeo, WhatsApp y Facebook) y las ventanas del propio dispositivo: los decide cada servicio o el dispositivo (HU-68 CA-10 y CA-15).
