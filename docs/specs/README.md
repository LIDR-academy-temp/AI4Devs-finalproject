# Especificaciones funcionales

Estas especificaciones detallan cada capacidad de DaSpot. El documento transversal sigue siendo el [PRD](../prd.md); aquí quedan los escenarios, estados y decisiones propios de cada función.

Cada spec empieza con su ficha de trazabilidad de **Capacidad** y **RF**. Debajo de cada RF aparecen la historia, sus criterios, escenarios y tickets relacionados. Así la relación sigue la cadena `spec → RF/historia → tickets` sin mantener la misma información en varios sitios.

| Especificación | Alcance |
| --- | --- |
| [Global y galería](spec-global-y-galeria.md) | RF-01 y RF-02 |
| [Spots](spec-spots.md) | RF-03, RF-06, RF-07, RF-08 y RF-10 |
| [Rutas](spec-rutas.md) | RF-16 |
| [En marcha](spec-en-marcha.md) | RF-17 |
| [Sígueme](spec-sigueme.md) | RF-18 |
| [Mini web](spec-mini-web.md) | RF-12 a RF-15 |

Cuando entre una función nueva, añado aquí su `spec-<funcion>.md`, la enlazo desde `prd.md` y añado los RF, criterios, tickets y tests que correspondan.

## Trabajo transversal y alcance de esta copia

Los tickets mantienen su trazabilidad hacia el origen aunque la spec relacionada no esté incluida en esta entrega:

| Ticket | Contexto |
| --- | --- |
| [DOC-BE-01](../tickets/doc-be-01-backend-de-mini-webs.md) | spec-mini-web, RF-12 a RF-15 |
| [DOC-DEV-01](../tickets/doc-dev-01-entorno-de-desarrollo-reproducible.md) | Trabajo transversal de desarrollo |
| [DOC-FE-01](../tickets/doc-fe-01-consentimiento-de-cerca-revocable.md) | spec-mapa, RF-05; spec fuera de esta copia |
| [DOC-FE-03](../tickets/doc-fe-03-actualizar-guardados-despues-de-cerca.md) | spec-mapa, RF-05; spec fuera de esta copia |
| [DOC-FE-04](../tickets/doc-fe-04-hacer-coherente-la-navegacion-de-miniaturas.md) | spec-mapa, RF-05; spec fuera de esta copia |
| [DOC-FE-06](../tickets/doc-fe-06-recolocar-el-foco-del-tutorial.md) | spec-tutorial, RF-21; spec fuera de esta copia |
| [DOC-FE-08](../tickets/doc-fe-08-evitar-que-el-teclado-tape-ajustes.md) | Trabajo transversal de usabilidad |
| [DOC-I18N-01](../tickets/doc-i18n-01-mantener-el-idioma-en-avisos-y-errores.md) | Trabajo transversal de idioma |
