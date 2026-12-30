# Tasks

> Requiere `add-dive-discovery` implementado. Forma parte del **MVP**.

## 1. Backend

- [ ] 1.1 Añadir `isPubliclyAvailable` y `canShare` a `visibility.ts`, y ampliar `DiveAccessPolicy` para dejar ver sin sesión solo la primera foto de una inmersión disponible (design §2); verificar con Jest las dos funciones y con pruebas e2e que sin sesión se obtiene la primera foto, no la segunda, y no la primera de una que ha pasado a privada, con el 404 idéntico
- [ ] 1.2 Implementar `GET /api/public/dives/:id` con exactamente cuatro campos y `ogVersion` (design §3); verificar con pruebas e2e las claves de la respuesta, el 404 idéntico para una privada, una eliminada, la de un autor dado de baja y una inexistente, y que vuelve a funcionar al hacerla pública
- [ ] 1.3 Implementar `GET /api/public/dives/:id/og-image` con `sharp`; verificar con Jest las dimensiones de 1200 × 630, el JPEG sin EXIF ni XMP y por debajo de 300 KB con un JPEG vertical, un PNG con transparencia y un JPEG grande, y con pruebas e2e el 302 a la genérica sin fotos y el 404 si no está disponible
- [ ] 1.4 Implementar `POST /api/dives/:id/share` con la comprobación en el momento, la `url` con `share` y `v`, y el texto de WhatsApp; verificar con pruebas e2e el 200 en una propia pública, el 409 `PRIVATE`, el 404 en una ajena pública, en una privada ajena y en una inexistente, y el 401 sin sesión

## 2. Idioma y ruta pública

- [ ] 2.1 Elegir el idioma con `Accept-Language` cuando no hay cookie y crear `LocaleSwitcher` en las pantallas sin sesión (design §5); verificar con Vitest `ca` → `en`, `es-ES` → `es`, la cookie por encima de la cabecera, y el cambio de idioma
- [ ] 2.2 Mover `/dives/[id]` al grupo `(shared)`, pintar la ficha con sesión o la vista previa sin ella, y dejar pasar en `proxy.ts` solo `/dives/{uuid}` (design §1); verificar con Vitest que se deja pasar `/dives/{uuid}` y se protegen `/dives`, `/dives/new`, `/dives/map` y `/dives/{id}/edit`
- [ ] 2.3 Añadir a `messages/es.json` y `messages/en.json` los textos de `share`, `sharedPreview` y `diveUnavailable`; verificar que las pruebas de traducciones pasan

## 3. Vista previa y aviso

- [ ] 3.1 Implementar `generateMetadata` de `/dives/[id]` con las etiquetas Open Graph y Twitter, y crear la imagen genérica `og-default.jpg` de 1200 × 630 (design §3 y §4); verificar con Vitest las etiquetas esperadas, el país en el idioma de `share` y que no sale ninguna etiqueta con datos si la inmersión no está disponible
- [ ] 3.2 Crear `SharedDivePreview` con su foto o la genérica, el título, el país, la frase sobre ScubaLog, los botones con `next`, `noindex` y los estados de fallo con 503; verificar con Vitest el contenido, que no hay otros enlaces internos, la imagen genérica y «Reintentar»
- [ ] 3.3 Crear `DiveUnavailable` con y sin sesión, ponerlo en lugar del «no disponible» de E4, y hacer que «Volver» con `share` lleve al feed (design §6 y §7); verificar con Vitest las dos variantes con sus acciones y «Volver»

## 4. Compartir

- [ ] 4.1 Crear `ShareOptions` con los dos botones, el aviso siempre visible, la explicación en las privadas y la apertura de la ventana con la comprobación previa (design §8), y añadir sus propiedades de texto a `no-untranslated-text.mjs`; verificar con Vitest los estados pública y privada, que no aparece en las ajenas, las direcciones de `wa.me` y `sharer.php`, y que con un 409 se cierra la ventana vacía y se avisa

## 5. Pruebas en navegador y comprobación final

- [ ] 5.1 Escribir las pruebas de Playwright de E6 de design §9; verificar que pasan en los seis proyectos de navegador
- [ ] 5.2 Extender axe y las comprobaciones de adaptación a la pantalla a la vista previa, al aviso con y sin sesión y a la ficha con las opciones de compartir en los dos estados, en los dos idiomas y a 360, 768 y 1280 px; verificar que no hay incumplimientos
- [ ] 5.3 Ejecutar `pnpm verify` con la base de datos arrancada y `pnpm dev` detenido; verificar que termina sin errores
- [ ] 5.4 Con la aplicación accesible desde internet (por ejemplo, con un túnel temporal), compartir una inmersión con fotos y otra sin fotos por WhatsApp (móvil y web) y en Facebook, y revisarlas con el depurador de Facebook; verificar que la vista previa muestra título, foto o imagen genérica, país en el idioma del autor y ScubaLog, y que tras retitular y volver a compartir sale el título nuevo

## Workflow follow-up

- Revisar el cambio con `openspec-verify-change`.
- Archivar el cambio con `openspec-archive-change` después de `add-dive-discovery`.
