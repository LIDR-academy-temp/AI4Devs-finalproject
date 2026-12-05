# Rutas

- **Capacidad:** Rutas
- **RF:** RF-16
- **Historias:** HU-07
- **Tickets:** DOC-FE-04

Recorridos largos (una salida en bici, una caminata) con su tipo, su salida y sus fotos unidas por una línea.

Parte del [PRD](../prd.md), que manda (ADR-0119): si el código no cumple lo de aquí, se corrige el código; si se decide algo que lo contradice, primero se cambia aquí y después el código. Lo que vale para toda la app (privacidad, permisos, rendimiento, modelo de datos, arquitectura) está en el PRD.

- **Código:** `src/asignacion.ts`, `src/recorrido.ts`, `src/iconosDeTipo.ts`, `src/componentes/IconoRuta.tsx`, `src/app/spot/editar.tsx`
- **Pruebas:** `tests/asignacion.test.ts`, `tests/recorrido.test.ts`, `tests/encuadre.test.ts`
- **ADR:** [0069](https://github.com/palices/daspot/blob/develop/docs/adr/0069-tipo-de-ruta-obligatorio.md), [0077](https://github.com/palices/daspot/blob/develop/docs/adr/0077-buscar-una-direccion-al-crear.md), [0104](https://github.com/palices/daspot/blob/develop/docs/adr/0104-mapa-sin-nada-elegido-solo-chinchetas.md), [0135](https://github.com/palices/daspot/blob/develop/docs/adr/0135-crear-spot-mas-simple.md), [0136](https://github.com/palices/daspot/blob/develop/docs/adr/0136-tipos-de-ruta-tren-o-bus-y-esqui-o-nieve.md), [0147](https://github.com/palices/daspot/blob/develop/docs/adr/0147-flechas-de-la-travesia-por-la-hora.md)

## Qué es

- ✓ **Crear una ruta:** para recorridos largos (una salida en bici, una caminata): nombre, **tipo obligatorio** (Bici, A pie, Carrera, Coche o moto, Barco o kayak, Tren o bus, Esquí o nieve u Otra, con su icono, en una rejilla de 4 × 2 como los tipos de spot; ADR-0069, ADR-0135 y ADR-0136) y punto de salida, sin radio, que también se puede buscar por dirección (ADR-0077). Sus fotos entran porque se hacen desde la ruta, mientras está en marcha o se añaden a mano, nunca por el radio de un spot; en el mapa, sin elegirla, solo se ve su chincheta, con el icono de su tipo (ADR-0104); al elegirla, sus fotos se unen con una línea discontinua por orden de hora o, si se grabó con «Sígueme», se dibuja el recorrido grabado.

## RF-16. Quiero guardar un recorrido como una ruta

- **Prioridad:** Should
- **Estado:** Hecho

**Criterios de aceptación**

- Crear una ruta (nombre y salida, sin radio) desde Mis spots
- lo que se captura desde ella entra en ella
- en el mapa, sin elegirla, su chincheta con el icono de su tipo y, al elegirla, sus fotos unidas por una línea discontinua por orden de hora (o el recorrido grabado con «Sígueme», RF-18) y, al ir a ella, todo el recorrido encuadrado
- en Mis spots, en su propia pestaña "Mis rutas", y en el mapa, en su propia lista "Rutas · N" junto a "Spots · N"
- desde la miniatura de una foto en el mapa, ← y → recorren las fotos de la ruta (o del spot) por orden de hora, y el mapa las sigue

**Escenarios**

1. **Crear una ruta.** CUANDO se crea una ruta ENTONCES lleva nombre, un tipo obligatorio (Bici, A pie, Carrera, Coche o moto, Barco o kayak, Tren o bus, Esquí o nieve u Otra, los 8 a la vista en dos filas de 4) y su punto de salida, sin radio. — *Comprobación:* `tests/asignacion.test.ts` («tipos de ruta») y en el móvil.
2. **Qué entra.** CUANDO se hacen fotos desde la ruta, mientras está en marcha o se añaden a mano ENTONCES entran en ella; nunca por el radio de un spot. — *Comprobación:* en el móvil.
3. **En el mapa.** CUANDO se elige la ruta ENTONCES sus fotos se unen con una línea discontinua por orden de hora (o se dibuja lo grabado con «Sígueme») y, al ir a ella, el mapa encuadra el recorrido entero. — *Comprobación:* `tests/recorrido.test.ts` («ordenDeRecorrido»), `tests/encuadre.test.ts` («zoomParaVerAlrededor») y en el móvil.
4. **Las flechas.** CUANDO se toca ← o → en la miniatura de una foto ENTONCES ← pasa siempre a la foto anterior y → a la siguiente, por orden de hora (en una ruta guardada de Cerca, por su sitio a lo largo de su línea), vaya la ruta hacia donde vaya en el mapa, y el mapa la sigue (ADR-0147). — *Comprobación:* `tests/recorrido.test.ts` («ordenDeRecorrido», «ordenPorTrazado» y «fotoAlLado»).
5. **En las listas.** CUANDO se abren Mis spots o el panel del mapa ENTONCES las rutas van en su pestaña «Mis rutas» y en su lista «Rutas · N», junto a «Spots · N». — *Comprobación:* en el móvil.

## Historial

### Tren o bus y Esquí o nieve, y los tipos en una rejilla, 2026-12-01 (ADR-0135 y ADR-0136)

Decidido por el usuario: los tipos de ruta, en la misma rejilla de 4 × 2 que los de spot, con el icono encima y el nombre debajo; para llenarla, dos tipos nuevos, Tren o bus y Esquí o nieve. Mientras no se elija otra, la precisión de la línea es Medio en Tren o bus y Súper preciso en Esquí o nieve.

### Las flechas, siempre por la hora, 2026-12-02 (ADR-0147)

Pedido por el usuario: en el modo travesía, las flechas parecían ir al revés. Era en las rutas hacia el oeste, donde desde ADR-0046 se invertían para mover el mapa hacia su lado. «El recorrido debe ser temporal por fecha de foto, atrás va a la anterior a la foto actual y adelante o derecha debería ir a la posterior a la actual»: ← siempre la anterior y → la siguiente, también en Cerca.
