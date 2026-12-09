# RF-10. Quiero filtrar por año y tipo de medio

- **Capacidad:** [Spots](../specs/spec-spots.md)
- **Prioridad:** Should
- **Estado:** Parcial: año y mes en las fotos de un spot (también Global) y al añadir fotos

**Historia**

- **Como** persona que reúne recuerdos en un spot, **quiero** filtrar sus fotos y vídeos por fechas y tipo de medio, **para** encontrar una visita concreta sin recorrer toda la galería.

**Criterios de aceptación**

- Filtros en mapa y ficha

**Escenarios**

1. **Por año y mes en un spot.** CUANDO se filtran las fotos de un spot (también Global) por un año, o por un año y un mes ENTONCES solo salen las de ese periodo; sin filtro, todas. — *Comprobación:* `tests/periodos.test.ts` («enPeriodo»).
2. **Al añadir fotos.** CUANDO se añaden fotos a mano ENTONCES también se pueden filtrar por año y mes. — *Comprobación:* en el móvil.
3. **En el mapa y por tipo de medio.** CUANDO se filtra en el mapa, o por fotos o vídeos ENTONCES solo sale lo filtrado. — *Pendiente.*

## Tickets

- Ninguno en esta copia.
