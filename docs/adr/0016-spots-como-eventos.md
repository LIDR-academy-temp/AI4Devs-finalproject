# ADR-0016: Spots como eventos: fotos fuera del radio con su ubicación real

- **Estado:** Sustituida en parte por [ADR-0027](0027-captura-desde-un-spot-directa.md) (ya no se pregunta al capturar fuera del radio) y [ADR-0029](https://github.com/palices/daspot/blob/develop/docs/adr/0029-sin-lineas-hasta-el-centro-del-spot.md) (sin líneas en el mapa); la ubicación real de cada foto sigue vigente
- **Fecha:** 2026-11-11
- **Amplía:** [ADR-0014](0014-spots-del-usuario-y-asignacion-por-gps.md)

## Contexto

Un spot puede ser un evento que se mueve ("Running Night", un cumpleaños, una fiesta de fin de año). Una foto hecha lejos del centro debe poder pertenecer al spot, y verse en el mapa como suya pero en el sitio donde se hizo.

## Decisión

- Cada medio **conserva su ubicación real**, esté dentro o fuera del radio de su spot.
- Si se captura desde un spot estando **fuera de su radio o sin GPS**, la app pregunta si añadirlo igualmente. Si se acepta, queda asignado a mano a ese spot.
- En el mapa, las fotos de cada spot se pintan en su sitio **con el color de su spot**. Las que están fuera del radio se unen al centro con una **línea discontinua**.

## Consecuencias

- El modelo de datos no cambia: basta `asignado_a_mano` y la ubicación de cada medio.
- Un spot con fotos muy dispersas se encuadra entero en su mapa (centro, radio y todas sus fotos).

