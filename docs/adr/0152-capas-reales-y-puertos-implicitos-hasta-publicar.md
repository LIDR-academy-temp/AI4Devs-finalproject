# ADR-0152: Las capas reales de DaSpot, la presentación pura y los puertos implícitos hasta publicar

- **Estado:** Aceptada; el código se adapta por etapas (plan de la [síntesis n.º 3](https://github.com/palices/daspot/blob/develop/docs/reports/2026-12-03/synthesis-review.md), sección 6); sustituida en parte por [ADR-0155](0155-sin-localizadores-gps-en-la-primera-version.md) (sin `localizadores.ts` ni `traccar.ts`)
- **Fecha:** 2026-12-03
- **Sustituye en parte a:** [ADR-0011](https://github.com/palices/daspot/blob/develop/docs/adr/0011-arquitectura-por-capas.md) (qué ficheros forman cada capa, y los puertos: su condición, «cuando entre la cámara propia», ya se cumplió) y [ADR-0066](https://github.com/palices/daspot/blob/develop/docs/adr/0066-centrar-en-mi-en-dos-pasos.md) (dónde vive `posicionEnDosPasos`: pasa del caso de uso al adaptador de ubicación; lo que hace no cambia)
- **Confirma:** [ADR-0054](https://github.com/palices/daspot/blob/develop/docs/adr/0054-cerca-rutas-y-lugares-de-fuentes-abiertas.md) y [ADR-0085](https://github.com/palices/daspot/blob/develop/docs/adr/0085-localizadores-gps-con-traccar.md) (el formato de Overpass, Commons, Wikidata, Mapillary y Traccar se queda en el dominio)
- **PRD:** «Arquitectura» ([prd.md](../prd.md))
- **Revisión:** ARQ-001, ARQ-004, ARQ-006, ARQ-009, ARQ-010 y ARQ-012 de la [revisión de código y arquitectura n.º 3](https://github.com/palices/daspot/blob/develop/docs/reports/2026-12-03/synthesis-review.md)

## Contexto

ADR-0011 separó el código en capas, con los puertos «de momento implícitos» (las funciones de cada módulo, sin interfaces), y puso una condición: «Cuando entren la publicación (Cloudflare) o la cámara propia habrá que formalizar los puertos como interfaces». La cámara propia entró el 2026-11-25 (la SpotCam, ADR-0113) y no se formalizó ninguno.

La revisión de código y arquitectura n.º 3 (2026-12-03) encontró que la documentación ya no describe el código:

- ADR-0011 nombra 1 fichero de dominio, 2 casos de uso y 2 adaptadores; hay 20, 5 y 8;
- los casos de uso hacen 18 imports que el PRD prohíbe: 12 a adaptadores (`db` 5, `galeria` 3, `externos` 2, `seguimiento` 1 y `pdf` 1) y 6 a librerías (`expo-sqlite`, 5 solo de tipo, y `expo-location`);
- el PRD dibuja 10 puertos y en el código no hay ninguno;
- cinco ficheros no tienen capa (`tema.ts`, `errores.ts`, `navegacionMapa.ts`, `textos/` y `marcadoresSpot.ts`);
- la mitad del «dominio» no son reglas del negocio, sino aspecto sin Expo: colores, iconos, el HTML del PDF, los pasos del tutorial, el giro del visor;
- ADR-0054 y ADR-0085 ponen en el dominio el formato de los servicios externos, que el PRD prohíbe («no conoce ningún servicio externo»);
- el PRD pone la grabación de «Sígueme» entre los adaptadores de entrada, y `CLAUDE.md`, entre los de salida.

Decisiones del usuario (2026-12-03), entre las opciones de la síntesis n.º 3 (sección 8):

- **Qué arquitectura manda:** «Deuda hasta publicar». Se aceptan los puertos implícitos hasta publicar, con este ADR; la cámara y la ubicación pasan ya a un módulo propio. (Las otras opciones eran la hexagonal entera del PRD, por etapas, y dejarlo como está sin plazo.)
- **El formato de los servicios externos:** mandan ADR-0054 y ADR-0085; se cambia el PRD.
- **Los ficheros sin capa y la «presentación pura»:** una capa nueva de presentación pura (sin Expo, probada con Node), en vez de meter cada fichero en una capa de las que ya hay.
- **Los umbrales de las métricas** para las próximas revisiones: los que proponía la síntesis.

## Decisión

### Las capas

| Capa | Qué es | Ficheros |
| --- | --- | --- |
| **Dominio** | Las reglas del negocio, en TypeScript puro: spots y radios, asignación por GPS, visitas, rutas, marchas, «Sígueme», Cerca, localizadores. Puede leer y escribir el formato de un servicio externo (sus consultas y sus respuestas), pero nunca hace la llamada | `asignacion`, `periodos`, `marcha`, `recorrido`, `cerca`, `encuadre`, `chinchetas`, `direcciones`, `sigueme` y `localizadores` |
| **Presentación pura** | Lo que decide el aspecto sin Expo ni React Native: colores, iconos, el logo, los parámetros de los enlaces, los idiomas y plurales, los pasos del tutorial, el giro y el zoom del visor, el HTML del PDF. Se prueba con Node, como el dominio | `aspecto`, `paleta`, `iconosDeTipo`, `parametrosMapa`, `idioma`, `logoDaspot`, `iconosPdf` (generado), `tutorial`, `visor` y `pdfRuta` |
| **Textos** | Los diccionarios de los 7 idiomas y `textos()` (ADR-0081). Es transversal: la usan los casos de uso, los adaptadores y la interfaz | `textos/` |
| **Casos de uso** | Lo que hace la app, de principio a fin: capturar y guardar, importar la galería, crear y borrar spots, «Sígueme», Cerca, el PDF | `diario`, `importar`, `alrededor` y `rutaEnPdf`; `pruebas` (solo en desarrollo) |
| **Puertos** | Los tipos que dicen qué necesita un caso de uso de fuera, sin Expo | `puertos` (nuevo): `UbicacionPort` y `CamaraPort` |
| **Adaptadores de salida** | Cada librería del móvil o servicio de fuera | `db`, `galeria`, `notificaciones`, `externos`, `seguimiento`, `traccar` y `pdf`; nuevos, `ubicacion` (`expo-location`) y `camara` (`expo-camera`, [ADR-0153](https://github.com/palices/daspot/blob/develop/docs/adr/0153-spotcam-con-adaptador-de-camara.md)) |
| **Adaptadores de entrada** | Las pantallas y los componentes; la navegación; cómo se enseña un error; el registro de imágenes del mapa y los estilos comunes, que necesitan Metro (`require` de los PNG) | `src/app/`, `src/componentes/`, `navegacionMapa`, `errores`, `tema` y `marcadoresSpot` (generado) |
| **Raíces de composición** | Lo que arranca la app y junta las piezas: crean los adaptadores con puerto y se los dan a los casos de uso | `index.ts` (fuera de `src/`), `src/tareas.ts` (las tareas sin pantalla; recibe las posiciones de «Sígueme» del sistema y llama al caso de uso) y `src/app/_layout.tsx` (los proveedores de las pantallas) |

La grabación de «Sígueme» queda así: `seguimiento.ts` es el adaptador de salida (arranca y para la grabación con `expo-location` y `expo-task-manager`) y `tareas.ts`, la raíz que recibe las posiciones, la entrada.

`tema.ts` sigue siendo un cajón (estilos, registro de imágenes, teselas, `zoomParaRadio`): repartirlo es COD-014 (etapa 7 del plan). Hasta entonces cuenta entera como adaptador de entrada.

### Qué puede importar cada capa

| Capa | Puede importar | No puede importar |
| --- | --- | --- |
| Dominio | Solo el dominio, con la extensión `.ts` (los imports solo de tipo pueden ir sin ella) | Todo lo demás |
| Presentación pura | El dominio y la presentación pura, con `.ts` | Expo, React Native, los textos, los casos de uso y los adaptadores |
| Textos | La presentación pura (`idioma`) | Lo demás |
| Casos de uso | Dominio, presentación pura, textos y puertos; y, **como deuda aceptada hasta publicar**, los adaptadores con puerto implícito (abajo) | `expo-location`, `expo-camera`, `react-native`, la interfaz y `tema` |
| Adaptadores de salida | Dominio, presentación pura, textos, puertos y su librería | Otros adaptadores, los casos de uso y la interfaz |
| Adaptadores de entrada | Casos de uso, dominio, presentación pura, textos y otros adaptadores de entrada | Los adaptadores de salida, `expo-sqlite`, `expo-media-library` y `expo-location` |
| Raíces de composición | Todo | — |

### Los puertos

- **Con puerto, ya:** la ubicación y la cámara.
  - `UbicacionPort`: la posición de ahora, la última conocida, la posición en dos pasos (ADR-0066) y la dirección de un punto (el geocodificador del sistema). Lo implementa `src/ubicacion.ts`. Los casos de uso lo reciben como parámetro y usan tipos propios (por ejemplo, `PosicionCaptura`), nunca `Location.LocationObject`.
  - `CamaraPort`: lo implementa `src/camara.tsx` (ADR-0153).
  - Las raíces de composición crean los dos adaptadores y se los dan a los casos de uso; las pantallas los toman de ahí, sin importar el adaptador.
- **Implícitos, como deuda aceptada hasta publicar:** `db` (y el tipo `SQLiteDatabase` de `expo-sqlite`, que es su conexión), `galeria`, `notificaciones`, `externos`, `seguimiento`, `traccar` y `pdf`. Los casos de uso los siguen importando directamente. (Las opciones que vio el usuario nombraban cinco, sin `externos` y `seguimiento`; los 12 imports a adaptadores de la revisión incluyen los dos, y tienen el mismo trato.)
- **Hasta cuándo:** hasta que se prepare la publicación de DaSpot (subirla a Google Play) o entre la publicación de mini webs en Cloudflare, lo que llegue antes. Entonces, un ADR nuevo decide si se formalizan como interfaces.
- **Lo que no es deuda aceptada:** la interfaz que importa adaptadores de salida o `expo-sqlite` (ARQ-002, 56 imports): se quita por etapas (etapa 5 del plan), con casos de uso de lectura y un registro de ajustes.

### El formato de los servicios externos

Se queda en el dominio, como deciden ADR-0054 y ADR-0085: `cerca.ts` construye las consultas de Overpass, Commons, Wikidata y Mapillary y lee sus respuestas, y `localizadores.ts`, las de Traccar. Los adaptadores (`externos.ts` y `traccar.ts`) solo hacen la llamada. Así se siguen probando con Node. El PRD se corrige: el dominio no llama a ningún servicio externo, pero puede conocer su formato.

### Cómo se mide en las revisiones

Umbrales para las métricas de la revisión de código y arquitectura (decididos por el usuario):

- **Ficheros:** aviso a partir de 400 líneas; alarma, a partir de 800.
- **Componentes:** como mucho 10 `useState` y 5 `useEffect`.

## Alternativas consideradas

- **La hexagonal entera del PRD, ya:** puertos explícitos para todo y casos de uso que los reciben. Es lo que pide el PRD, pero son 8 adaptadores, con la app aún sin publicar y 15 cosas que lo impiden («Bloquea» en `docs/antes-de-produccion.md`). El usuario prefirió dejarla para cuando se publique.
- **Aceptar la deuda sin plazo:** los casos de uso seguirían sin poder probarse con adaptadores falsos y ningún ADR diría cuándo acabar.
- **Sacar el formato de los servicios a módulos de adaptador:** más ficheros y casi nada que ganar, porque se seguirían probando con Node igual.
- **Meter cada fichero sin capa en una de las que ya hay:** `tutorial.ts`, `visor.ts` o `pdfRuta.ts` seguirían contando como «dominio» sin ser reglas del negocio, y la cobertura del dominio parecería mayor de lo que es.

## Consecuencias

- La documentación vuelve a describir el código y dice qué está fuera de la regla y hasta cuándo. Corrige ARQ-006, ARQ-009 (en parte) y ARQ-012; ARQ-001 y ARQ-004 se quedan en la ubicación y la cámara.
- **Pendiente en el código,** por etapas del plan:
  - etapa 1: las reglas de imports en el lint (`no-restricted-imports`, ARQ-011) siguen estas tablas: en error para el dominio y la presentación pura y en aviso para lo que ya incumple; y `seguimiento.ts` importa `COLORES_CLARO` de `aspecto.ts`, no de `tema.ts` (COD-023);
  - etapa 2: `src/puertos.ts`, `src/ubicacion.ts` y `src/camara.tsx`; `diario.ts` deja `expo-location` y recibe `UbicacionPort`; las raíces de composición los montan;
  - etapa 5: la interfaz deja de importar adaptadores de salida y `expo-sqlite`;
  - etapa 7: repartir `tema.ts` (COD-014); hasta entonces `rutaEnPdf.ts` importa `TEMAS_MAPA` de un adaptador de entrada, que sigue siendo un import prohibido.
- **Antes de publicar** hay que volver sobre los puertos implícitos con un ADR nuevo (`docs/antes-de-produccion.md`, «Comprobaciones al final»).
- `CLAUDE.md` («Capas») y el PRD («Arquitectura») se actualizan con este ADR.


