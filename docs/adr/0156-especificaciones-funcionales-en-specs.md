# ADR-0156: Especificaciones funcionales en `docs/specs/`

- **Estado:** Aceptada. Sustituida en parte por [ADR-0158](0158-un-fichero-por-rf-y-tickets-con-una-sola-trazabilidad.md): los RF salen de las specs a `docs/requisitos/`, sin `docs/historias-usuario.md` ni `docs/tickets.md`
- **Fecha:** 2026-12-04
- **Amplía:** [ADR-0119](0119-prd-repartido-por-funciones.md), que mantiene el PRD repartido por funciones

## Contexto

La documentación de producto y la documentación funcional estaban juntas bajo `docs/prd/`. En un SDD conviene distinguir el documento que define el producto de las especificaciones que detallan cada capacidad.

## Decisión

- `docs/prd.md` sigue siendo el PRD transversal: visión, alcance, requisitos, modelo de datos, privacidad y arquitectura.
- La carpeta funcional pasa a llamarse `docs/specs/`.
- Los documentos funcionales usan el prefijo `spec-`: `spec-global-y-galeria.md`, `spec-spots.md`, `spec-rutas.md`, `spec-en-marcha.md`, `spec-sigueme.md` y `spec-mini-web.md`.
- Las historias de usuario, los tickets, los ADR, los tests y los reports quedan como capas separadas de la especificación.
- Las referencias que describen el repositorio de origen o informes históricos conservan `docs/prd/` para no alterar su trazabilidad.

## Consecuencias

- El índice y los enlaces actuales apuntan a `docs/specs/`.
- El nombre deja claro si un documento habla del producto completo o de una función concreta.
- Las nuevas funciones deben añadir una especificación `spec-<funcion>.md` y enlazarla desde `docs/prd.md`.
- El cambio es documental; no modifica código ni el contenido funcional de las especificaciones.
