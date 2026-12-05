# ADR-0155: Sin localizadores GPS en la primera versión

- **Estado:** Aceptada
- **Fecha:** 2026-12-03
- **Sustituye a:** [ADR-0085](https://github.com/palices/daspot/blob/develop/docs/adr/0085-localizadores-gps-con-traccar.md) (localizadores GPS con Traccar) y, en parte, a [ADR-0089](https://github.com/palices/daspot/blob/develop/docs/adr/0089-ajustes-con-el-diseno-de-google-stitch.md) (la sección de los localizadores en Ajustes), [ADR-0100](https://github.com/palices/daspot/blob/develop/docs/adr/0100-mapa-despejado-con-un-spot-o-ruta-elegido.md) (el mapa limpio con un localizador elegido), [ADR-0124](https://github.com/palices/daspot/blob/develop/docs/adr/0124-tutorial-interactivo-con-coach-marks-propios.md) (sus pasos del tutorial), [ADR-0143](https://github.com/palices/daspot/blob/develop/docs/adr/0143-lo-que-se-pinta-en-el-mapa-en-el-dominio-con-su-prueba.md) (`limpio` en lo que se pinta) y [ADR-0152](0152-capas-reales-y-puertos-implicitos-hasta-publicar.md) (`traccar` y `localizadores` en las capas)
- **Hace:** PRD: RF-19 retirada · [T26](https://github.com/palices/daspot/blob/develop/docs/to-do/T26-rastrear-localizadores-gps.md) vuelve a idea

## Contexto

Los localizadores GPS (RF-19, ADR-0085) leían del servidor Traccar del usuario la posición y el recorrido de otras personas o cosas (niños, mascotas, el coche). Estaban hechos en código, sin probar en el móvil, y eran lo que más pesaba antes de publicar:

- seguir a una persona exige su consentimiento (RGPD) y Google Play pide declarar la función y explicarla (política contra las apps espía): filas 12 y 18 de `docs/antes-de-produccion.md` y [S16](https://github.com/palices/daspot/blob/develop/docs/seguridad/owasp/hallazgos/S16-localizadores-gps-de-otras-personas.md);
- era la única parte de la app que manejaba credenciales (un token) y hablaba con un servidor del usuario;
- `src/app/index.tsx`, el fichero más grande de la app, cargaba con su estado (ARQ y COD de la revisión n.º 3).

El usuario, el 2026-12-03: «Vamos a quitar de... las rutas compartidas entre usuarios. Vamos a simplificar la aplicación y vamos a quitarlo para poder ponerla en producción lo antes posible.» A sus preguntas contestó:

- qué se quita: **los localizadores GPS (Traccar)**;
- cómo: **borrar el código** (no esconderlo detrás de un interruptor);
- **dejar `expo-secure-store`** y su plugin.

## Decisión

**Fuera de la app:**

- se borran `src/localizadores.ts` (dominio), `src/traccar.ts` (adaptador), `src/componentes/Localizadores.tsx` y `tests/localizadores.test.ts`;
- el mapa pierde el botón de la antena, su menú, los puntos de los localizadores, la línea de su recorrido, su fila del panel y el «mapa limpio» con uno elegido (`limpio` sale de `EstadoDelMapa` en `src/chinchetas.ts`). Sin Traccar conectado, el mapa ya se veía así: los botones de la derecha no cambian;
- Ajustes pierde la sección «Localizadores GPS (Traccar)»;
- el tutorial pierde los pasos `localizadores` y `sinLocalizadores` de «Los botones del mapa», el paso `localizadores` de «Ajustes» y la condición `conLocalizadores`. El paso de Ajustes del mapa ya no nombra los localizadores («el modo claro u oscuro y el GPS»);
- los textos `localizadores` y los de esos pasos, en los 7 idiomas;
- `@react-native-community/datetimepicker`, que solo daba el calendario de la fila del localizador, sale de las dependencias. Al ser nativa, entra en la próxima compilación; se regeneran las licencias (ADR-0064).

**Se queda:**

- `expo-secure-store` y su plugin con `configureAndroidBackup: true` (`app.json`), decidido por el usuario: hoy no lo usa ningún código, pero sus reglas de copia de seguridad son las que dejan la base de datos fuera de la copia de Android (S1). Se quitará cuando se haga S1 (opción C: `device-transfer` sin `cloud-backup`) con reglas propias;
- el color `verde` de `src/aspecto.ts`, que sigue usando la batería de los niveles del GPS en Ajustes;
- la idea, en [T26](https://github.com/palices/daspot/blob/develop/docs/to-do/T26-rastrear-localizadores-gps.md), y el código, en git (hasta `c17f9da`). Si vuelve, será con un RF nuevo y con lo legal resuelto antes.

**El PRD:** `docs/prd/localizadores.md` se borra; RF-19 sale de las dos tablas de `docs/prd.md` y se apunta como retirada (su número no se reutiliza); los localizadores pasan de «Dentro del MVP» a la tabla de lo que queda para después; el modelo de datos, la privacidad, el diagrama de la arquitectura y los riesgos dejan de nombrar Traccar.

**Capas (ADR-0152):** el dominio ya no tiene `localizadores.ts`, los adaptadores de salida ya no tienen `traccar.ts` y los puertos implícitos ya no incluyen `traccar`.

## Consecuencias

- **Mejor:**
  - la app no sigue a nadie más que al propio usuario: sale de en medio la política de Google Play contra las apps espía y el consentimiento de terceros (RGPD);
  - ningún dato de la app sale hacia un servidor del usuario y no hay credenciales que guardar;
  - unas 1.000 líneas menos, buena parte en `src/app/index.tsx`, y una dependencia nativa menos.
- **Peor:**
  - quien quiera seguir un localizador tendrá que usar la app de Traccar;
  - si vuelve, hay que rehacer la integración con el mapa de entonces.
- **En los móviles de prueba que se conectaron** (la app no está publicada): el token de Traccar (`traccar_conexion`, en el almacén seguro) y la clave `localizadores_ocultos` de la tabla de ajustes se quedan sin uso. No se borran solos: el token caduca al año y se puede revocar en la web de Traccar; para no dejarlo, «Desconectar» en Ajustes antes de instalar la versión nueva, o borrar los datos de la app.
- **Seguridad (OWASP):** [S16](https://github.com/palices/daspot/blob/develop/docs/seguridad/owasp/hallazgos/S16-localizadores-gps-de-otras-personas.md) queda resuelto por retirada. Cambian la red, el almacenamiento y la privacidad: se propone `/revision-seguridad` de esos grupos.
- **Nativo:** quitar `@react-native-community/datetimepicker` pide `prebuild` y recompilar. Hasta entonces, la versión instalada sigue funcionando con el JavaScript nuevo (el módulo queda dentro sin usar).


