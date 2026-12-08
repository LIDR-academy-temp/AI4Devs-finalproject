# ADR-0014: Spots creados por el usuario y asignación por GPS

- **Estado:** Aceptada (ampliada por [ADR-0016](0016-spots-como-eventos.md) y [ADR-0041](0041-rutas.md): rutas, que no se asignan por GPS)
- **Fecha:** 2026-11-11
- **Sustituye a:** [ADR-0007](https://github.com/palices/daspot/blob/develop/docs/adr/0007-agrupacion-automatica-en-spots.md), [ADR-0012](https://github.com/palices/daspot/blob/develop/docs/adr/0012-solo-medios-propios-y-album.md)

## Contexto

El usuario quiere decidir qué es un spot, con su nombre, y que las fotos hechas allí se asocien solas. La agrupación automática no servía para eso.

## Decisión

- **Spot** = nombre + centro + **radio** (50, 100, 150, 300 o 500 m; 150 por defecto). Se crea en la posición actual, ajustable moviendo el mapa bajo una chincheta fija; se puede editar y borrar.
- **Asignación por GPS:** una foto con ubicación va al spot que la contiene en su radio; si la contienen varios, al de centro más cercano (`spotParaPunto` en el dominio). Sin ningún spot que la contenga, queda solo en Global.
- **Asignación a mano:** desde un spot se pueden añadir o quitar fotos de la galería. Quedan marcadas con `asignado_a_mano` y el GPS ya no las mueve.
- Al crear, mover o borrar un spot se **recolocan por GPS** las fotos no asignadas a mano. Borrar un spot no borra sus fotos.
- Base de datos v4: tablas `spots` y `medios`. Las visitas no se guardan: se calculan por día local.

## Alternativas consideradas

- **Asignar al spot abierto en ese momento**, se esté donde se esté: el usuario eligió el GPS.
- **Elegir siempre el punto en el mapa:** el usuario eligió su posición actual, ajustable.

## Consecuencias

- La app ya no enseña spots hechos el primer día; ese valor lo da Global ([ADR-0015](0015-global-indice-de-la-galeria.md)).
- El PRD v4 se reescribió según este modelo; la propuesta automática de spots pasó a la fase 2.

