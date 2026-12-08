# RF-06. Quiero ver la historia de un spot por años

- **Capacidad:** [Spots](../specs/spec-spots.md)
- **Prioridad:** Must
- **Estado:** Hecho

**Historia**

- **Como** persona que reúne recuerdos en un spot, **quiero** consultar su historia por años y visitas, **para** encontrar una visita concreta sin recorrer toda la galería.
- **Como** persona que revisa sus recuerdos, **quiero** ampliar una foto con un gesto de pellizco, **para** ver detalles sin salir del visor.

**Criterios de aceptación**

- Línea temporal por año y visita
- fotos y vídeos a pantalla completa
- con el móvil de lado (la app sigue en vertical), la foto o el vídeo giran y se agrandan para llenar la pantalla; los botones (✕, contador, flechas y los de abajo) se quedan en su sitio y solo giran sus iconos y textos, como en la SpotCam; el título (spot o ruta y fecha) va girado, pegado al borde que queda arriba, entre la fila de arriba y la flecha del medio, centrado; deslizar pasa de foto también de lado (ADR-0151)
- las fotos se agrandan pellizcando, de la foto entera a 5× (sin bajar de la foto entera), o con doble toque (2,5× donde se toca, o vuelta a la foto entera); agrandada, se mueve con un dedo hasta su borde y deslizar no pasa de foto; las flechas sí, y vuelven a la foto entera. Los vídeos no se agrandan (ADR-0151)
- al bajar, las acciones quedan fijas arriba con el botón de inicio
- indicador lateral de la posición que no estorba
- las listas grandes se cargan por tramos, sin bloquear la pantalla

**Escenarios**

1. **Por años y visitas.** CUANDO se abre la pantalla de un spot ENTONCES sus fotos y vídeos salen por año y, dentro, por visita (el mismo spot en el mismo día local). — *Comprobación:* `tests/asignacion.test.ts` («claveDia») y `tests/periodos.test.ts` («periodosDe»).
2. **A pantalla completa.** CUANDO se toca una foto o un vídeo ENTONCES se abre a pantalla completa. — *Comprobación:* en el móvil.
3. **Al bajar.** CUANDO se baja por la historia ENTONCES las acciones quedan fijas arriba, con el botón de inicio, y un indicador lateral marca la posición sin estorbar. — *Comprobación:* en el móvil.
4. **De lado.** CUANDO, con una foto o un vídeo a pantalla completa, se pone el móvil de lado (a un lado o al otro) ENTONCES la foto o el vídeo giran y llenan la pantalla, los botones siguen en su sitio con sus iconos y textos derechos para quien mira y el título va pegado al borde de arriba; boca abajo o casi plano, nada cambia. — *Comprobación:* `tests/visor.test.ts` («giroPorGravedad», «enLoGirado») y en el móvil.
5. **Agrandar una foto.** CUANDO se pellizca una foto ENTONCES se agranda o se reduce entre la foto entera y 5×, con lo de debajo de los dedos quieto; CUANDO se toca dos veces seguidas ENTONCES se acerca a 2,5× donde se toca o, si ya estaba agrandada, vuelve a la foto entera; agrandada, se mueve con un dedo sin dejar ver negro por donde sobresale. — *Comprobación:* `tests/visor.test.ts` («Zoom de la foto») y en el móvil.

## Tickets

- [DOC-FE-05](../tickets/doc-fe-05-coordinar-gestos-del-visor.md): Coordinar gestos del visor · hecho
- [DOC-PERF-01](../tickets/doc-perf-01-medir-memoria-de-global-en-release.md): Medir memoria de Global en release · en curso
