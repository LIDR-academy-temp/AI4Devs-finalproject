# RF-03. Quiero crear mis spots, sean lugares o eventos

- **Capacidad:** [Spots](../specs/spec-spots.md)
- **Prioridad:** Must
- **Estado:** Hecho

**Historia**

- **Como** persona que visita un lugar o celebra un evento, **quiero** crear un spot con su nombre, su punto y su radio, **para** reunir allí sus fotos y vídeos.

**Criterios de aceptación**

- Nombre, categoría opcional (Cumpleaños, Fiesta, Visita, Actividad, Deporte, Concierto, Viaje u Otra, con su icono donde va el del tipo de una ruta), punto (posición actual ajustable o punto pulsado en el mapa, con la dirección de la chincheta arriba al abrir y al pararse el mapa, al crear y al editar) y radio de 50–500 m (150 m por defecto, también en una píldora sobre el mapa)
- en un spot, el mapa ocupa al menos el 45 % del alto de la pantalla; las 8 categorías se ven todas a la vez, sin deslizar, en una rejilla de 4 × 2 con el icono encima y el nombre debajo; y el radio va en un desplegable, cerrado al abrir, con el elegido en su cabecera (ADR-0135)
- en el mapa de crear y editar (spot y ruta), sin la brújula de MapLibre, que quedaba bajo la casilla de buscar (ADR-0137)
- en crear y editar (spot y ruta), las tarjetas se distinguen bien del fondo del formulario: en el modo claro, tarjetas blancas sobre un gris medio, que marca también el corte con el mapa; en el oscuro, tarjetas más claras que el fondo (ADR-0135)
- editar y borrar sin perder fotos
- al crear, mover o borrar un spot, las fotos asignadas por GPS se recolocan
- al borrarlo, las que entraron en él a mano, desde el spot o por la marcha quedan solo en Global y ningún spot nuevo las recoge

**Escenarios**

1. **Crear con lo de fábrica.** CUANDO se crea un spot poniendo solo el nombre ENTONCES queda en la posición actual (o la del mapa, si se ha movido), con 150 m de radio y sin categoría. — *Comprobación:* en el móvil.
2. **El radio.** CUANDO se abre crear o editar un spot ENTONCES el radio está plegado, con el elegido en su cabecera (150 m al crear); CUANDO se abre ENTONCES se elige entre 50, 100, 150, 300 y 500 m, y el elegido se ve en la cabecera y en una píldora sobre el mapa. — *Comprobación:* en el móvil.
3. **La categoría.** CUANDO se abre crear o editar un spot ENTONCES las 8 categorías se ven a la vez, en dos filas de 4, sin deslizar; CUANDO se elige una (Cumpleaños, Fiesta, Visita, Actividad, Deporte, Concierto, Viaje u Otra) ENTONCES su icono sale donde sale el del tipo de una ruta, también en su chincheta. — *Comprobación:* `tests/iconosDeTipo.test.ts` («hay icono para cada tipo de ruta y cada categoría de spot») y en el móvil.
4. **La dirección.** CUANDO se abre crear o editar, y cada vez que el mapa se para ENTONCES la casilla de arriba dice la dirección de la chincheta. — *Comprobación:* `tests/direcciones.test.ts` (el texto de la dirección) y en el móvil.
5. **Las fotos se recolocan.** CUANDO se crea, se mueve o se borra un spot ENTONCES cada foto asignada por GPS pasa al spot cuyo radio la contiene (el de centro más cercano si hay varios) o, si no cae en ninguno, se queda solo en Global. — *Comprobación:* `tests/asignacion.test.ts` («spotParaPunto»).
6. **Borrar no pierde fotos.** CUANDO se borra un spot ENTONCES sus fotos siguen en Global y en la galería; las que entraron a mano, desde el spot o por la marcha quedan solo en Global y ningún spot nuevo las recoge por GPS. — *Comprobación:* en el móvil (ADR-0103).

## Tickets

- [DOC-FE-02](../tickets/doc-fe-02-sincronizar-mapa-y-panel.md): Sincronizar mapa y panel · en curso
