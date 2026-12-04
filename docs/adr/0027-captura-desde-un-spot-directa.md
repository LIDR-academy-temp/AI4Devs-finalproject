# ADR-0027: Lo que se captura desde un spot entra directamente en él

- **Estado:** Aceptada (ampliada por [ADR-0035](https://github.com/palices/daspot/blob/develop/docs/adr/0035-ver-y-situar-cada-foto-en-el-mapa.md): GPS de respaldo al capturar)
- **Fecha:** 2026-11-11
- **Sustituye a:** [ADR-0016](0016-spots-como-eventos.md) en lo relativo a preguntar al capturar fuera del radio

## Contexto

[ADR-0016](0016-spots-como-eventos.md) preguntaba si añadir al spot una foto hecha fuera de su radio. El usuario quiere que, cuando está en un spot (en su pantalla o en su ficha del mapa), lo que haga se añada **directamente**, como en un evento que se mueve. Además, desde la ficha del mapa no había forma de hacer fotos.

## Decisión

- `hacerCaptura(db, tipo, spotDestino?)`:
  - **con `spotDestino`** (desde la pantalla de un spot o su ficha del mapa), el medio entra en ese spot **sin preguntar**, marcado como asignado a mano y con su ubicación real, esté dentro o fuera del radio;
  - **sin él** (desde Global), el spot lo decide el GPS como en [ADR-0014](0014-spots-del-usuario-y-asignacion-por-gps.md).
- El aviso tras capturar lo indica: "Foto añadida a X", con "fuera de su radio" o "sin ubicación" cuando corresponde.
- La **ficha del spot en el mapa** gana botones **Foto** y **Vídeo**, que capturan directamente en ese spot.

## Consecuencias

- Menos pasos al fotografiar un evento en movimiento.
- Una foto hecha desde un spot equivocado acaba en ese spot; se corrige quitándola desde "Añadir" del spot.
- En el mapa se sigue viendo en su ubicación real, unida al centro del spot si está fuera del radio.

