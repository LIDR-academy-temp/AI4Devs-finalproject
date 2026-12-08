# Evidencias seleccionadas del desarrollo

Extractos del origen consultados el 3 de diciembre de 2026. Registro histórico: sus instrucciones no se ejecutan en esta entrega. Las formulaciones de prompts-aux.md son redactadas, no transcripciones literales. Los enlaces a documentos no incluidos llevan al repositorio de origen y pueden requerir acceso.


---
Fuente: docs/prompts.md; extracto desde ## 1. Arranque.

## 1. Arranque: cómo desarrollar y probar en Windows

**Elegir stack y forma de probar**

> tengo una duda y como desarrollar y probar una app movil en windows que permita simular un movil real o conectarlo a un movil real para que se pueda geolocalizar y hacer fotos para este proyecto.

Recomendación de Expo (React Native) con Expo Go en el móvil o el emulador de Android Studio, y cómo simular GPS y cámara. → [ADR-0001](https://github.com/palices/daspot/blob/develop/docs/adr/0001-expo-react-native-typescript.md), [ADR-0002](https://github.com/palices/daspot/blob/develop/docs/adr/0002-probar-con-expo-go.md).

**Crear el proyecto base** [respuesta a "¿Creo el proyecto Expo base con ubicación y cámara?"]

> Sí, créalo

Proyecto Expo SDK 58 en TypeScript con `expo-location` y `expo-image-picker`: una pantalla que hace una foto y muestra sus coordenadas. → [ADR-0003](https://github.com/palices/daspot/blob/develop/docs/adr/0003-captura-camara-sistema-y-gps.md), commit `c4f9bff`.

**Ver y grabar la pantalla del móvil en el PC**

> pero en local puedo ver la pantalla del movil para grabar un video de como funciona?

scrcpy instalado con winget, con grabación en vídeo (`--record`) y toques visibles.

## 2. Primera versión: fotos en el mapa

> ya funciona todo, pero el problema que veo es que no pone fotos en el mapa o algo que indique que en esa zona hay fotos

Persistencia en SQLite, copia de las fotos en la app y mapa con un pin por foto (react-native-maps). → [ADR-0004](https://github.com/palices/daspot/blob/develop/docs/adr/0004-copiar-fotos-a-documentos.md), [ADR-0005](https://github.com/palices/daspot/blob/develop/docs/adr/0005-mapa-react-native-maps.md), commit `4ca8ffd`.

## 3. PRD v2: ordenar la galería existente

**Adaptar la app al PRD** [respuesta a "¿Adapto la app al PRD v2 para que importe la galería?"]

> Sí, adáptala

Importación de la galería sin copiar fotos, agrupación automática en spots (≤ 150 m) y exclusión de casa y trabajo. → [ADR-0006](https://github.com/palices/daspot/blob/develop/docs/adr/0006-leer-galeria-sin-copiar.md), [ADR-0007](https://github.com/palices/daspot/blob/develop/docs/adr/0007-agrupacion-automatica-en-spots.md), commit `3c7a19e`.

**Fallos al probar en Expo Go**

> esta dando un fallo

> esto sigue fallando,

Diagnóstico: la caché de Metro era antigua (se arregla con `npx expo start -c`). Además, Expo Go para Android no tiene ningún acceso a la galería. → paso al development build.

## 4. Development build en Windows

**Dónde compilar** [entre EAS en la nube o local]

> Local con Android Studio

Android Studio (solo para el SDK), `expo-dev-client`, `prebuild` y Gradle, e instalación con `adb`. → [ADR-0008](https://github.com/palices/daspot/blob/develop/docs/adr/0008-development-build-local.md).

Durante la compilación surgió el límite de 260 caracteres en las rutas de Windows: `LongPathsEnabled`, CMake 4.1.2 y un config plugin propio. → [ADR-0009](https://github.com/palices/daspot/blob/develop/docs/adr/0009-rutas-largas-en-windows.md).

**Cuestionar el stack**

> y no es mejor migrar a Kotlin por ejemplo?

Análisis: dos plataformas con un solo código, plazo del MVP y rendimiento nativo de mapa y listas. Se mantiene React Native. → [ADR-0022](https://github.com/palices/daspot/blob/develop/docs/adr/0022-mantener-react-native.md).

## 5. Mapa

**Proveedor del mapa** [Google Maps exigía una clave en el development build]

> MapLibre sin clave

> maplibre tiene la misma fiabilidad que google maps?

> y entre openfreemap y maplibre para este proyecto?

MapLibre como motor y OpenFreeMap como teselas en desarrollo y beta; MapTiler en producción. → [ADR-0010](https://github.com/palices/daspot/blob/develop/docs/adr/0010-maplibre-openfreemap.md).

## 6. Separar las fotos de la app y spots del usuario

**Marcar las fotos de la app**

> hay que darle taller a esta interfaz y separar las fotos por ejemplo de dafishing del resto, porque se mezclarian. Hay que meter iconos para hacer foto o videos y de esta manera saber cuando se seleccionan fotos de dafishing. Un slug o algo que las marque para mostrarlas como está haciendo ahora.

Álbum propio en la galería y selector para marcar fotos. → [ADR-0012](https://github.com/palices/daspot/blob/develop/docs/adr/0012-solo-medios-propios-y-album.md).

**Spots creados por el usuario, con Global por defecto**

> no, la app se puede dividir entre el visor que seria el mapa y otra seccion previa que seria la creacion o visita de los spots. Entre ellos tendriamos uno global por defecto que es el que tenemos ahora mismo.
> En la primera pantalla, tiene que tener un diseño atractivo que permita el CRUD de los spots teniendo por defecto el que comentamos como global.
> El usuario puede crear uno nuevo y sobre ese las fotos que se hagan deben estar asociadas al mismo. Esta asociacion debe ser por geolocalizacion y tambien el usuario puede agregar fotos a un spot por si alguien se la pasa

Expo Router con Mis spots, pantalla de spot, formulario y mapa. Spots con nombre, punto y radio; asignación por GPS y a mano. → [ADR-0013](https://github.com/palices/daspot/blob/develop/docs/adr/0013-expo-router.md), [ADR-0014](https://github.com/palices/daspot/blob/develop/docs/adr/0014-spots-del-usuario-y-asignacion-por-gps.md).

**Global = toda la galería**

> La sección de global que tienes arriba en la aplicación o que hemos puesto en la aplicación global debería, una vez dado el permiso de todas las fotografías, intentar geolocalizarlas en el mapa. ¿De acuerdo? Decir global lo que te va a permitir es ver todas las fotografías a nivel geolocalizadas dentro del mapa. No tienen que ver con los diferentes spots, son cosas diferentes. Global en sí es un spot, pero es un spot de todas las imágenes y vídeos. ¿De acuerdo?

Índice de toda la galería importado en segundo plano, separado de los spots. → [ADR-0015](https://github.com/palices/daspot/blob/develop/docs/adr/0015-global-indice-de-la-galeria.md).

**Spots como eventos**

> Otra cosa, aunque el spot en sí, tú puedas meter o añadir fotos, si las fotos tienen una geolocalización diferente, se deberían mostrar en el mapa como que pertenecen a ese spot ¿de acuerdo? O que han sido añadidas a ese spot. Por ejemplo, si tú te creas un spot llamado Runner Night o evento cumpleaños o cumpleaños de no sé quién o fiesta de fin de año, tú puedes añadir muchas fotos a ese spot, ¿de acuerdo? En el sitio donde estás. Pero, por ejemplo, si te mueves a otro sitio diferente y haces una fotografía y la añades a ese spot, la localización de esa fotografía debe estar fuera del spot, ¿sabes? Marcado como si fuera de ese spot en concreto. ¿De acuerdo?

Cada foto conserva su ubicación real y se pinta en el mapa con el color de su spot. → [ADR-0016](https://github.com/palices/daspot/blob/develop/docs/adr/0016-spots-como-eventos.md).

## 7. Marca DaSpot

**Nuevo nombre**

> vamos a cambiar el nombre de la app de DaFishing a DaSpot que creo le pega mas

Nombre, paquete `com.daspot.app`, esquema, base de datos, álbum y textos. → [ADR-0017](https://github.com/palices/daspot/blob/develop/docs/adr/0017-renombrar-a-daspot.md).

**Logo**

> el logo tambien tenemos que cambiarlo por algo intuitivo para este tipo de app

> el logo no tiene por que ser un pescado ya que los spots pueden ser de cualquier tipo (fiesta, cumpleaños, evento deportivo, reunion de amigos, reunion ejecutiva, etc...)

Chincheta de mapa con una cámara, generada desde SVG con sharp; textos genéricos ("visitas"). → [ADR-0024](https://github.com/palices/daspot/blob/develop/docs/adr/0024-iconos-generados-desde-svg.md).



---
Fuente: docs/prompts.md; extracto desde ### 18.1..

### 18.1. Una rama por cambio, todo en local

> Sí, push

El cierre `05c6d72` ya estaba subido.

> estamos usando siempre la misma rama para todo. Yo creo que deberíamos empezar a crear una rama por cada modificación que vayamos haciendo. Esto quiero que me metas en Claude.md, Claude.md. O donde corresponda, para que se tenga en cuenta que por cada requerimiento nuevo que yo le pida, más bien que yo te pida, tienes que trabajar en una rama nueva, para no estar siempre trabajando sobre la misma rama. Y luego, si está todo bien, solicitas el merge a la rama develop.

> [Y que sea la principal] [PR en GitHub, fusionas tú] [Todo lo que acabe en commit] [tipo/descripcion]

> Muéstrame los requisitos de arquitectura del proyecto.

Regla H3 del harness: una rama por requerimiento desde `develop` (creada desde `feat/captura-foto-gps` y principal en GitHub) y pull request contra `develop` ([ADR-0121](https://github.com/palices/daspot/blob/develop/docs/adr/0121-una-rama-por-requerimiento.md)). Y resumidos los requisitos de arquitectura.

> Sí, commit y PR

Commit `9bc97a3` y PR #1 contra `develop`.

> ya está

PR #1 fusionado (`9e932ad`) y `develop` local al día.

> Develop tiene todos los cambios que se hicieron en la rama de Docs y la rama anterior, que era la de Feature, no me acuerdo del nombre.

Comprobado: `develop` tiene todo lo de `feat/captura-foto-gps` y de `docs/ramas-por-requerimiento`.

> Una vez hecho el merge, se tiene que pedir permiso para borrar la rama que se ha usado para desarrollar esa actividad, porque si no esto se va a llenar de ramas y va a ser complicado el mantenimiento. Pero siempre y cuando se haya hecho el merge.

> [Sí, bórrala] [Sí, commit y PR]

Borrar la rama tras el merge, solo si está fusionada y con permiso ([ADR-0122](https://github.com/palices/daspot/blob/develop/docs/adr/0122-borrar-la-rama-tras-el-merge.md)); `docs/ramas-por-requerimiento` borrada, y commit `b5cf477` con su PR #2.

> Bórrala cuando quieras, ya está fusionada. Compruébalo antes.

No se borró: el PR #2 seguía abierto y `b5cf477` no estaba en `develop`.

> Esta regla siempre tiene que aplicarse en local, nunca en GitHub. El usuario es el que va a decidir cuándo se sube a GitHub, pero todo el manejo de ramas y demás se hará siempre en local.

> [Merge en local, lo hago yo] [Lo decides tú en GitHub]

Todo el manejo de ramas, en local y sin pull request: el agente fusiona con `git merge --no-ff` cuando se le pide ([ADR-0123](https://github.com/palices/daspot/blob/develop/docs/adr/0123-ramas-solo-en-local.md)).

> Commit y merge

Commit `5c3f60e` y merge `56fa222`.

> Sí, bórrala

`docs/ramas-solo-en-local` borrada en local.

> quien o cuando se lanzan los reportes?

> me refiero a los reports de aquitectura y codigo y la generacion de la sintesis

Ninguno se lanza solo: la revisión de código y arquitectura, con su síntesis, solo con `/revision-codigo-arquitectura`.

[Esa noche, el usuario añadió por su cuenta el panel de estado del proyecto en `dashboard/`: `1f0d0f5`, `59d1f7a` y `ca4c8db`.]



---
Fuente: docs/prompts.md; extracto desde ### 22.1..

### 22.1. Commits, merges y pushes

> Cierra la rama

Con la skill `cerrar-rama` ([ADR-0150](https://github.com/palices/daspot/blob/develop/docs/adr/0150-skill-cerrar-rama.md)), con `tsc`, lint y `npm test` en verde (360 pruebas): commit en `feat/visor-girado-y-zoom` «feat: el visor de lado con el acelerómetro y zoom de las fotos (ADR-0151)», con ADR-0151, P38, `src/visor.ts` y sus pruebas, `expo-sensors`, las licencias y estas líneas. Comprobado en el S25.

Merge de `feat/visor-girado-y-zoom` en `develop` (`6b3972f`, `--no-ff`). Comprobado que todo está en `develop` (`git merge-base --is-ancestor` y nada en `develop..rama`), rama `feat/visor-girado-y-zoom` borrada en local (`git branch -d`, estaba en `65a93d2`). Sin push.



---
Fuente: docs/prompts-aux.md; extracto desde **Prompts que dieron forma a la arquitectura**.

**Prompts que dieron forma a la arquitectura** (redactados). La arquitectura hexagonal viene del PRD del MVP y quedó como ADR-0011 al registrar las decisiones (§9); estos son los prompts que la revisaron:

> Resume los requisitos de arquitectura del proyecto: las capas, qué puede importar cada una y qué ADR las fijan.

Origen: §18.1 («Muéstrame los requisitos de arquitectura del proyecto»).

> Revisa el código y la arquitectura con dos agentes independientes y dime, para cada etapa del plan de corrección, si mejora la app de forma visible o es solo pureza de diseño, para decidir qué se hace antes de publicar.

Origen: §23.2 («/revision-codigo-arquitectura» y «¿estas etapas son necesarias para mejorar la app o es solo purismo de coder?»). Resultado: ADR-0152 a ADR-0154.

---

## 7. Modelo de datos

Todo vive en SQLite en el móvil (`src/db.ts`, versión de esquema 13). Las fotos no se copian: se referencian por su ID en la galería. El token de Traccar va en el almacén seguro del sistema, fuera de SQLite.

```mermaid
erDiagram
    spots ||--o{ medios : "contiene"
    spots ||--o{ recorridos : "graba"
    recorridos ||--o{ puntos_recorrido : "posiciones"
    spots ||--o{ en_marcha : "periodos activos"
    spots ||--o{ fotos_externas : "fotos de Cerca guardadas"
    spots {
        int id PK
        text tipo "spot o ruta"
        text nombre
        real latitud
        real longitud
        real radio_m
        text trazado
        text trazado_sin_senal
        text categoria
        int color
        text precision_linea
    }
    medios {
        text id_galeria PK
        text tipo "foto o video"
        text origen "app o galeria"
        real latitud
        real longitud
        int capturado_en
        int spot_id FK
        int asignado_a_mano
        int situado_por_recorrido
    }
    recorridos {
        int id PK
        int spot_id FK
        int inicio
        int fin
        text trazado
    }
    puntos_recorrido {
        int recorrido_id FK
        int hora
        real latitud
        real longitud
        real precision_m
    }
    galeria {
        text id_galeria PK
        text tipo
        real latitud
        real longitud
        int capturado_en
    }
    fotos_externas {
        text uri PK
        int spot_id FK
        text fuente
        text autor
        text licencia
    }
    consultas_cerca {
        text clave PK
        int consultado_en
        text respuesta
    }
    ajustes {
        text clave PK
        text valor
    }
```

Las migraciones van con `PRAGMA user_version` ([ADR-0020](https://github.com/palices/daspot/blob/develop/docs/adr/0020-migraciones-sqlite.md)). Principales versiones:

| Versión | Cambio | Decisión |
| --- | --- | --- |
| 1–3 | Fotos copiadas a la app; después, la galería leída sin copiar y spots calculados solos | ADR-0004, ADR-0006, ADR-0007 |
| 4 | Spots creados por el usuario y medios por referencia a la galería | ADR-0014 |
| 6 | Tipo `spot` / `ruta` | ADR-0041 |
| 8 | Cerca: fuente, actividad, trazado y enlace; fotos de fuera; caché de consultas | ADR-0054, ADR-0056 |
| 9 | Fotos situadas por el recorrido | ADR-0082 |
| 10 | Todas las posiciones del GPS y precisión de la línea | ADR-0084 |
| 11–12 | Color, estilo y grosor de la línea; categoría del spot | ADR-0088, ADR-0091 |
| 13 | Tramos sin señal GPS | ADR-0107 |

**Prompts que dieron forma a los datos** (redactados):

> Global no es un spot normal: es el índice de toda la galería con ubicación, importado en segundo plano y separado de los spots que crea el usuario.

Origen: §6 («Global = toda la galería»). Resultado: tabla `galeria`, ADR-0015.

> Las fotos que se añaden a un spot conservan su ubicación real aunque queden fuera de su radio: un spot puede ser un evento que se mueve (un cumpleaños, una fiesta de fin de año). En el mapa se pintan con el color de su spot.

Origen: §6 («Spots como eventos»). Resultado: `medios.asignado_a_mano` y la ubicación real de cada medio, ADR-0016.

> Separa las posiciones del GPS de la línea que se dibuja. Guarda todas las posiciones del recorrido con su hora (una cada 2, 5 o 10 s, según el nivel del GPS elegido) para situar por la hora las fotos que no traen ubicación, y genera la línea a partir de ellas con una precisión que el usuario elige por ruta: todas las posiciones, una cada 3 m o una cada 10 m.

Origen: §12.9 (prompts sobre el nivel Máximo y la precisión de la línea). Resultado: `puntos_recorrido`, `spots.precision_linea`, ADR-0084.

---



---
Fuente: docs/prompts-aux.md; extracto desde ### W1..

### W1. Especificación: el PRD como fuente de verdad

**Fase:** producto y arquitectura · **Origen:** §9, §12.8 y §17.4

1. El PRD inicial era un borrador; se alineó con lo construido.
2. Cada decisión técnica pasó a ser un ADR, con su cadena de sustituciones.
3. Se invirtió la precedencia: **el PRD manda** sobre el código.
4. El PRD se repartió por funciones, con escenarios comprobables y una prueba que lo vigila.

> Actualiza el PRD con las funciones construidas hasta ahora. El PRD inicial era un borrador y algunas funciones nuevas lo contradicen; resuelve cada contradicción a favor de lo que hace hoy la app.

> Recorre toda la conversación y crea en `docs/adr/` un ADR, en formato Nygard, por cada decisión técnica tomada. Si una decisión sustituye a otra, marca la anterior como «Sustituida por» y enlaza la nueva («Sustituye a»). Mantén un índice en `docs/adr/README.md`. A partir de ahora, cada cambio técnico crea su ADR.

> Cambia la regla de precedencia: desde hoy **el PRD manda** sobre la app. Si el código no lo cumple, se corrige el código; si se decide algo que lo contradice, primero se actualiza el PRD y después el código.

> Valora qué aporta OpenSpec a este proyecto, que ya es brownfield y tiene PRD, ADR, backlog y revisiones. Quédate solo con lo útil: reparte el PRD en un índice con lo transversal y la tabla «Dónde está cada función», y un fichero por función con sus RF y escenarios CUANDO… ENTONCES…, con una prueba que falle si el reparto se descuadra.

**Resultado:** PRD v4, 154 ADR, [prd/](https://github.com/palices/daspot/blob/develop/docs/prd/) con 13 funciones y `tests/prd.test.ts` ([ADR-0119](https://github.com/palices/daspot/blob/develop/docs/adr/0119-prd-repartido-por-funciones.md)).



---
Fuente: docs/prompts-aux.md; extracto desde ### W5..

### W5. Calidad y entrega: revisión adversarial, Git en local y release

**Fase:** revisión y despliegue · **Origen:** §11.9, §12.3, §17.1, §17.5, §18.1 y §21.3

1. Al cerrar cada sesión, un revisor adversarial intenta rechazar lo hecho.
2. Lo que impide publicar se acumula en una lista viva.
3. Seguridad OWASP con cadencia fija y por grupos según lo cambiado.
4. Una rama por desarrollo, todo en local, merge con comprobaciones.
5. Release compilada en local con una guía reproducible por otro agente.

> Crea la skill `cerrar-sesion`: hace los commits pendientes, lanza un subagente `adversarial-revisor` que revisa a fondo el código de la sesión sin complacencia (cita fichero y línea, da escenarios de fallo e intenta rechazar el trabajo) y reescribe `docs/reanudar-sesion.md` como único fichero de continuidad, exhaustivo para retomar desde otro modelo o plataforma.

> De todos los hallazgos de las revisiones adversariales, de seguridad y de arquitectura, haz una tabla con los que impiden publicar o no son aceptables en producción. Guárdala en `docs/antes-de-produccion.md` como documento vivo: cada fila se quita al arreglarla.

> Automatiza la revisión OWASP: crea un subagente revisor de seguridad (MASVS v2.1, perfil MAS-L1 + PRIVACY, y Mobile Top 10 2024) y una skill que decida el alcance: completa si la última tiene 15 días o más; si no, solo los grupos MASVS que tocan los ficheros cambiados.

> Cada especificación o desarrollo nuevo va en una rama propia desde `develop` (`tipo/descripcion`), y todo lo que pida dentro de ese desarrollo va en esa misma rama. Todo el manejo de ramas es en local, sin pull requests: merge `--no-ff` solo cuando lo pida y tras `tsc`, lint y pruebas; borrado solo si está fusionada y con mi permiso.

> Crea la skill `cerrar-rama`: commit de lo pendiente, `tsc` + lint + `npm test`, merge `--no-ff` en `develop` y borrado de la rama solo tras comprobar que todo lo hecho en ella está en `develop`. Ante cualquier fallo, para y avisa.

> Compila la release e instálala en el móvil, y documenta cada paso (carpetas, comandos, variables de entorno, códigos de salida y errores conocidos) con el detalle suficiente para que otro agente lo reproduzca sin ayuda.

**Resultado:** 9 revisiones adversariales ([revision-adversarial/](https://github.com/palices/daspot/blob/develop/docs/revision-adversarial/README.md)), 3 de código y arquitectura ([reports/](https://github.com/palices/daspot/blob/develop/docs/reports/README.md)), 26 hallazgos de seguridad, [antes-de-produccion.md](https://github.com/palices/daspot/blob/develop/docs/antes-de-produccion.md), la regla H3, las decisiones [ADR-0120](https://github.com/palices/daspot/blob/develop/docs/adr/0120-revision-de-seguridad-cada-15-dias.md) (seguridad cada 15 días), [ADR-0123](https://github.com/palices/daspot/blob/develop/docs/adr/0123-ramas-solo-en-local.md) y [ADR-0126](https://github.com/palices/daspot/blob/develop/docs/adr/0126-una-rama-por-desarrollo-no-por-peticion.md) (ramas) y [ADR-0150](https://github.com/palices/daspot/blob/develop/docs/adr/0150-skill-cerrar-rama.md) (`cerrar-rama`), y la guía [compilar-android.md](https://github.com/palices/daspot/blob/develop/docs/compilar-android.md).

---



