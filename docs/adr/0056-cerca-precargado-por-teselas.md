# ADR-0056: "Cerca" precargado por teselas, con marca de si hay fotos

- **Estado:** Aceptada
- **Fecha:** 2026-11-13
- **Amplía:** [ADR-0054](0054-cerca-rutas-y-lugares-de-fuentes-abiertas.md)

## Contexto

Al probar "Cerca" en el móvil, el usuario pidió:

- **Sin esperas:** que lo de alrededor esté listo al entrar, precargado en segundo plano al crear el spot o la ruta, a 5, 10, 20, 30, 40 y 50 km;
- **Recargar a mano:** un botón opcional para recargar, con el mapa en gris y un indicador de carga visible mientras tanto;
- **Si tiene fotos:** ver en el mapa qué rutas y lugares tienen fotos. Chincheta gris con una foto azul si tienen, tachada en rojo oscuro si no;
- **Botón en el mapa:** un botón para abrir y cerrar Cerca desde el mapa, dentro de un spot o ruta. Sirve también para ocultarlo.

Con una consulta por búsqueda, como en ADR-0054, cada distancia pedía de nuevo y saber si algo tiene fotos obligaba a consultar Commons por cada elemento: cientos de peticiones.

## Decisión

**Teselas fijas de 0,25° (unos 28 km de alto).**

- `teselasDeZona` da las teselas que tocan el círculo, de la más cercana a la más lejana.
- Cada tesela se pide una vez a Overpass y se guarda en `consultas_cerca` (clave `osm-v3:<tesela>`).
- La comparten todos los spots y rutas cercanos.
- La geometría se recorta a la tesela más 0,01°, para que una ruta que cruza de una a otra no quede cortada.
- `unirElementos` junta los trozos de una misma ruta (misma clave). Si la distancia no viene de la etiqueta `distance`, se suman los trozos.
- **Privacidad:** sale del móvil la tesela, más gruesa que la rejilla de 0,05° de ADR-0054, que se quita (`zonaDeBusqueda`).

**Dónde hay fotos.**

- Por cada tesela se pide a Commons solo dónde hay fotos (`list=geosearch`, sin autor ni URL, 500 como mucho).
- Se pide en círculos de unos 9 km que la cubren (`circulosDeTesela`). Si alguno llega al máximo, se repite con círculos más pequeños.
- Se guarda como `fotos-v1:<tesela>`.
- `IndiceFotos` (casillas de unos 220 m) dice si hay alguna foto a menos de 300 m de un lugar o 150 m del trazado de una ruta.
- Cada elemento lleva `conFotos`: `true`, `false` o `null` (sin saber).
- En una tesela de la sierra de Madrid salieron unas 1.150 fotos en 4 consultas, en unos 5 s.
- Las fotos con autor y licencia se siguen pidiendo al tocar el elemento, como antes, y no se piden si se sabe que no hay.

**Precarga en segundo plano.**

- `precargarCerca` recorre todos los spots y rutas y pide las teselas que falten a 50 km (60 km en las rutas).
- Funciona mientras la app está abierta; el sistema no la lanza en segundo plano.
- **Se lanza:**
  - al abrir la app (pantalla de inicio);
  - al crear un spot o una ruta;
  - al guardar algo de Cerca;
  - al aceptar el aviso.
- **Solo si ya se aceptó el aviso de privacidad.** El usuario eligió que sea con wifi o con datos móviles.
- **Una a la vez,** con o sin conexión.
- **Si se corta:** sin red o con los servidores caídos se para, y sigue la próxima vez.
- **Caducidad:** cada tesela vale un mes y se borra a los tres.

**Búsqueda.** `buscarCerca` junta las teselas en caché y pide solo las que faltan. Con `forzar` (recargar) vuelve a pedir las de la distancia elegida.

- **Sin red o con el servidor caído,** vale lo guardado aunque haya caducado.
- **Si falla una tesela,** el resto solo mira la caché.
- **Aviso:** se distingue "sin conexión" (la red falla) de "servidor ocupado" (no responde a tiempo, 429 o 5xx).

**Servidores de respaldo de Overpass.**

- Si `overpass-api.de` está saturado, no responde o corta la conexión, se prueban `overpass.private.coffee` y `overpass.kumi.systems`. Sirven los mismos datos de OpenStreetMap.
  - Un servidor saturado a veces corta la conexión, y eso parecía "sin red": en el móvil, la precarga se paraba en 0,6 s con red. Solo si todos fallan por la red se considera "sin conexión".
- El 13 de noviembre, `overpass-api.de` devolvía 502 y los otros no respondían, mientras Commons sí. Es una caída suya, no un fallo de la app.
- Estos servidores también reciben las teselas: queda anotado en [S10](https://github.com/palices/daspot/blob/develop/docs/seguridad/owasp/hallazgos/S10-cerca-envia-una-zona-aproximada.md).

**Interfaz (decidida por el usuario, T19).**

- **Filtros abajo:** el tipo y la distancia son dos desplegables ("Todo ▾" y "20 km ▾") a la izquierda de la brújula del mapa y a su altura. Sus listas se abren hacia arriba.
  - La de distancias tiene 5 · 10 · 20 · 30 · 40 · 50 km y, al final, Recargar.
  - Al principio iban en dos filas bajo la barra de arriba, pero tapaban el mapa y la miniatura (el usuario lo pidió el 2026-11-13).
- **Zoom al tocar:** al tocar una ruta, el mapa se acerca hasta ver su recorrido entero; al tocar un lugar, con zoom de calle (±0,003°). En los dos casos queda sitio arriba para la miniatura.
- **Al recargar,** el mapa se ve en gris (el velo de ADR-0052) con un indicador de carga en un círculo blanco en el centro.
- **Chinchetas grises:**
  - una por lugar y una por ruta, en su punto más cercano al spot;
  - con el **icono de su actividad o clase**: senderista con mochila y bastón, bici, corredor, montañas, ojo y gota;
  - el icono va en azul sobre un círculo blanco si hay fotos cerca, en rojo oscuro (`ROJO_SIN_FOTOS`, `#8e1b1b`) si no hay, y en blanco sobre el gris mientras no se sabe;
  - son 18 chinchetas (`marcador-gris-<clase>-<estado>`) que genera `npm run marcadores`.
  - Al principio llevaban una foto (azul o tachada). El usuario pidió distinguir la actividad (2026-11-13), y esta forma junta las dos cosas.
- **Miniatura:** nombre, "Spot · Cima" o "Ruta · A pie", y los km en las rutas. Sin fotos, la foto tachada con "Sin fotos cerca".
- **Botón del mapa:** botón redondo con la brújula debajo de Vídeo, con un spot o ruta activo.
  - Abre Cerca (con el aviso la primera vez) y, abierto, se ve en azul claro.
  - Al tocarlo otra vez, oculta Cerca.
  - El aviso, compartido entre la ficha y el mapa, está en `src/componentes/avisoCerca.ts`.

**Lo guardado, al instante (2026-11-13, tras probarlo).** En el móvil, cada vez que se elegía una distancia con una tesela sin descargar, se volvía a esperar al servidor unos 140 s con el mapa en gris. Además, la precarga y la búsqueda pedían la misma tesela a la vez. Ahora:

- **Primero lo guardado:** cada búsqueda enseña al instante lo que hay en caché (`soloCache`). Lo que falta se descarga detrás y aparece al llegar, sin gris. El gris con el indicador queda para recargar o para cuando no hay nada guardado de la zona. Lo decidió el usuario.
- **Reintentos espaciados:** una tesela que falla no se reintenta hasta pasados 10 minutos (salvo al recargar).
- **Una petición por tesela:** la precarga y la búsqueda comparten la que esté en curso.
- **Menos espera:** cada servidor de Overpass tiene 40 s (antes 70), y la consulta pide `timeout:40`.
- **Trazas:** en desarrollo, la búsqueda y la precarga escriben trazas `[cerca]` en Metro, sin coordenadas ni nombres.

**Arreglo.** La consulta de fotos de Commons no pedía `colimit=max`, y la API solo daba coordenadas de 10 fotos de cada 50: el resto se descartaba.

## Alternativas consideradas

- **Una consulta de 100 × 100 km por spot:** se descartó. La respuesta puede ser de decenas de MB en zonas con muchas rutas, y no se comparte entre spots.
- **Consultar Commons por cada elemento para saber si tiene fotos:** se descartó. Son cientos o miles de peticiones por spot.
- **Precarga de verdad en segundo plano (con la app cerrada):** se descartó de momento. Necesita un módulo nativo de tareas en segundo plano y permisos que el PRD evita.

## Consecuencias

- **Ventaja:** Cerca se abre al instante en los spots precargados y cambiar de distancia no espera. Las chinchetas dicen de un vistazo qué tiene fotos.
- **Coste de la precarga:** a 50 km son unas 16 a 40 teselas por spot, según la latitud. Cada una lleva una consulta a Overpass y unas 4 a Commons. Los spots cercanos comparten teselas.
- **Puede tardar:** varios minutos, y depende de un servidor público que a veces se cae.
- **Pendiente:** probarlo en el móvil con Overpass funcionando, y Mapillary (token).

