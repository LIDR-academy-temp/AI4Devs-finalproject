# ADR-0081: La app en varios idiomas

- **Estado:** Aceptada; sin comprobar en el móvil
- **Fecha:** 2026-11-16
- **Sustituye en parte a:** [ADR-0072](https://github.com/palices/daspot/blob/develop/docs/adr/0072-controles-de-zoom-arriba-a-la-derecha.md), posición del zoom (+ y − bajan un botón).
- **Hace:** [T12](https://github.com/palices/daspot/blob/develop/docs/to-do/T12-soporte-multilingue.md)

## Contexto

Todos los textos de la app estaban escritos en castellano dentro del código (unos 300, en 35 ficheros). El usuario pide que todos se puedan traducir y empezar con inglés, francés, alemán, polaco, danés y noruego, además del castellano, dejando la puerta abierta a más idiomas.

## Decisión

- **Diccionarios propios y tipados** en `src/textos/`: `es.ts` es la base y define el tipo `Textos`; cada idioma (`en.ts`, `fr.ts`, `de.ts`, `pl.ts`, `da.ts`, `nb.ts`) es un objeto `Textos`, así que `tsc` falla si a un idioma le falta una clave. Los textos con datos son funciones, para que cada idioma ordene la frase y concuerde género y número a su manera.
- **Sin i18next ni lingui:** Hermes no trae `Intl.PluralRules` y habría que añadir polyfills. Las reglas de plural van a mano en `src/idioma.ts` (dominio puro, con tests): polaco con tres formas (1, 2-4 salvo 12-14, el resto), francés con 0 y 1 en singular, el resto con solo 1 en singular.
- **Idioma al arrancar:** el elegido por el usuario (ajuste `idioma` en SQLite, leído de forma síncrona antes de pintar nada); si no eligió ninguno, el primero de los del móvil que tenga la app (`expo-localization`), y si no, inglés. El noruego del móvil (`no`, `nn`, `nb`) va en bokmål.
- **Fechas y números** con la etiqueta regional del móvil si es del mismo idioma (`en-GB` escribe a la británica); si no, el código del idioma.
- **Componentes** con `useTextos()` / `useIdioma()` (se repintan al cambiar); lo que no es React (avisos `Alert`, errores, notificaciones, accesos rápidos) lee `textos()` en el momento. Al cambiar de idioma se rehacen el canal y los botones de la notificación de la marcha y los accesos rápidos del icono.
- **No se traducen** «spot» ni «Global» (decidido por el usuario), las marcas (DaSpot, OpenStreetMap, Mapillary…), los nombres que pone el usuario ni los textos de desarrollo (`src/pruebas.ts`, `console`).
- **Lo de fuera sin nombre** (Cerca): el dominio deja el nombre vacío y la pantalla muestra el tipo (Mirador, Cima…) en el idioma actual. Al guardarlo, el nombre queda fijo en el idioma de ese momento. Un autor desconocido se guarda vacío y se muestra traducido.
- **Botón de idioma** (decidido por el usuario): icono 文A (`language-outline`) encima del + del zoom, arriba a la derecha; abre a su izquierda un menú con el aspecto del de temas, con cada idioma con su bandera en emoji (inglés con la del Reino Unido), su nombre en su propio idioma y el actual marcado. Como el de temas, cierra Cerca y el menú de temas (ADR-0074), y se oculta en la travesía.

## Alternativas

- i18next + react-i18next: más estándar, pero necesita polyfills de `Intl` en Hermes y pierde la comprobación de claves por tipos.
- Seguir siempre el idioma del móvil, sin botón: descartado por el usuario.

## Consecuencias

- Textos nuevos, solo en `src/textos/` (castellano y todos los idiomas); `tsc` avisa si falta alguno.
- Nueva dependencia nativa `expo-localization` (con su plugin en `app.json`): hace falta recompilar la app; el APK instalado no la trae.
- El zoom baja un botón (52 dp) para dejar sitio al 文A.
- Lo de Cerca en caché (hasta una semana) y lo ya guardado conservan nombres en castellano.
- Pendiente: los textos de permisos de iOS (`app.json`) siguen en castellano; se traducirán cuando haya versión de iOS. En Android los diálogos de permisos los traduce el sistema.
- Traducciones hechas por el agente, sin revisión de hablantes nativos.

