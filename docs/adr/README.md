# Decisiones de arquitectura de DaSpot

Aquí recojo 36 decisiones que explican cómo he construido y documentado DaSpot: la tecnología, los spots y las rutas, el mapa, el GPS, la cámara, la exportación y la estructura SDD. Cada ADR cuenta el problema, la decisión y sus consecuencias.

Algunas decisiones cambiaron durante el desarrollo. En la cabecera de cada documento puede consultar su estado y los ADR que lo amplían o sustituyen. Una decisión aceptada puede tener implementación o pruebas pendientes; lo indico en su estado.

| ADR | Decisión |
| --- | --- |
| 0001 | [Expo (React Native) con TypeScript como stack de la app](0001-expo-react-native-typescript.md) |
| 0006 | [Leer la galería del móvil sin copiar las fotos](0006-leer-galeria-sin-copiar.md) |
| 0008 | [Development build compilado en local con Android Studio](0008-development-build-local.md) |
| 0010 | [Mapa con MapLibre y teselas de OpenFreeMap](0010-maplibre-openfreemap.md) |
| 0011 | [Organizar el código por capas, hacia una arquitectura hexagonal](0011-arquitectura-por-capas.md) |
| 0013 | [Navegación con Expo Router](0013-expo-router.md) |
| 0014 | [Spots creados por el usuario y asignación por GPS](0014-spots-del-usuario-y-asignacion-por-gps.md) |
| 0015 | [Global como índice de toda la galería, separado de los spots](0015-global-indice-de-la-galeria.md) |
| 0016 | [Spots como eventos: fotos fuera del radio con su ubicación real](0016-spots-como-eventos.md) |
| 0017 | [Renombrar la app a DaSpot](0017-renombrar-a-daspot.md) |
| 0020 | [Migraciones de SQLite](0020-migraciones-sqlite.md) |
| 0022 | [Mantener React Native frente a Kotlin nativo](0022-mantener-react-native.md) |
| 0027 | [Lo que se captura desde un spot entra directamente en él](0027-captura-desde-un-spot-directa.md) |
| 0041 | [Rutas, además de spots, y ruta de prueba para desarrollo](0041-rutas.md) |
| 0054 | ["Cerca": rutas y lugares de fuentes abiertas alrededor de un spot o ruta](0054-cerca-rutas-y-lugares-de-fuentes-abiertas.md) |
| 0055 | [Seguridad con OWASP MASVS: perfil MAS-L1 más privacidad](0055-seguridad-con-owasp-masvs-l1-y-privacidad.md) |
| 0056 | ["Cerca" precargado por teselas, con marca de si hay fotos](0056-cerca-precargado-por-teselas.md) |
| 0067 | [El mapa como pantalla principal, con un panel deslizante](0067-mapa-con-panel-deslizante.md) |
| 0070 | [Arrancar en el mapa y volver a una única instancia](0070-arranque-en-el-mapa-y-retorno-unico.md) |
| 0081 | [La app en varios idiomas](0081-app-en-varios-idiomas.md) |
| 0082 | [«Sígueme», grabar el recorrido con el GPS en una ruta o un spot](0082-sigueme-grabar-el-recorrido-con-el-gps.md) |
| 0084 | [Guardar todas las posiciones del GPS y elegir la precisión de la línea de cada ruta](0084-guardar-todas-las-posiciones-y-precision-de-la-linea.md) |
| 0093 | [Modo claro, oscuro o automático, elegido en Ajustes](0093-modo-claro-oscuro-o-automatico.md) |
| 0107 | [Los tramos sin señal GPS, en recta a trazos, y el aviso «Sin señal GPS»](0107-tramos-sin-senal-gps-a-trazos.md) |
| 0113 | [SpotCam, la cámara dentro de DaSpot, en el sitio del mapa](0113-spotcam-camara-dentro-de-daspot.md) |
| 0114 | [PDF de una ruta, con el mapa y las fotos enlazadas](0114-pdf-de-una-ruta.md) |
| 0117 | [PDF también de los spots](0117-pdf-tambien-de-los-spots.md) |
| 0119 | [El PRD, repartido por funciones y con escenarios](0119-prd-repartido-por-funciones.md) |
| 0124 | [Tutorial interactivo con coach marks propios](0124-tutorial-interactivo-con-coach-marks-propios.md) |
| 0133 | [Reglas que fallaban en la matriz de seguridad](0133-reglas-que-fallaban-en-la-matriz-de-seguridad.md) |
| 0152 | [Capas reales y puertos implícitos hasta publicar](0152-capas-reales-y-puertos-implicitos-hasta-publicar.md) |
| 0153 | [La SpotCam, con su adaptador de cámara; el silencio, por un caso de uso](0153-spotcam-con-adaptador-de-camara.md) |
| 0155 | [Sin localizadores GPS en la primera versión](0155-sin-localizadores-gps-en-la-primera-version.md) |
| 0156 | [Especificaciones funcionales en `docs/specs/`](0156-especificaciones-funcionales-en-specs.md) |
| 0157 | [Historias y tickets como artefactos independientes del SDD](0157-historias-y-tickets-como-artefactos-sdd.md) |
| 0158 | [Un fichero por RF y tickets con una sola trazabilidad](0158-un-fichero-por-rf-y-tickets-con-una-sola-trazabilidad.md) |

## Por dónde empezar

- **Producto:** ADR-0014, 0015, 0016, 0017 y 0041 explican los spots, Global, los eventos y las rutas.
- **Arquitectura:** ADR-0001, 0011 y 0152 explican el stack y la evolución de las capas. ADR-0153 concreta la separación de la cámara.
- **Mapa y fuentes externas:** ADR-0010, 0054, 0056, 0067 y 0070.
- **GPS:** ADR-0082, 0084 y 0107, con grabación, precisión y pérdida de señal.
- **Captura y PDF:** ADR-0027, 0113, 0114 y 0117.
- **Calidad:** ADR-0055 y 0119, junto con los [tests creados](../tests.md). ADR-0133 recoge las reglas de trabajo que se corrigieron tras la [matriz de seguridad](../matriz_seguridad.md).

He mantenido el contenido de los ADR y sus estados. Los enlaces a decisiones no incluidas llevan al repositorio de DaSpot. Puede consultar la documentación general en el [índice de docs](../README.md).

