# ADR-0054: "Cerca": rutas y lugares de fuentes abiertas alrededor de un spot o ruta

- **Estado:** Aceptada (ampliada por [ADR-0056](0056-cerca-precargado-por-teselas.md): teselas, precarga, chinchetas con foto y servidores de respaldo; la rejilla de 0,05° y `zonaDeBusqueda` se quitan). Ampliada por [ADR-0060](https://github.com/palices/daspot/blob/develop/docs/adr/0060-aviso-de-cerca-comprobado-en-cada-envio.md) (el aviso se comprueba en cada envío). Sustituida en parte por [ADR-0061](https://github.com/palices/daspot/blob/develop/docs/adr/0061-copias-de-fotos-de-fuera-por-elemento-guardado.md) (dónde se guardan las fotos de fuera) y por [ADR-0080](https://github.com/palices/daspot/blob/develop/docs/adr/0080-pestana-guardados-en-el-panel.md) (en el panel del mapa, lo guardado va en su pestaña "Guardados", no junto a lo propio). Y por [ADR-0101](https://github.com/palices/daspot/blob/develop/docs/adr/0101-lo-guardado-de-cerca-no-se-edita.md) (lo guardado no se edita y lo grabado no cambia su línea). Confirmada por [ADR-0152](0152-capas-reales-y-puertos-implicitos-hasta-publicar.md) (el formato de Overpass, Commons y Mapillary se queda en el dominio; se corrige el PRD).
- **Fecha:** 2026-11-12
- **Amplía:** [ADR-0041](0041-rutas.md) (rutas), [ADR-0046](https://github.com/palices/daspot/blob/develop/docs/adr/0046-anterior-y-siguiente-en-la-miniatura-del-mapa.md) (anterior y siguiente) y [ADR-0050](https://github.com/palices/daspot/blob/develop/docs/adr/0050-visor-arriba-que-se-ve-abajo-que-se-hace.md) (visor)
- **Idea:** [T19](https://github.com/palices/daspot/blob/develop/docs/to-do/T19-rutas-y-lugares-de-interes-cercanos.md), con el diseño decidido por el usuario

## Contexto

El usuario quiere ver, desde un spot o una ruta, qué rutas (bici, a pie, carrera) y lugares (miradores, cimas, fuentes) hay alrededor, con fotos, y guardarlos para recorrerlos como los suyos. Las fuentes deben ser gratuitas y abiertas. El PRD promete que las coordenadas no salen del móvil.

## Decisión

**Fuentes.**

- **Rutas y lugares:** OpenStreetMap con la Overpass API (`overpass-api.de`).
  - Rutas: relaciones `route=bicycle|mtb|hiking|foot|running` con nombre o referencia.
  - Lugares: `tourism=viewpoint`, `natural=peak`, `amenity=drinking_water`.
  - Licencia ODbL.
- **Fotos:** Wikimedia Commons, con `generator=geosearch` sobre un punto público (el de la ruta o el lugar de OSM, nunca la posición del usuario). Se pide la versión de 1280 px, el autor, la licencia y la fecha de la foto.
- **Mapillary:** queda para más adelante, porque necesita un token de aplicación que debe crear el usuario. El aviso de privacidad ya lo nombra.

**Privacidad.**

- **Zona redondeada:** se envía un rectángulo redondeado hacia fuera a una rejilla de 0,05° (unos 5 km), nunca el punto exacto (`zonaDeBusqueda`). Dentro del móvil se filtra después por el círculo pedido (`enCirculo`).
- **Solo a petición:** solo se consulta al tocar "Cerca" o al cambiar la distancia.
- **Aviso:** la primera vez sale un aviso con Cancelar y Seguir; la respuesta se guarda en `ajustes` (`aviso_cerca_aceptado`).
- **User-Agent:** genérico (`DaSpot/1.0 (aplicacion movil)`), sin datos del usuario. Antes de publicar en tiendas hay que añadirle una URL de contacto, que es lo que pide la política de Wikimedia.

**Caché.**

- Tabla `consultas_cerca`, con la clave `osm:<rectángulo>`.
- Guarda las rutas y los lugares ya leídos (trazados simplificados con Douglas-Peucker a 8 m), no la respuesta en bruto.
- **Caducidad:**
  - vale una semana;
  - se borra al mes;
  - sin conexión, se usa aunque haya caducado.

**Datos guardados (migración 8).**

- **Columnas nuevas en `spots`:** `fuente`, `id_fuente`, `actividad`, `trazado` (GeoJSON) y `enlace`.
  - Lo guardado de fuera es un spot o ruta más, como pidió el usuario: sale junto a lo propio y se le suman las fotos propias.
  - **Lugares:** van con el radio por defecto, así que las fotos del usuario entran por GPS (`reasignarPorGps`).
  - **Rutas:** van con radio 0.
- **Tabla `fotos_externas`:** las fotos de fuera, con autor, licencia y enlace. No van en `medios` porque no son de la galería, no cuentan como visitas y no entran en Global.
  - `listarMedios` y `listarPuntosDeSpots` las mezclan con las propias, con `externa`.
  - `listarSpots` las cuenta y usa la más reciente como portada si no hay fotos propias.
- **Ficheros:** las fotos de fuera se descargan con `expo-file-system` (ya enlazado en el APK como dependencia de `expo`; ahora también directa) en `documentos/externos/<fuente>/<id>.<ext>` (desde ADR-0061, en una carpeta por elemento guardado).
  - Al quitar una foto o borrar el spot, se borran sus ficheros.

**Recorrido.**

- **Trazado real:** una ruta guardada se dibuja con su trazado, discontinuo como las propias.
- **Orden de las fotos:** sus fotos, propias y de fuera, se ordenan por la posición a lo largo del trazado (`ordenPorTrazado`, en `src/recorrido.ts`), no por hora.
- **Salida:** la chincheta de salida va en la primera foto según ese orden.

**Capas (ADR-0011).**

- **Dominio puro:**
  - `src/cerca.ts`: consultas, lectura de Overpass y Commons, unión de tramos, simplificación, filtro por círculo, muestreo del trazado y fotos cercanas;
  - `ordenPorTrazado` en `src/recorrido.ts`.
- **Caso de uso:** `src/alrededor.ts` (buscar, fotos de un elemento, guardar, aviso).
- **Adaptadores:**
  - `src/externos.ts`: `fetch` con límite de tiempo, descarga y borrado de ficheros;
  - tablas y consultas nuevas en `src/db.ts`.
- **Interfaz:**
  - `src/componentes/Cerca.tsx`: estado, filtros, capas del mapa y miniatura;
  - cambios en `mapa.tsx`, `spot/[id].tsx`, `index.tsx` y `Visor.tsx`.
- **Imports con `.ts`:** los ficheros de dominio que importan valores de otros (`cerca.ts` y `recorrido.ts`) lo hacen con la extensión `.ts`, para que `node --test` los cargue sin compilar.

**Detalles técnicos.**

- **Fotos por elemento:**
  - en una ruta, Commons se consulta en 12 puntos como mucho, uno cada 1,5 km del trazado, de tres en tres, y se quedan las fotos a menos de 150 m;
  - en un lugar, las fotos a menos de 300 m;
  - como mucho 30 por elemento.
- **Lugares por búsqueda:** como mucho 200, los más cercanos.
- **Errores de red:**
  - si no hay red o no responde a tiempo, se trata como "sin conexión";
  - un 429 o 5xx es "servidor ocupado".

## Alternativas consideradas

- **Strava:** su API solo deja mostrar a cada usuario sus propios datos.
- **Komoot, Wikiloc y AllTrails:** no tienen API pública.
- **Guardar lo externo en tablas aparte de `spots`:** se descartó porque el usuario quiere que se comporte como lo propio. Duplicar listas, fichas y asignación por GPS no compensa.
- **Enviar la posición exacta a Overpass (`around:`):** se descartó por privacidad. Con el rectángulo redondeado la respuesta es algo mayor, a cambio de no revelar el punto.
- **Guardar las fotos de fuera en la galería del móvil:** se descartó. Ensuciaría la galería y Global, y no son fotos del usuario.

## Consecuencias

- **Ventaja:** el usuario descubre rutas y lugares sin cuentas ni servicios de pago, y lo guardado funciona sin conexión.
- **Privacidad:** sale del móvil una zona aproximada, y solo cuando el usuario lo pide. Está en el PRD y en el hallazgo [S10](https://github.com/palices/daspot/blob/develop/docs/seguridad/owasp/hallazgos/S10-cerca-envia-una-zona-aproximada.md).
- **Servidor público:** Overpass es público y sin garantías. Si la app crece, hará falta una instancia propia o una alternativa.
- **Fotos escasas:** en el campo, Commons tiene pocas fotos. Mapillary ayudaría en sendas y carreteras.
- **Pendiente:** Mapillary (token), lugares con artículo de Wikipedia y la URL de contacto del User-Agent.
- **Sin probar en el móvil:** la interfaz no se ha probado en un móvil al escribir este ADR. Solo pasaron los tests del dominio, `tsc` y el lint.

