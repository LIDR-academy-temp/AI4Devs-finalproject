# ADR-0107: Los tramos sin señal GPS, en recta a trazos, y el aviso «Sin señal GPS»

- **Estado:** Aceptada; la recta a trazos, comprobada en el S25 (la ruta de P30, recalculada al abrir); el aviso «Sin señal GPS», sin comprobar (hace falta perder la señal grabando)
- **Fecha:** 2026-11-24
- **Amplía:** [ADR-0082](0082-sigueme-grabar-el-recorrido-con-el-gps.md) («Sígueme») y [ADR-0084](0084-guardar-todas-las-posiciones-y-precision-de-la-linea.md) (la precisión de la línea)
- **Problema:** [P30](https://github.com/palices/daspot/blob/develop/docs/problemas-resueltos/P30-linea-de-la-ruta-cortada-sin-senal-gps.md)
- **PRD:** RF-18 y «Tramos sin señal GPS»

## Contexto

En una ruta de coche, la línea se quedó a mitad de camino aunque la grabación siguió hasta el destino (P30). El móvil perdió la señal de los satélites: desde ese momento solo llegaron posiciones de la red móvil o del wifi, pocas y con 100–1.100 m de error, y la línea las descarta todas (en coche, más de 15 m de error, ADR-0084). El usuario no vio nada raro mientras grababa.

Entre las opciones que se le propusieron (H1), el usuario decidió (2026-11-24):

- unir el tramo sin señal con una **recta a trazos** entre la última posición buena y la primera buena de después (o la última que llegó, si la señal no volvió), en vez de dejar el hueco o dibujar las posiciones malas;
- **avisarlo mientras graba**, en la fila azul del panel: «◉ Te sigo desde las 10:32 · 1,2 km · Sin señal GPS · Terminar».

## Decisión

En el dominio (`src/sigueme.ts`):

- Una posición con más de **50 m** de error (`ERROR_SIN_SENAL_M`) se toma como sin señal de los satélites: el GPS da 3–20 m; la red, 100 m o más.
- `trazadoGrabadoDe` devuelve `{ lineas, sinSenal }`. Hay un **tramo sin señal** entre dos puntos seguidos de la línea si pasan al menos **30 s** (`SIN_SENAL_MINIMO_MS`), están a más de 50 m (`QUIETO_M`, para no marcar a quien está quieto) y entre ellos llegó alguna posición sin señal. Ahí la línea se parte y el tramo es una recta de dos puntos. Si después del último punto de la línea solo llegaron posiciones sin señal durante 30 s o más, el tramo va de ese punto a la última posición. El corte de siempre (más de 6 min y 200 m sin posiciones) no cambia.
- `trazadoDe` sigue devolviendo solo las líneas.
- `sinSenalAhora(posiciones, ahora)`: sin señal si la última posición tiene más de 50 m de error o si hace más de **60 s** (`SIN_POSICIONES_MS`) que no llega ninguna. En Android se pide una posición cada 2–10 s también estando quieto (`distanceInterval: 0`), así que un minuto sin ninguna es falta de señal.

En la base (v13): columna `trazado_sin_senal` en `recorridos` y en `spots`, junto a `trazado`. Se escriben juntas al cerrar un recorrido, al volver a dibujarlo (`redibujarLoGrabado`) y en la línea de la ruta (`fijarTrazadoDeRuta`). Los tramos no cuentan en los km: son una recta, no el camino.

En el mapa (`src/app/index.tsx`), los tramos van en su color y en línea fina a trazos (`GUIONES_LINEA.discontinua`), en las capas `recorridos-sin-senal` (rutas, también en vivo) y `paseo-sin-senal` (el paseo de un spot). El encuadre de una ruta los incluye.

El aviso del panel sale con `GrabacionEnVivo.sinSenal`, leído cada 10 s con la app en pantalla. El texto «Sin señal GPS» está en los 7 idiomas (`t.sigueme.sinSenal`).

## Consecuencias

- Una ruta con un tramo sin señal llega dibujada hasta donde se fue, y se ve qué parte no se grabó bien.
- Mientras graba, el usuario sabe que el móvil ha perdido los satélites y puede sacarlo de la bolsa o mirar el ahorro de energía.
- Lo grabado antes se vuelve a dibujar **una sola vez**, al abrir la app tras actualizarla (decidido por el usuario): `prepararBase` (`src/diario.ts`), el `onInit` de la base en `src/app/_layout.tsx`, migra y llama a `redibujarLoGrabado` en cada spot o ruta con recorridos cerrados, antes de pintar el mapa; después guarda `tramos_sin_senal_calculados` en `ajustes`. Si falla, la app abre igual y se intenta en la próxima apertura. Va aparte de la migración porque esta vive en `src/db.ts` (adaptador) y dibujar la línea es del dominio. Como se dibuja con la precisión de la línea actual, una línea de antes puede cambiar algo si su precisión cambió y no se redibujó.
- En iOS se pide posición por distancia, no por tiempo: estando quieto no llegan posiciones y, al minuto, el panel diría «Sin señal GPS». Hoy la app solo se prueba en Android; en iOS habrá que mirar solo el error de la última posición.
- Las fotos sin ubicación del tramo sin señal se siguen situando con las posiciones grabadas, como antes.

