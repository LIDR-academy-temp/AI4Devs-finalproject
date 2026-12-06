# Especificaciones funcionales

Estas especificaciones detallan cada capacidad de DaSpot. El documento transversal sigue siendo el [PRD](../prd.md); aquí quedan qué es cada función, su código, sus decisiones, sus reglas comunes y su historial.

Los RF no van dentro de las specs: cada RF tiene su fichero en [`docs/requisitos/`](../requisitos/), con su historia (Como… quiero… para…), su prioridad, su estado, sus criterios, sus escenarios (CUANDO… ENTONCES…) y sus tickets. Cada spec los enlaza en su sección «Requisitos», y cada ticket dice en su cabecera a qué RF sirve. Así la cadena `spec → RF → tickets` se escribe una sola vez en cada sitio ([ADR-0158](../adr/0158-un-fichero-por-rf-y-tickets-con-una-sola-trazabilidad.md)).

| Especificación | Alcance |
| --- | --- |
| [Global y galería](spec-global-y-galeria.md) | RF-01 y RF-02 |
| [Spots](spec-spots.md) | RF-03, RF-06, RF-07, RF-08 y RF-10 |
| [Rutas](spec-rutas.md) | RF-16 |
| [En marcha](spec-en-marcha.md) | RF-17 |
| [Sígueme](spec-sigueme.md) | RF-18 |
| [Mini web](spec-mini-web.md) | RF-12 a RF-15 |

Cuando entre una función nueva, añado aquí su `spec-<funcion>.md`, la enlazo desde `prd.md`, creo un fichero por cada RF en `docs/requisitos/` y añado los tickets y tests que correspondan.

En el repositorio de DaSpot, las listas de RF de cada spec, las de tickets de cada RF, la tabla de requisitos del PRD y el índice de tickets se generan con `npm run docs:indices`, y los tests fallan si no están al día. Esta copia no lleva el código, así que esas listas están escritas a mano con lo que había al copiarlas.

## Trabajo transversal y alcance de esta copia

Algunos tickets sirven a un RF cuya spec no está en esta entrega; su enlace va al repositorio de DaSpot:

| Ticket | RF | Contexto |
| --- | --- | --- |
| [DOC-FE-01](../tickets/doc-fe-01-consentimiento-de-cerca-revocable.md) | RF-05 | spec-mapa, fuera de esta copia |
| [DOC-FE-03](../tickets/doc-fe-03-actualizar-guardados-despues-de-cerca.md) | RF-05 | spec-mapa, fuera de esta copia |
| [DOC-FE-04](../tickets/doc-fe-04-hacer-coherente-la-navegacion-de-miniaturas.md) | RF-05 y RF-16 | spec-mapa (fuera de esta copia) y spec-rutas |
| [DOC-FE-06](../tickets/doc-fe-06-recolocar-el-foco-del-tutorial.md) | RF-21 | spec-tutorial, fuera de esta copia |

Los transversales no sirven a un RF concreto y lo dicen en su cabecera («Transversal»): [DOC-DB-01](../tickets/doc-db-01-migraciones-sqlite-recuperables.md), [DOC-DEV-01](../tickets/doc-dev-01-entorno-de-desarrollo-reproducible.md), [DOC-FE-08](../tickets/doc-fe-08-evitar-que-el-teclado-tape-ajustes.md) (descartado) y [DOC-I18N-01](../tickets/doc-i18n-01-mantener-el-idioma-en-avisos-y-errores.md).
