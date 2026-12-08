# RF-16. Quiero guardar un recorrido como una ruta

- **Capacidad:** [Rutas](../specs/spec-rutas.md)
- **Prioridad:** Should
- **Estado:** Hecho

**Historia**

- **Como** persona que hace una salida, **quiero** guardar el recorrido como ruta y elegir su tipo, **para** distinguir una caminata, un viaje, una salida en barco u otra actividad de mis spots normales.

**Criterios de aceptación**

- Crear una ruta (nombre y salida, sin radio) desde Mis spots
- lo que se captura desde ella entra en ella
- en el mapa, sin elegirla, su chincheta con el icono de su tipo y, al elegirla, sus fotos unidas por una línea discontinua por orden de hora (o el recorrido grabado con «Sígueme», RF-18) y, al ir a ella, todo el recorrido encuadrado
- en Mis spots, en su propia pestaña "Mis rutas", y en el mapa, en su propia lista "Rutas · N" junto a "Spots · N"
- desde la miniatura de una foto en el mapa, ← y → recorren las fotos de la ruta (o del spot) por orden de hora, y el mapa las sigue
- con su tipo, obligatorio, a elegir al crearla y al editarla

**Escenarios**

1. **Crear una ruta.** CUANDO se crea una ruta ENTONCES lleva nombre, un tipo obligatorio (Bici, A pie, Carrera, Coche o moto, Barco o kayak, Tren o bus, Esquí o nieve u Otra, los 8 a la vista en dos filas de 4) y su punto de salida, sin radio. — *Comprobación:* `tests/asignacion.test.ts` («tipos de ruta») y en el móvil.
2. **Qué entra.** CUANDO se hacen fotos desde la ruta, mientras está en marcha o se añaden a mano ENTONCES entran en ella; nunca por el radio de un spot. — *Comprobación:* en el móvil.
3. **En el mapa.** CUANDO se elige la ruta ENTONCES sus fotos se unen con una línea discontinua por orden de hora (o se dibuja lo grabado con «Sígueme») y, al ir a ella, el mapa encuadra el recorrido entero. — *Comprobación:* `tests/recorrido.test.ts` («ordenDeRecorrido»), `tests/encuadre.test.ts` («zoomParaVerAlrededor») y en el móvil.
4. **Las flechas.** CUANDO se toca ← o → en la miniatura de una foto ENTONCES ← pasa siempre a la foto anterior y → a la siguiente, por orden de hora (en una ruta guardada de Cerca, por su sitio a lo largo de su línea), vaya la ruta hacia donde vaya en el mapa, y el mapa la sigue (ADR-0147). — *Comprobación:* `tests/recorrido.test.ts` («ordenDeRecorrido», «ordenPorTrazado» y «fotoAlLado»).
5. **En las listas.** CUANDO se abren Mis spots o el panel del mapa ENTONCES las rutas van en su pestaña «Mis rutas» y en su lista «Rutas · N», junto a «Spots · N». — *Comprobación:* en el móvil.

## Tickets

- [DOC-FE-04](../tickets/doc-fe-04-hacer-coherente-la-navegacion-de-miniaturas.md): Hacer coherente la navegación de miniaturas · hecho
