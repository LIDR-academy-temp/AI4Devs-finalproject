# DaSpot — especificación y memoria del proyecto

DaSpot permite organizar fotos y vídeos por lugares, eventos y rutas, y volver a esos recuerdos desde el mapa. Aquí explico la idea, las funciones de la app y las decisiones que he tomado durante su desarrollo. También incluyo la [documentación del proyecto](docs/README.md) y los [prompts del desarrollo](prompts.md).

## Índice

0. [Ficha del proyecto](#0-ficha-del-proyecto)
1. [Descripción general del producto](#1-descripción-general-del-producto)
2. [Arquitectura del sistema](#2-arquitectura-del-sistema)
3. [Modelo de datos](#3-modelo-de-datos)
4. [Especificación de la API](#4-especificación-de-la-api)
5. [Historias de usuario](#5-historias-de-usuario)
6. [Tickets de trabajo](#6-tickets-de-trabajo)
7. [Pull requests](#7-pull-requests)

## 0. Ficha del proyecto

### 0.1. Tu nombre completo

**Tony Florido.**

### 0.2. Nombre del proyecto

**DaSpot**

### 0.3. Descripción breve del proyecto

Con DaSpot puede reunir las fotos y vídeos de un cumpleaños, un concierto o un viaje, ver dónde se hicieron y recorrerlos en el mapa. También puede guardar una ruta, hacer fotos sin salir de la app y preparar un PDF para conservarlo o compartirlo.

### 0.4. URL del proyecto

La aplicación está en desarrollo y todavía no está publicada. Por ahora la pruebo instalando el APK en Android. Tengo pendiente añadir el enlace a una demo actualizada.

### 0.5. URL o archivo comprimido del repositorio

[Repositorio de DaSpot](https://github.com/palices/daspot). El repositorio es privado; para acceder al código y probar la aplicación, es necesario solicitar acceso.

## 1. Descripción general del producto

### 1.1. Objetivo

Tenemos muchas fotos en el móvil, pero encontrar las de un lugar, una celebración o un viaje no siempre es fácil. Con DaSpot puede abrir el mapa, elegir ese lugar o ese momento y volver a ver lo que pasó allí, sin tener que ordenar toda la galería a mano.

La app se organiza alrededor de tres ideas:

- **Global:** puede explorar toda su galería y ver en el mapa las fotos y vídeos que tienen ubicación, sin duplicar los archivos del móvil.
- **Spots:** puede crear un lugar o un evento con un nombre, un punto y un radio. Puede ser un cumpleaños, una fiesta, una visita, una actividad, un evento deportivo, un concierto o un viaje. Si la celebración continúa en otro sitio, sus fotos pueden seguir en el mismo spot y conservar dónde se hicieron realmente.
- **Rutas:** puede guardar un recorrido con su punto de salida y sus fotos, ya sea en bici, a pie, corriendo, en coche o moto, en barco o kayak, en tren o bus, o esquiando. Las rutas no tienen el radio de un spot: reúnen las fotos hechas desde ellas, durante la marcha o añadidas a mano.

DaSpot está pensado para quienes quieren ordenar y recordar sus lugares, celebraciones, viajes y actividades. Puede empezar con las fotos que ya tiene o crear un evento nuevo. También puede añadir fotos sin ubicación o recibidas de otra persona, aunque no aparecerán situadas en el mapa hasta que tengan una posición.

La idea fue creciendo hasta abarcar todo tipo de lugares y eventos. Ese cambio dio lugar al nombre DaSpot y quedó recogido en [ADR-0017](docs/adr/0017-renombrar-a-daspot.md). Las categorías de [spots](docs/specs/spec-spots.md) y los tipos de [rutas](docs/specs/spec-rutas.md) permiten organizar esos distintos usos.

Quiero comprobar si organizar los recuerdos así resulta útil y hace que volvamos a consultarlos. Las cifras de beta del PRD son una propuesta de validación, no resultados que ya haya conseguido ni un calendario confirmado.

### 1.2. Características y funcionalidades principales

| Funcionalidad | Qué puede hacer | Estado |
| --- | --- | --- |
| Global | Puede ver su galería en el mapa, agrupada al alejarse, sin copiar los originales | Hecho; falta medir el rendimiento objetivo |
| Spots | Puede crear lugares y eventos, añadir fotos y consultar su historia por años y visitas | Hecho; algunos filtros pendientes |
| Rutas | Puede elegir uno de ocho tipos, marcar la salida y reunir las fotos del recorrido | Hecho |
| Mapa y Cerca | MapLibre, panel deslizante y consulta de fuentes abiertas | Construido; mapa offline pendiente |
| SpotCam | Foto y vídeo dentro de DaSpot, guardados en su álbum | Código construido; validación en móvil parcial |
| En marcha y Sígueme | Puede incorporar las fotos de la cámara del móvil por su hora y guardar el recorrido GPS | Hecho; quedan incidencias de seguimiento y guardado |
| PDF | Puede guardar o compartir un spot o ruta propios con mapa y fotos; los vídeos se cuentan, pero no se incluyen | Probado en S25; quedan límites y avisos por corregir |
| Tutorial y ajustes | Tutorial sobre controles reales, siete idiomas y modo claro/oscuro/automático | Construido; comprobación en móvil parcial |
| Mini webs | Podrá compartir un spot mediante un enlace que se abra sin instalar la app | Pendiente |
| Traccar | Localizadores GPS externos | Retirada decidida; fuera del alcance de primera versión |

He decidido dejar los localizadores Traccar fuera de la primera versión para simplificar la publicación ([ADR-0155](docs/adr/0155-sin-localizadores-gps-en-la-primera-version.md)). La retirada y las pruebas completas en móvil siguen formando parte del trabajo pendiente de cierre.

### 1.3. Diseño y experiencia de usuario

Al abrir DaSpot aparece el mapa. Desde el panel inferior puede entrar en Global, elegir uno de sus spots, abrir una ruta o consultar lo que ha guardado de Cerca. Si mantiene pulsado un punto del mapa, puede crear allí un spot o el inicio de una ruta.

Por ejemplo, para un cumpleaños puede crear un spot y reunir sus fotos, incluidas las que le pasan otras personas. Si la celebración continúa en otro lugar, las fotos siguen perteneciendo al cumpleaños, pero cada una conserva su posición real. Más adelante puede volver a esa visita desde la historia del spot.

Para una excursión puede crear una ruta. Al ponerla en marcha, las fotos que haga con la cámara del móvil se incorporan al volver a DaSpot según la hora de captura. Con Sígueme puede guardar también el recorrido y situar por la hora las fotos sin GPS, sin cambiar sus archivos originales. Solo puede tener un spot o ruta en marcha a la vez.

Para hacer una foto desde DaSpot puede abrir SpotCam: la cámara ocupa el lugar del mapa y mantiene abajo la referencia del spot o ruta. Al terminar puede volver al mapa, explorar las fotos y abrirlas a pantalla completa. En sus spots y rutas también puede preparar un PDF con el mapa y una página por foto. Compartir como mini web sigue pendiente.

```mermaid
flowchart LR
    A[Permiso de galería] --> B[Mapa y Global]
    B --> C[Crear o elegir spot o ruta]
    C --> D{Iniciar marcha}
    D -->|Aceptar| E[GPS y captura]
    D -->|Cancelar| F[Ficha e historia]
    E --> F
    F --> G[PDF y compartir voluntariamente]
```

He dado prioridad al mapa, las fotos, los iconos grandes y los textos sencillos. Reviso las decisiones de diseño antes de llevarlas a la app. Me falta añadir las capturas y el videotutorial de la versión actual.

Vídeo de demostración de DaSpot: [ver en YouTube](https://youtu.be/Gffpmqee2jw?si=WaxZ69AuKY1KXfef).

### 1.4. Instrucciones de instalación

Para probar la app hay que usar el **repositorio de código**, porque aquí solo he incluido documentación. He dejado los pasos completos en [compilar Android](docs/compilar-android.md).

1. Obtener acceso al repositorio de la aplicación. El entorno registrado usa Windows 11, Node 24.16.0, npm 11.16.0, JDK 21, Android SDK plataforma 37, NDK 27.1.12297006 y CMake 4.1.2.
2. Instalar dependencias desde su raíz con `npm ci`; `postinstall` aplica los parches. Mapillary requiere un token público de cliente local; sin él, Cerca funciona sin esa fuente. No se distribuye `.env.local`.
3. Ejecutar `npx tsc --noEmit`; establecer `$env:CI = '1'` y ejecutar `npx expo lint` y `npm test`.
4. Preparar la copia de compilación fuera de Documentos siguiendo la guía. Generar Android con `npx expo prebuild --platform android --no-install`. La sincronización de la guía borra sobrantes: aplicarla exclusivamente a la copia de compilación indicada, nunca a esta entrega.
5. Dentro de `android`, ejecutar `gradlew.bat app:assembleDebug -x lint -x test --configure-on-demand --build-cache -PreactNativeArchitectures=arm64-v8a`. Instalar el APK debug con `adb install -r`.
6. Arrancar Metro en el código original con `npx expo start -c --port 8081`, sin `CI`; configurar `adb reverse tcp:8081 tcp:8081` y abrir el development client según la guía. Expo Go no valida los módulos nativos de esta app Android.
7. Para uso sin Metro, sustituir `app:assembleDebug` por `app:assembleRelease` e instalar el APK release. La firma de depuración documentada impide considerarlo listo para producción.

SQLite se inicializa mediante el proveedor de la app y `migrar()`, con `PRAGMA user_version`; no requiere servidor. Tampoco hay backend propio que arrancar en la versión local. La semilla opcional `npm run pruebas:ruta` genera diez fotos con GPS y fecha para desarrollo; no se incluye aquí. Actualizar con `install -r` conserva datos; desinstalar no es un procedimiento de migración.

## 2. Arquitectura del sistema

### 2.1. Diagrama de arquitectura

En el [índice de ADR](docs/adr/README.md) he reunido 32 decisiones sobre arquitectura, datos y funcionamiento: por qué elegí Expo y React Native, cómo separé las capas, cómo guardo los datos y cómo encajan el mapa, la cámara y el GPS.

```mermaid
flowchart TB
    UI[React Native y Expo Router] --> UC[Casos de uso]
    UI --> PP[Presentación pura]
    UC --> DOM[Dominio TypeScript]
    PP --> DOM
    UC --> DB[SQLite local]
    UC --> GAL[Galería del sistema]
    UC --> NAT[Cámara, ubicación y notificaciones]
    UC --> EXT[Adaptadores de fuentes externas]
    UI --> MAP[MapLibre y teselas]
    BG[Tareas GPS] --> UC
    UC -. Futuro .-> W[Worker de publicación]
    W -. Futuro .-> D1[Cloudflare D1]
    W -. Futuro .-> R2[Cloudflare R2]
```

He planteado una arquitectura hexagonal, pero todavía no he completado esa separación. Ahora trabajo por capas, con **puertos mayoritariamente implícitos**: varios casos de uso llaman directamente a sus adaptadores. En ADR-0152 acepto parte de esta deuda hasta publicar y planteo separar ubicación y cámara. Esa decisión no significa que el refactor esté terminado; la revisión del 3 de diciembre aún señala dependencias de Expo y falta de puertos explícitos.

El dominio puro facilita probar asignaciones, recorridos y fechas sin móvil. Los adaptadores concentran almacenamiento y servicios. El coste es más estructura; la deuda actual reduce el aislamiento de pruebas y hace más arriesgados los cambios en la pantalla principal. Fuente: [ADR-0152](docs/adr/0152-capas-reales-y-puertos-implicitos-hasta-publicar.md). Las comprobaciones independientes están en los [reports de código y arquitectura](docs/reports/README.md).

### 2.2. Descripción de componentes principales

| Componente | Tecnología y responsabilidad |
| --- | --- |
| Interfaz | Expo SDK 58, React Native 0.88, TypeScript y Expo Router |
| Dominio | Funciones puras de asignación, visitas, marcha, recorridos y mapa |
| Presentación pura | Colores, iconos, idioma, tutorial, visor y PDF; comprobables con Node |
| Aplicación | `diario`, `importar`, `alrededor` y `rutaEnPdf`: orquestación |
| Persistencia | `expo-sqlite`; `daspot.db`, esquema documentado v13 |
| Medios | `expo-media-library`, `expo-camera` y parches nativos |
| GPS | `expo-location`, `expo-task-manager` y notificación de seguimiento |
| Mapa y fuentes | MapLibre, OpenFreeMap, OSM/Overpass, Wikimedia, Wikidata y Mapillary |
| Exportación | MapLibre sin pantalla, `expo-image-manipulator`, `expo-print` y `expo-sharing` |

### 2.3. Descripción de alto nivel del proyecto y estructura de ficheros

He organizado el proyecto así:

```text
dspot-app/
  src/
    app/             Pantallas y navegación
    componentes/     Interfaz reutilizable
    textos/          Siete idiomas
    *.ts             Dominio, presentación, casos de uso y adaptadores
  tests/             Pruebas node:test
  assets/            Recursos visuales
  plugins/           Configuración nativa
  patches/           Parches de dependencias
  scripts/           Herramientas y datos de prueba
  android/           Generado mediante prebuild
  docs/              PRD, ADR, revisiones y prompts
```

Las capas se distinguen por responsabilidad e imports, no por una carpeta para cada una. Android se genera desde configuración, plugins y parches. Esta entrega solo contiene los dos documentos principales y `docs/`.

### 2.4. Infraestructura y despliegue

```mermaid
flowchart LR
    PC[Windows: dependencias y comprobaciones] --> COPY[Copia fuera de Documentos]
    COPY --> BUILD[Expo prebuild y Gradle]
    BUILD --> APK[APK Android]
    APK --> PHONE[Móvil mediante adb install -r]
    METRO[Metro en desarrollo] -. USB 8081 .-> PHONE
    PHONE --> SERVICES[Teselas y fuentes de Cerca]
```

Por ahora compilo e instalo la app en local, sin EAS. Antes de publicarla me quedan la firma propia, la preparación de la tienda y los bloqueos recogidos en las revisiones. He previsto Cloudflare Workers/D1/R2 para las mini webs, pero ese backend sigue pendiente. También quedan MapTiler y los mapas offline.

### 2.5. Seguridad

Guardo los datos principales en el móvil y uso referencias a la galería para evitar duplicar fotos. La app pide permisos según la función e incluye avisos para Cerca y el PDF. El mapa, las búsquedas y Cerca necesitan comunicarse con servicios externos; por eso también tengo que explicar qué información se envía en cada caso.

Antes de publicar me quedan problemas por resolver: enlaces que pueden abrir la cámara, accesos rápidos que pueden activarse desde otra app, consentimiento de Cerca, avisos del PDF, firma propia, política de privacidad y migraciones. Los tengo recogidos en [antes de producción](docs/antes-de-produccion.md). También he dejado la [matriz de seguridad](docs/matriz_seguridad.md), el [modelo de amenazas](docs/seguridad/owasp/alcance-y-modelo-de-amenazas.md) y la [lista OWASP antes de publicar](docs/seguridad/owasp/antes-de-publicar.md).

### 2.6. Tests

He creado 19 archivos de tests para comprobar la asignación de fotos, los recorridos GPS, el mapa, el visor, Cerca, el PDF, el tutorial y otras reglas de la app. En [Tests de DaSpot](docs/tests.md) puede consultar qué comprueba cada archivo, ejemplos concretos y los comandos para ejecutarlos.

En el cierre del visor del 2 de diciembre pasaron **360 pruebas**, la comprobación de TypeScript y el lint. También probé el visor en el S25. Esa es la fecha de referencia de estos resultados.

| Área | Ejemplos documentados |
| --- | --- |
| Asignación | Pertenencia por radio y asignación manual |
| Sígueme | Niveles GPS, saltos, suavizado y línea |
| Mapa | Selección y posición de chinchetas |
| Visor | Giro y zoom mediante lógica pura |
| PRD | Consistencia de RF entre índice y documentos funcionales |

Las pruebas puras no validan por sí solas cámara, permisos, segundo plano, migraciones o rendimiento en dispositivos. Evidencia: [extractos del registro](docs/evidencias-prompts.md).

## 3. Modelo de datos

### 3.1. Diagrama del modelo de datos

Modelo local contrastado con documentación y lectura del esquema de `src/db.ts`. **FK representa relación lógica**: el DDL consultado no declara restricciones `FOREIGN KEY` ni cascadas automáticas.

```mermaid
erDiagram
    spots o|--o{ medios : asigna
    spots ||--o{ en_marcha : activa
    spots ||--o{ recorridos : registra
    recorridos ||--o{ puntos_recorrido : contiene
    spots ||--o{ fotos_externas : conserva
    spots {
        INTEGER id PK
        TEXT nombre
        TEXT tipo
        REAL latitud
        REAL longitud
        REAL radio_m
    }
    medios {
        TEXT id_galeria PK
        INTEGER spot_id FK "nullable; relación lógica"
        TEXT tipo
        INTEGER capturado_en
    }
    en_marcha {
        INTEGER id PK
        INTEGER spot_id FK
        INTEGER inicio
        INTEGER fin
    }
    recorridos {
        INTEGER id PK
        INTEGER spot_id FK
        INTEGER inicio
        INTEGER fin
        TEXT trazado
    }
    puntos_recorrido {
        INTEGER recorrido_id FK
        INTEGER hora
        REAL latitud
        REAL longitud
        REAL precision_m
    }
    fotos_externas {
        TEXT uri PK
        INTEGER spot_id FK
        TEXT fuente
    }
    galeria {
        TEXT id_galeria PK
        TEXT tipo
        INTEGER capturado_en
    }
    ajustes {
        TEXT clave PK
        TEXT valor
    }
    consultas_cerca {
        TEXT clave PK
        INTEGER consultado_en
        TEXT respuesta
    }
```

### 3.2. Descripción de entidades principales

`NN` indica `NOT NULL`; los demás campos admiten `NULL`. Las PK enteras son autoincrementales. Fechas en milisegundos; coordenadas en grados. Los enumerados son convenciones de aplicación, no restricciones `CHECK` observadas.

| Entidad | Atributos y restricciones |
| --- | --- |
| `spots` | `id INTEGER PK`; `nombre TEXT NN`; `latitud`, `longitud`, `radio_m REAL NN`; `creado_en INTEGER NN`; `tipo TEXT NN DEFAULT 'spot'` (`spot`/`ruta`); opcionales `fuente`, `id_fuente`, `actividad`, `trazado`, `enlace`, `precision_linea`, `estilo_linea`, `grosor_linea`, `categoria`, `trazado_sin_senal TEXT` y `color INTEGER` |
| `medios` | `id_galeria TEXT PK NN`; `tipo`, `origen TEXT NN` (`foto`/`video`, `app`/`galeria`); `latitud`, `longitud`, `precision_m`, `duracion REAL` opcionales; `capturado_en INTEGER NN`; `spot_id INTEGER` opcional; `asignado_a_mano`, `situado_por_recorrido INTEGER NN DEFAULT 0` |
| `galeria` | `id_galeria TEXT PK NN`; `tipo TEXT NN`; `latitud`, `longitud`, `duracion REAL` opcionales; `capturado_en INTEGER NN` |
| `en_marcha` | `id INTEGER PK`; `spot_id`, `inicio INTEGER NN`; `fin INTEGER` opcional |
| `recorridos` | `id INTEGER PK`; `spot_id`, `inicio INTEGER NN`; `fin INTEGER`, `trazado`, `trazado_sin_senal TEXT` opcionales |
| `puntos_recorrido` | `recorrido_id`, `hora INTEGER NN`; `latitud`, `longitud REAL NN`; `precision_m REAL` opcional. Sin PK ni unicidad compuesta declarada |
| `fotos_externas` | `uri TEXT PK NN`; `spot_id INTEGER NN`; `fuente`, `id_fuente`, `autor`, `licencia`, `enlace TEXT NN`; `latitud`, `longitud REAL NN`; `capturado_en INTEGER NN` |
| `consultas_cerca` | `clave TEXT PK NN`; `consultado_en INTEGER NN`; `respuesta TEXT NN`; caché persistente |
| `ajustes` | `clave TEXT PK NN`; `valor TEXT NN`; preferencias y progreso de importación |

Índices no únicos: `galeria(capturado_en)`, `medios(spot_id, capturado_en)`, `fotos_externas(spot_id, capturado_en)`, `recorridos(spot_id, inicio)` y `puntos_recorrido(recorrido_id, hora)`. Un spot puede tener muchos medios y recorridos; un medio tiene como máximo un spot asignado. Global usa `galeria`, sin necesitar un spot persistido. Una visita se calcula agrupando por día local; no tiene tabla. Los originales permanecen en la galería.

Migraciones hasta v13 controladas mediante `PRAGMA user_version`. [ADR-0020](docs/adr/0020-migraciones-sqlite.md) prescribe preservar datos desde v5; la lista de producción advierte que v6, v8, v9 y v10 no son atómicas. Usuarios, publicaciones y medios publicados en D1/R2 son **modelo futuro**, no tablas del SQLite descrito.

## 4. Especificación de la API

La versión actual funciona sin un backend propio. Las pantallas llaman a los casos de uso, que trabajan con SQLite y las funciones del dispositivo. Para el mapa y Cerca uso servicios externos.

Para publicar [mini webs](docs/specs/spec-mini-web.md) tengo previsto incorporar un Worker de Cloudflare. Todavía tengo pendiente definir su contrato OpenAPI y desarrollar el backend.

Quedan tres operaciones principales por formalizar: crear una publicación y autorizar subidas tras validar identidad y límites; consultar una publicación por enlace no adivinable; retirar una publicación y sus objetos. Antes de implementarlas se definirán contratos OpenAPI, errores, permisos, idempotencia y límites. No son una API disponible.

## 5. Historias de usuario

Estas tres historias resumen los usos principales de DaSpot. Cada RF es una historia de usuario y tiene su propio fichero en [docs/requisitos/](docs/requisitos/), con su prioridad, su estado, sus criterios, sus escenarios y sus tickets. La lista completa está en la [tabla de requisitos funcionales del PRD](docs/prd.md#requisitos-funcionales).

### Historia de usuario 1 — Global (RF-02, Must)

**Como** persona con fotos geolocalizadas, **quiero** verlas en el mapa al conceder acceso a la galería, **para** recuperar recuerdos sin mantener álbumes manuales.

- Con permiso completo, importar indexa medios sin duplicar originales.
- Global muestra en el mapa medios con coordenadas; no inventa ubicaciones.
- La importación se realiza por lotes, sin bloquear la interfaz y con continuidad.
- Objetivo pendiente de medir: 10.000 fotos en dos minutos o menos en release.

Estado: construido, rendimiento pendiente. Fuente: [RF-02](docs/requisitos/rf-02-global-en-el-mapa.md), de la capacidad [Global y galería](docs/specs/spec-global-y-galeria.md).

### Historia de usuario 2 — Crear y completar un spot (RF-03/RF-07, Must)

**Como** usuario que visita un lugar o celebra un evento, **quiero** crear un spot y añadir fotos, **para** consultar su historia aunque parte del evento ocurra fuera del radio.

- Crear registra nombre, punto y radio.
- Añadir manualmente conserva las coordenadas reales del medio.
- La asignación manual prevalece frente a reasignaciones automáticas por GPS.
- Borrar un spot no borra los originales de la galería; los efectos sobre recorridos requieren el aviso pendiente identificado por las revisiones.

Estado: construido, con incidencias de avisos y borrado. Fuente: [RF-03](docs/requisitos/rf-03-crear-spots.md) y [RF-07](docs/requisitos/rf-07-anadir-o-quitar-fotos-a-mano.md), de la capacidad [Spots](docs/specs/spec-spots.md).

### Historia de usuario 3 — Registrar una salida (RF-18, Should)

**Como** persona que hace una ruta, **quiero** grabar mi recorrido incluso sin fotos, **para** recordar por dónde pasé y situar los medios que carecen de GPS.

- Aceptar la marcha con ubicación disponible inicia la grabación y muestra su estado.
- Sin permiso o GPS, se explica cómo activarlo y no se afirma que se está grabando.
- Se conservan posiciones cada 10, 5 o 2 segundos según el nivel elegido.
- Las fotos con GPS mantienen sus coordenadas; las deducidas no modifican el archivo original.
- Terminar detiene la grabación; se debe validar pantalla apagada y pérdida de señal.

Estado: construido, validación e incidencias pendientes. Fuente: [RF-18](docs/requisitos/rf-18-sigueme.md), de la capacidad [Sígueme](docs/specs/spec-sigueme.md).

## 6. Tickets de trabajo

Estos son tres trabajos principales: uno de backend, otro de interfaz y otro de base de datos. El backlog completo, con un fichero por ticket que dice a qué RF sirve (o si es transversal) y en qué estado está, está en el [índice de tickets](docs/tickets/README.md).

### Ticket 1 — DOC-BE-01: backend de mini webs

**Tipo:** backend. **Estado:** pendiente. **Prioridad:** alta para RF-12 a RF-15. **Origen:** PRD de mini web.

**Objetivo:** compartir un spot sin instalar la app receptora. **Dependencias:** dominio, identidad con email confirmado, infraestructura Cloudflare y contrato HTTP acordado.

**Trabajo:** especificar hasta tres operaciones principales en OpenAPI; diseñar publicaciones D1 y objetos R2; validar identidad, pertenencia y límites en un Worker; autorizar subidas por archivo sin exponer claves; quitar GPS antes de publicar; servir una página no indexable; implementar retirada y reanudación. Los 300 MB, 150 archivos y 60 segundos de vídeo son límites propuestos en el PRD, pendientes de confirmar.

**Aceptación:** una identidad no confirmada no publica; no se modifican publicaciones ajenas; superar límites se rechaza antes de autorizar subidas; ubicación oculta por defecto; retirar deja el enlace sin contenido y elimina objetos; reintentar no duplica archivos completados.

**Validación y cierre:** pruebas de autorización, límites, interrupciones y retirada; prueba completa app–Worker–D1–R2; documentación de despliegue y observabilidad; revisión de privacidad y costes. No ejecutado en esta entrega.

### Ticket 2 — DOC-FE-01: consentimiento de Cerca completo y revocable

**Tipo:** frontend. **Estado:** pendiente, fila 6 de antes de producción. **Prioridad:** bloqueante según la revisión de origen. **Origen:** S22/S26.

**Objetivo:** explicar qué servicios reciben consultas y permitir retirar la autorización. **Dependencias:** inventario de proveedores y acuerdo de texto y flujo con el usuario conforme a H1.

**Trabajo:** revisar aviso y tutorial; nombrar proveedores y datos enviados; añadir revocación en ajustes; comprobar consentimiento antes de cada envío y precarga; traducir a siete idiomas; impedir que avanzar el tutorial dispare la consulta por sí solo.

**Aceptación:** rechazar no lanza consultas de Cerca; aceptar habilita el alcance explicado; retirar impide nuevas consultas y precargas; el tutorial no fuerza la aceptación ni repite el aviso tras rechazar; se diferencia Cerca de las peticiones del mapa base.

**Validación y cierre:** aceptar, rechazar, revocar, reiniciar y recorrer tutorial; comprobar tráfico de Cerca y persistencia; TypeScript, lint y pruebas del estado; revisión en móvil y actualización de S22/S26 y de la lista de producción.

### Ticket 3 — DOC-DB-01: migraciones SQLite recuperables

**Tipo:** base de datos. **Estado:** pendiente, fila 2 de antes de producción. **Prioridad:** bloqueante. **Origen:** ADR-0020, RA-001 M11 y RA-002 B2.

**Objetivo:** evitar que una interrupción al migrar impida arrancar. **Ámbito:** v6, v8, v9, v10 y `user_version`; preservar spots, medios y recorridos.

**Trabajo:** inventariar esquemas de entrada; agrupar migración y versión en una transacción exclusiva; detectar instalaciones parcialmente migradas antes de repetir `ALTER TABLE`; mantener migraciones posteriores; comunicar errores sin recomendar borrar datos.

**Aceptación:** actualizar desde cada versión admitida conserva datos y alcanza v13; interrumpir permite reintentar sin `duplicate column`; repetir arranque en v13 no cambia datos; un fallo no deja la versión adelantada respecto al esquema.

**Validación y cierre:** fixtures SQLite por versión, fallos inyectados y comparación de filas; actualización sobre instalación de desarrollo con datos no personales; revisar concurrencia GPS, actualizar el hallazgo y documentar recuperación. No ejecutar sobre la base personal del usuario.

## 7. Pull requests

Durante el desarrollo abrí **dos PR**. Después cambié el flujo para integrar las ramas en local. Incluyo las dos PR y un ejemplo de esa integración local, con el estado registrado en cada cierre.

### Pull Request 1 — Una rama por requerimiento

- PR #1; commit `9bc97a3`; rama `docs/ramas-por-requerimiento`, destino `develop`.
- Problema: se usaba la misma rama para todo. Cambio: separar requerimientos y solicitar integración mediante PR, ADR-0121.
- Resultado registrado: fusionada como `9e932ad`; comprobado que `develop` contenía las ramas anteriores.
- Validación disponible: registro de integración; el extracto no contiene un informe específico de tests de esta PR.

### Pull Request 2 — Borrar la rama tras el merge

- PR #2; commit `b5cf477`; rama `docs/borrar-rama-tras-merge`.
- Problema: acumulación de ramas. Cambio: comprobar fusión y pedir permiso antes de borrar, ADR-0122.
- Estado registrado: abierta en el documento de continuidad; no se borró la rama al comprobar que el commit aún no estaba en `develop`.
- Validación disponible: comprobación previa al borrado, sin certificación del estado remoto actual.

### Tercera integración — Visor girado y con zoom

Este cambio lo integré en local, sin abrir una tercera PR.

En la rama `feat/visor-girado-y-zoom` añadí el giro con acelerómetro y el zoom de las fotos, junto con su lógica y pruebas. Quedó en el commit `65a93d2` y lo integré con el merge `6b3972f` el 2 de diciembre. Pasaron TypeScript, lint y 360 pruebas, y lo probé en el S25. El detalle está en el [historial de prompts e integraciones](docs/evidencias-prompts.md).
