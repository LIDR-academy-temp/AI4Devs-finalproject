# ADR-0119: El PRD, repartido por funciones y con escenarios

- **Estado:** Aceptada. Sustituida en parte por [ADR-0156](0156-especificaciones-funcionales-en-specs.md) (cada función, en `docs/specs/spec-<función>.md`) y por [ADR-0158](0158-un-fichero-por-rf-y-tickets-con-una-sola-trazabilidad.md) (cada RF, en su fichero de `docs/requisitos/`)
- **Fecha:** 2026-11-27
- **PRD:** «Dónde está cada función» (`docs/prd.md`) y `docs/prd/`

## Contexto

El PRD (`docs/prd.md`) manda sobre la app, pero había crecido a unos 75 KB en un solo fichero: cada requisito funcional era una celda de tabla de un párrafo (RF-20 ocupaba una línea enorme), y el historial de decisiones se iba alargando al final. Para cualquier cambio había que leerlo entero, y sus criterios no se podían comprobar uno a uno.

El usuario valoró meter OpenSpec (`docs/guia-openspec.md`). Se descartó por ahora: casi todo lo que aporta ya lo cubren el PRD, los ADR, el backlog, las revisiones y H1, y añadiría otra fuente de verdad. Eligió (H1) quedarse con lo que sí aportaba: **repartir el PRD en un índice y un fichero por función**, con **escenarios comprobables en todos los RF**, ya.

## Decisión

- **`docs/prd.md` sigue siendo la entrada** (los enlaces de siempre siguen valiendo y el PRD sigue mandando) y guarda lo que vale para toda la app: resumen, problema, usuarios, métricas, alcance, modelo de datos, requisitos no funcionales (privacidad, permisos, rendimiento…), arquitectura, riesgos y roadmap.
- Arriba, la tabla **«Dónde está cada función»**: función, fichero, RF y código principal. Es el componente que dice qué tocar: **para cambiar algo, se busca ahí la función por su nombre, su RF o el fichero de código que se va a tocar, y se cambia su fichero**. Si el cambio toca también lo de toda la app, se cambia además esa sección de `docs/prd.md`.
- En «Requisitos funcionales», una tabla con cada RF, su prioridad, su estado y su fichero.
- **Cada función, en `docs/prd/<función>.md`** (12): Global y la galería, spots, rutas, el mapa (con Cerca), SpotCam, en marcha, «Sígueme», localizadores, PDF, avisos, mini web y ajustes. Cada uno lleva:
  - qué es, su código, sus pruebas, sus ADR (enlazados) y sus T;
  - sus RF, con la prioridad, el estado, los **criterios de aceptación en lista** (los de la celda, partidos por sus «;» sin cambiar el texto) y los **escenarios**;
  - su **historial** de decisiones, sacado del final del PRD.
- **Escenarios**, numerados: «**Título.** CUANDO … ENTONCES … — *Comprobación:* …», donde la comprobación es la prueba que lo cubre (`tests/…`, con el nombre del test) o «en el móvil»; los de lo que falta, *Pendiente*, y lo no medido, *Sin medir*. Se escribieron contrastando con el código las cifras y los textos (radios de 50, 100, 150, 300 y 500 m, posiciones cada 10, 5 o 2 s, 15 min de la última posición, vídeos de 60 s, refresco de 30 s…).
- **El texto se movió tal cual**, con un script que comprueba que cada línea del PRD original sigue en algún fichero. Solo cambiaron dos líneas: la frase de «Diecinueve historias» (son veinte) y la cabecera de la tabla de requisitos.
- **Una prueba vigila el reparto** (`tests/prd.test.ts`, con `npm test`):
  - cada fichero de `docs/prd/` está en la tabla, y cada enlace de la tabla existe;
  - cada RF vive en un solo fichero, el que dicen las dos tablas;
  - cada RF tiene prioridad, estado, criterios y escenarios con CUANDO, ENTONCES y su comprobación;
  - el código, las pruebas y los ADR que nombra cada fichero existen.

## Consecuencias

- Para un cambio basta con leer `docs/prd.md` sin el historial (unos 31 KB) y el fichero de su función (de 2 a 16 KB), en vez de los 75 KB de antes.
- Cada requisito se puede comprobar por sus escenarios, y se ve cuáles cubre una prueba y cuáles solo el móvil.
- Al escribir los escenarios salieron detalles que el texto de los RF no decía: el radio se elige entre cinco valores (no cualquiera entre 50 y 500 m); las flechas de una ruta guardada de Cerca siguen su línea, no la hora; un PDF sin fotos ni recorrido no se crea. Ya están en los escenarios.
- Cerca, Ajustes, el aspecto y el idioma no tienen RF propio: su historial está en `mapa.md` y `ajustes.md`. Escribir sus RF queda pendiente.
- Un RF nuevo va en el fichero de su función, con sus escenarios, y en las dos tablas de `docs/prd.md`; si no, `npm test` falla.
- La copia del PRD como artefacto de claude.ai (enlazada al principio de `docs/prd.md`) no se ha repartido.
- OpenSpec queda aparcado (decidido por el usuario): se volverá a valorar al empezar la mini web (RF-12 a RF-15), una función grande y nueva en la que una propuesta revisada antes del código sí ayuda. Cada fichero de `docs/prd/` sería una de sus capacidades.

