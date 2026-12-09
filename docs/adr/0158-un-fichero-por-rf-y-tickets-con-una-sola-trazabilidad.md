# ADR-0158: Un fichero por RF, que es la historia de usuario, y tickets con una sola trazabilidad

- **Estado:** Aceptada
- **Fecha:** 2026-12-06
- **Sustituye a:** [ADR-0157](0157-historias-y-tickets-como-artefactos-sdd.md) (historias y tickets como artefactos independientes) y, en parte, a [ADR-0156](0156-especificaciones-funcionales-en-specs.md) (las historias en `docs/historias-usuario.md` y los tickets en `docs/tickets.md`) y a [ADR-0119](0119-prd-repartido-por-funciones.md) (los RF, dentro del fichero de su función)
- **PRD:** «Dónde está cada función» y «Requisitos funcionales» (`docs/prd.md`), `docs/specs/`, `docs/requisitos/` y `docs/tickets/`

## Contexto

Entre el 4 y el 6 de diciembre la documentación ganó dos capas, las historias de usuario (HU) y los tickets, con tres modelos distintos: ADR-0156 las ponía en dos ficheros, ADR-0157 en un fichero por HU con sus criterios, y la última reorganización, sin ADR, dejó los ficheros de HU como punteros y copió cada HU al final de su spec. Una auditoría independiente encontró:

- 22 HU con su propia numeración (HU-05 no es RF-05), en tres sitios a la vez, con criterios que repetían los del RF y alguno que solo estaba en la HU («un toque no inicia Sígueme», el acceso limitado a la galería…);
- la relación entre HU, RF y ticket escrita en hasta cinco sitios que no coincidían (DOC-MAP-02 decía RF-05 y su HU estaba bajo RF-22; los transversales eran 5 en un índice y 11 en otro) y enlaces que solo se seguían en un sentido;
- el estado de una misma cosa en varios sitios que no coincidían, y estados de ticket sin vocabulario («bloqueante», «grave», «parcial», «resuelto o rodeado»…);
- ninguna regla de `CLAUDE.md` ni de `cerrar-sesion` sobre cuándo se crea una HU o un ticket ni quién los mantiene.

## Decisión

Decidido por el usuario el 2026-12-06:

- **El RF es la historia de usuario.** Las HU desaparecen como capa: cada RF lleva su historia («**Como** …, **quiero** …, **para** …»; varias si el RF reúne varias) y los criterios solo están en el RF. Lo que solo estaba en una HU pasa a los criterios de su RF.
- **Un fichero por RF:** `docs/requisitos/rf-NN-<nombre>.md`, con el título `# RF-NN. Quiero…`, su **Capacidad** (enlace a su spec), **Prioridad**, **Estado** (el único sitio del estado de implementación), **Historia**, **Criterios de aceptación**, **Escenarios** (CUANDO… ENTONCES…, con su comprobación) y **Tickets**.
- **La spec es la capacidad:** `docs/specs/spec-<función>.md` dice qué es, su código, sus pruebas, sus ADR, sus reglas comunes y su historial, y enlaza sus RF; ya no los contiene.
- **El ticket es trabajo:** `docs/tickets/doc-<área>-<NN>-<descripción>.md` dice en un solo sitio a qué RF sirve (`- **RF:**`, uno o varios) o `Transversal`, y su **Estado** con una de cuatro palabras: `pendiente`, `en curso`, `hecho` o `descartado` (tras « — », lo que falta). No copia si algo es «Bloquea» o «Grave»: eso está solo en `docs/antes-de-produccion.md`, que el ticket enlaza en su «Origen».
- **Lo demás se genera** con `npm run docs:indices` (`scripts/docs/indices.ts`), entre marcas que no se editan a mano: la lista de RF de cada spec, la de tickets de cada RF, la tabla de requisitos del PRD y el índice `docs/tickets/README.md`. `tests/prd.test.ts` falla si algo no está al día, si un RF no tiene historia, criterios o escenarios, si una spec contiene un RF o si un ticket nombra un RF que no existe o un estado fuera de las cuatro palabras.
- En Windows, el acceso controlado a carpetas no deja a `node.exe` escribir en Documentos: el generador escribe entonces en la carpeta temporal y copia con PowerShell.
- Se quitan `docs/historias/`, `docs/historias-usuario.md` y `docs/tickets.md` (siguen en el historial de git).

**Qué fue de cada HU:**

| HU | Ahora |
| --- | --- |
| HU-01 | Historia de RF-02 |
| HU-02 | Historia de RF-03 y RF-07, repartida |
| HU-03, HU-06 y HU-11 | Historias de RF-18 (y sus criterios de la notificación, en RF-18) |
| HU-04 | Tickets DOC-FE-02 y DOC-FE-03 (no tenía contenido propio) |
| HU-05, HU-07 y HU-14 | Historias de RF-05 (y lo de Guardados y Cerca, en sus criterios) |
| HU-08 | Historia de RF-06 |
| HU-09 | Historia de RF-21 (y la colocación del aro, en sus criterios) |
| HU-10 | Ticket transversal DOC-I18N-01 (no tenía contenido propio) |
| HU-12 | Historia de RF-01 (y el permiso sin promesas falsas y el acceso limitado, en sus criterios) |
| HU-13 | Historia de RF-04 (y los permisos, la captura sin perder y las entradas de fuera, en sus criterios) |
| HU-15 | Historia de RF-06 y RF-10, repartida (y la carga por tramos, en RF-06) |
| HU-16 | Historia de RF-08 (y la búsqueda de direcciones, en sus criterios) |
| HU-17 | Historia de RF-09 y RF-11, repartida; lo del idioma, en DOC-I18N-01, y lo de la notificación, en RF-18 |
| HU-18 | Historia de RF-12 a RF-15, repartida (y sus comprobaciones, en RF-12, RF-13 y RF-15) |
| HU-19 | Historia de RF-16 (y el tipo, en sus criterios) |
| HU-20 | Historia de RF-17 (y sus dos criterios, en RF-17) |
| HU-21 | Historia de RF-20 (y la foto ilegible, los límites y los créditos, en sus criterios; su estado lo dice) |
| HU-22 | Historia de RF-22 (y el toque que no inicia «Sígueme» y las entradas con salida, en sus criterios) |

**Tickets corregidos al darles un solo RF:** DOC-MAP-02 pasa a RF-22; DOC-GPS-02 a RF-17 y RF-18; DOC-FE-04 a RF-05 y RF-16; DOC-PERF-01 a RF-02 y RF-06; DOC-SEC-01 a RF-04 y RF-22; DOC-UX-01 a RF-21 y RF-22; DOC-FE-01 y DOC-BE-01 dejan de figurar como transversales; DOC-FE-08 queda descartado (Ajustes ya no tiene campos de texto, ADR-0155).

## Alternativas consideradas

- **Los RF dentro de su spec**, con la historia en cada RF (la convención de OpenSpec y Spec Kit): menos ficheros, pero el usuario prefiere el RF como unidad propia, que se revisa y se enlaza sola, y la spec como capacidad que los reúne.
- **HU ligeras con su número**, bajo su RF: mantenía dos numeraciones para lo mismo.
- **HU como capa propia** (ADR-0157): los criterios en dos sitios.
- **Tickets en lugar de `antes-de-produccion.md`**, o **sin tickets**: o cambiaba todo el circuito de las revisiones, o se perdía la unidad de trabajo con su validación.
- **Las listas de tickets escritas a mano** con una prueba de que cuadran: la misma relación seguiría en dos sitios.

## Consecuencias

- Cada RF se lee entero en un fichero, y su estado, en un solo sitio; el PRD, las specs y el índice de tickets lo repiten generado, sin poder desfasarse.
- Un RF nuevo es un fichero en `docs/requisitos/` y una fila en «Dónde está cada función»; un ticket nuevo, un fichero en `docs/tickets/`; después, `npm run docs:indices`.
- Quedan pendientes, fuera de esta decisión: Cerca y Ajustes siguen sin RF propio; «Qué es» de cada spec repite parte de los criterios de sus RF; el historial de algunas specs repite el de sus ADR; los ADR anteriores a ADR-0156 siguen enlazando `docs/prd/`.
