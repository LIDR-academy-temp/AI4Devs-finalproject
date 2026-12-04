# ADR-0041: Rutas, además de spots, y ruta de prueba para desarrollo

- **Estado:** Aceptada (ampliada por [ADR-0043](https://github.com/palices/daspot/blob/develop/docs/adr/0043-spot-o-ruta-en-marcha-y-accesos-del-icono.md): en marcha; y por [ADR-0044](https://github.com/palices/daspot/blob/develop/docs/adr/0044-inicio-con-pestanas-y-partes-fijas.md): pestaña de rutas en Mis spots); sustituida en parte por [ADR-0082](0082-sigueme-grabar-el-recorrido-con-el-gps.md): con «Sígueme» sí se graba el recorrido con el GPS; y por [ADR-0145](https://github.com/palices/daspot/blob/develop/docs/adr/0145-la-chincheta-siempre-en-su-punto.md): la chincheta de una ruta, siempre en su punto, no en su primera foto
- **Fecha:** 2026-11-12
- **Amplía:** [ADR-0014](0014-spots-del-usuario-y-asignacion-por-gps.md), [ADR-0020](0020-migraciones-sqlite.md) y [ADR-0040](https://github.com/palices/daspot/blob/develop/docs/adr/0040-spot-activo-en-el-mapa.md)
- **Backlog:** hace la idea [T2](https://github.com/palices/daspot/blob/develop/docs/to-do/T2-rutas.md)

## Contexto

Un spot es un sitio con un radio de 50 a 500 m. El usuario pidió poder crear también **rutas**: recorridos largos (una salida en bici, una caminata) cuyas fotos, en el mapa, se unen con una línea discontinua por orden de hora. Pidió además una ruta de prueba fija para desarrollo, con fotos de fechas y sitios conocidos.

## Decisión

**Rutas**

- **Datos:** migración a la **versión 6**. La tabla `spots` gana la columna `tipo` (`'spot'` o `'ruta'`, por defecto `'spot'`), y el tipo `TipoSpot` está en el dominio (`asignacion.ts`). Una ruta guarda su punto de salida y `radio_m = 0`.
- **Asignación:** una ruta **no tiene zona**: `listarZonas` solo devuelve spots, así que el GPS nunca le asigna fotos. Entran las que se hacen desde la ruta (captura directa, [ADR-0027](0027-captura-desde-un-spot-directa.md)) o se añaden a mano.
- **Crear:** en Mis spots, abajo, **Mapa** (solo icono), **Nuevo spot** (relleno) y **Nueva ruta** (con borde). El formulario con `?tipo=ruta` pide nombre y punto de salida, sin radio.
- **Pantalla y tarjeta:** icono de sendero (`trail-sign`), "Ruta" en la tarjeta y "· ruta" en lugar del radio. Lo demás, igual que un spot: línea temporal, visor, filtro, quitar fotos.
- **Mapa:**
  - sin círculo de radio;
  - **recorrido:** una capa `line` con `line-dasharray`, del color de la ruta, que une sus fotos con ubicación por orden de `capturado_en` (hacen falta al menos 2);
  - **comienzo:** la primera foto (por hora) se dibuja con la **chincheta de la ruta**, en su color, en lugar de la insignia azul, por encima de las demás. Marca dónde empieza y tiene un comportamiento doble: al tocarla se **entra en la ruta** (encuadre del recorrido y ruta activa, como al tocar un spot) y, además, sale la miniatura de esa primera foto. Antes había una chincheta aparte en la salida que tapaba la primera foto y no dejaba tocarla. El nombre de la ruta sale encima de la chincheta desde el zoom 10. Una ruta sin fotos con ubicación lleva la chincheta normal en su salida;
  - ir a una ruta (lista, toque o `?spot=`) encuadra todo el recorrido, o su salida con zoom 14 si aún no tiene fotos con ubicación;
  - en la lista del mapa, la ruta lleva el icono de sendero en su color.

**Ruta de prueba (solo desarrollo)**

- `npm run pruebas:ruta` (`scripts/pruebas/generar-ruta-prueba.mjs`) genera 10 fotos de una salida en bici: domingo 8 de noviembre de 2026, de 9:05 a 11:44, unos 16 km desde una salida al azar con semilla fija (41,580 N; 4,337 O). Lleva en el EXIF la fecha con zona horaria, el GPS (con `piexifjs`) y las coordenadas también en `ImageDescription`.
- Las copia con `run-as` a la carpeta interna de la app (`files/pruebas`). En desarrollo (`__DEV__`), `src/pruebas.ts` las pasa al álbum "DaSpot Pruebas" y crea la **"Ruta de prueba"** si no existe, con las fotos asignadas a mano y también en Global.

## Alternativas consideradas

- **Tabla aparte para las rutas:** duplicaría pantallas, consultas y la lista; con un tipo, una ruta lo hereda todo.
- **Grabar el recorrido con el GPS en segundo plano:** más exacto, pero gasta batería y pide un permiso que el PRD evita; la línea une las fotos.
- **Copiar las fotos de prueba por adb directamente a la galería:**
  - sin zona horaria en el EXIF, Android deja vacía la fecha de la foto;
  - además, la app no puede leer archivos que crea `shell` en su carpeta (`EACCES`). Por eso se usa `run-as`.
- **Leer la ubicación de las fotos de prueba solo del GPS del EXIF:** el archivo lo tiene (comprobado con exifr en el PC y en el móvil), pero `Asset.getLocation()` de expo-media-library devuelve `null` con estas fotos, y la API antigua tampoco la lee. Con las fotos de la cámara sí funciona (57 de 70 fotos de noviembre con ubicación). Por eso la siembra usa la descripción como respaldo.

## Consecuencias

- El usuario elige entre un sitio (spot) y un recorrido (ruta), y la ruta se ve como un trayecto en el mapa.
- Siempre hay, en desarrollo, una ruta conocida para probar el mapa, la línea temporal y el filtro. Si se borra, se vuelve a crear al abrir la app.
- **Queda por entender** por qué Android no entrega el GPS de las fotos generadas a expo-media-library. Si les pasara también a fotos reales de otras apps, esas fotos se quedarían sin ubicación en Global.

