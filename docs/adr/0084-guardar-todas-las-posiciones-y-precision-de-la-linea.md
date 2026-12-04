# ADR-0084: Guardar todas las posiciones del GPS y elegir la precisión de la línea de cada ruta

- **Estado:** Aceptada; sin comprobar en el móvil. Ampliada por [ADR-0087](https://github.com/palices/daspot/blob/develop/docs/adr/0087-linea-sin-temblor-ni-saltos-del-gps.md) (la línea, sin el temblor ni los saltos del GPS) y por [ADR-0136](https://github.com/palices/daspot/blob/develop/docs/adr/0136-tipos-de-ruta-tren-o-bus-y-esqui-o-nieve.md) (la precisión de Tren o bus y Esquí o nieve)
- **Fecha:** 2026-11-17
- **Sustituye en parte a:**
  - [ADR-0082](0082-sigueme-grabar-el-recorrido-con-el-gps.md): solo se guardaban los puntos aceptados (un punto cada tantos metros y el latido);
  - [ADR-0083](https://github.com/palices/daspot/blob/develop/docs/adr/0083-nivel-del-seguimiento-del-gps.md): el nivel del GPS decidía también los metros entre puntos, el error admitido y la simplificación; su descripción hablaba de metros.
- **Hace:** parte de [T25](https://github.com/palices/daspot/blob/develop/docs/to-do/T25-modo-rapido-sigueme.md) · PRD: RF-18

## Contexto

Con ADR-0083, el nivel del GPS lo decidía todo: cada cuánto se pide una posición y cuáles se guardan (una cada 5, 10 o 15 m). Las fotos sin ubicación (la cámara del OPPO no la guarda) se situaban por su hora con esos puntos. Así, quieto o despacio, el punto más cercano a la foto podía ser de minutos antes.

Decisiones del usuario (2026-11-17):

- las fotos sin ubicación se sitúan por su fecha y hora, con minutos y segundos;
- **las posiciones del GPS se guardan todas durante el trayecto**, una cada 2, 5 o 10 s según el nivel. Así la foto queda situada con un error de 2, 5 o 10 s;
- **las posiciones y los puntos de la línea son cosas distintas**. Si no, para dibujar bien la línea habría que guardar un punto cada metro;
- como las posiciones se guardan, **el usuario elige la precisión de la línea**, y la línea se vuelve a dibujar con ella:
  - Súper preciso: todas las posiciones;
  - Medio: un punto cada 3 m;
  - Aproximado: un punto cada 10 m.

  El usuario propuso 0,5 m, 1 m y 5 m. Se le explicó que el GPS da una posición cada 3 a 14 m andando y tiene un error de 3 a 15 m, así que 0,5 m y 1 m darían la misma línea. Eligió «todas / 3 m / 10 m»;
- la precisión va **con cada ruta, según su tipo**:
  - a pie, carrera y coche: Súper preciso. Senderismo y calles que no conoces;
  - bici y «Otra»: Medio;
  - barco: Aproximado. En kayak o en barco no importa tanto;
  - los spots: Medio.
- se puede cambiar en **Editar ruta**, debajo del tipo, con tres botones como los del tipo. Se marca sola según el tipo hasta que el usuario elige otra;
- el nivel del GPS se describe ahora en segundos: «Una posición cada 10 s. Gasta menos batería.», «Una posición cada 5 s.» y «Una posición cada 2 s. Gasta más batería.».

## Decisión

**Dominio** (`src/sigueme.ts`)

- `NIVELES_SEGUIMIENTO` solo guarda cada cuánto se pide una posición: `msEntrePosiciones` (Android: 10, 5 o 2 s). También guarda `distanciaIosM`: iOS no tiene intervalo de tiempo y entrega una posición cada 15, 10 o 5 m (iOS sin probar).
- `posicionesQueSeGuardan(ultima, nuevas)`: guarda todas las posiciones posteriores a la última, ordenadas por hora y sin repetidas. El error de cada una se guarda con ella.
- `PRECISIONES_LINEA`:

  | Precisión | Un punto cada | Error máximo | Simplificar |
  |---|---|---|---|
  | Súper preciso | todas las posiciones | 15 m | no |
  | Medio (de fábrica) | 3 m | 20 m | 1 m |
  | Aproximado | 10 m | 30 m | 3 m |

  `precisionLineaDelTipo` da la que toca a cada tipo, y `precisionLineaDe(elegida, tipo)` la elegida o, si no hay, la de su tipo.
- `puntosDeLaLinea(posiciones, precision)` saca los puntos de la línea de las posiciones, con el latido de 5 min de ADR-0082. `trazadoDe(posiciones, precision)` los parte en los cortes y los simplifica; Súper preciso no simplifica, porque sería lento con miles de posiciones sin quitar casi nada.
- Para situar fotos, `posicionesParaSituar` descarta las posiciones con más de 50 m de error, en todos los niveles. En la línea harían zigzag, pero así la foto queda mejor que sin situar. `posicionALaHora` interpola entre las dos posiciones que rodean la hora de la foto.

**La hora de la foto**

- La de la galería (`creationTime`, la fecha en que se hizo): viene en milisegundos, con minutos y segundos. Ya era la que se usaba.

**Datos** (versión 10)

- Columna `spots.precision_linea` (null: la de su tipo). No hace falta tabla nueva: `puntos_recorrido` ya guardaba la hora, la posición y el error, y ahora guarda todas las posiciones.
- Unas 1.800 filas por hora en Máximo y 360 en Medio. Un día entero en Máximo (12 h) son unas 21.600, poco para SQLite.

**Cuándo se dibuja** (`src/diario.ts`)

- Al terminar, con la precisión del spot o ruta (`precisionLineaDelSpot`).
- En vivo, cada 10 s con la app en pantalla, igual (`trazadoEnVivo`).
- Al guardar Editar ruta, `redibujarLoGrabado` vuelve a dibujar con las posiciones lo ya grabado. Lo hace siempre, porque también cambia la precisión si se cambia el tipo de la ruta.
- Las grabaciones anteriores a esta decisión solo tienen los puntos que se aceptaban entonces (uno cada 15 o 25 m): al redibujarlas no ganan detalle.

**Interfaz**

- En Editar ruta (`src/app/spot/editar.tsx`), bajo el tipo de ruta, está «Precisión de la línea»:
  - tres botones (Súper preciso, Medio, Aproximado) con el estilo de los del tipo;
  - debajo, la ayuda «Cuánto se ajusta la línea a tus posiciones del GPS. Al cambiarla, lo ya grabado se vuelve a dibujar.».
- Los textos están en los 7 idiomas.

## Consecuencias

- Las fotos sin ubicación quedan donde estaba el usuario con un error de 2 a 10 s, también si estaba quieto: Android entrega una posición cada intervalo aunque no te muevas.
- La línea se ajusta al gusto de cada ruta sin volver a grabar.
- Súper preciso dibuja también el temblor del GPS cuando el usuario está parado: un pequeño garabato en el sitio. Si molesta, habrá que filtrarlo.
- La línea en vivo se vuelve a calcular entera cada 10 s. Con muchas horas en Máximo puede pesar; si hace falta, se calculará solo lo nuevo.
- Más escrituras en la base de datos (una posición cada 2 a 10 s, en lotes). El GPS ya estaba encendido.

## Alternativas descartadas

- **0,5 m, 1 m y 5 m:** con posiciones cada 3–14 m y un error de 3–15 m, las dos primeras darían la misma línea.
- **Una sola precisión para todas las rutas** (en Ajustes y en el mapa): el usuario la quiso por ruta y según su tipo.
- **Seguir guardando solo los puntos de la línea:** obligaba a elegir entre una foto mal situada y un punto cada metro.

