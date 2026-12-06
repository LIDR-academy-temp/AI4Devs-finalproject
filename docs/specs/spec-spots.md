# Spots

- **Capacidad:** Spots
- **RF:** RF-03, RF-06, RF-07, RF-08, RF-10

Crear, editar y borrar spots (también desde el mapa), su diseño, su historia por años y visitas, y añadir o quitar fotos a mano.

Parte del [PRD](../prd.md), que manda (ADR-0119): si el código no cumple lo de aquí, se corrige el código; si se decide algo que lo contradice, primero se cambia aquí y después el código. Lo que vale para toda la app (privacidad, permisos, rendimiento, modelo de datos, arquitectura) está en el PRD.

- **Código:** `src/asignacion.ts`, `src/periodos.ts`, `src/paleta.ts`, `src/direcciones.ts`, `src/diario.ts`, `src/db.ts`, `src/app/spot/[id].tsx`, `src/app/spot/editar.tsx`, `src/app/gestion.tsx`, `src/componentes/LineaTemporal.tsx`, `src/componentes/SelectorGaleria.tsx`, `src/componentes/FiltroFechas.tsx`, `src/componentes/Visor.tsx`, `src/visor.ts`, `src/componentes/confirmarBorradoSpot.ts`, `src/componentes/confirmarQuitarDelSpot.ts`
- **Pruebas:** `tests/asignacion.test.ts`, `tests/periodos.test.ts`, `tests/paleta.test.ts`, `tests/direcciones.test.ts`, `tests/iconosDeTipo.test.ts`, `tests/visor.test.ts`
- **ADR:** [0077](https://github.com/palices/daspot/blob/develop/docs/adr/0077-buscar-una-direccion-al-crear.md), [0088](https://github.com/palices/daspot/blob/develop/docs/adr/0088-color-estilo-y-grosor-de-la-linea.md), [0090](https://github.com/palices/daspot/blob/develop/docs/adr/0090-colores-en-una-fila-y-linea-dibujada-en-editar.md), [0091](https://github.com/palices/daspot/blob/develop/docs/adr/0091-editar-con-direccion-radio-y-categorias.md), [0092](https://github.com/palices/daspot/blob/develop/docs/adr/0092-diseno-del-spot-en-un-desplegable.md), [0094](https://github.com/palices/daspot/blob/develop/docs/adr/0094-editar-en-tarjetas-y-home-en-la-ficha.md), [0103](https://github.com/palices/daspot/blob/develop/docs/adr/0103-fotos-de-un-spot-borrado-solo-en-global.md), [0105](https://github.com/palices/daspot/blob/develop/docs/adr/0105-siete-colores-para-elegir.md), [0110](https://github.com/palices/daspot/blob/develop/docs/adr/0110-al-crear-vuelve-al-mapa.md), [0111](https://github.com/palices/daspot/blob/develop/docs/adr/0111-crear-spot-o-ruta-al-mantener-pulsado.md), [0135](https://github.com/palices/daspot/blob/develop/docs/adr/0135-crear-spot-mas-simple.md), [0151](https://github.com/palices/daspot/blob/develop/docs/adr/0151-visor-girado-y-zoom.md)

## Qué es

- ✓ **Mis spots:** cabecera con una foto propia, el logo y el lema; lista de spots, con Global el primero, con portada, fotos, visitas y última visita; crear, editar y borrar spots.
- ✓ **Crear un spot:** nombre, punto (la posición actual, ajustable moviendo el mapa, el punto que se mantiene pulsado en el mapa o una calle o un sitio buscado en "Buscar una dirección", sobre el mapa; ADR-0077) y radio de 50 a 500 m (150 m por defecto). Al borrar un spot sus fotos no se pierden: siguen en Global y en la galería. Las que entraron a mano, desde el spot o por la marcha se quedan solo en Global: ningún spot nuevo las recoge por GPS (ADR-0103).
- ✓ **Añadir fotos a un spot a mano:** desde la galería, filtrando por año y mes si se quiere, aunque no tengan ubicación, se hicieran en otro sitio o sean de otra persona; conservan su ubicación real y el GPS deja de decidir por ellas. También se pueden quitar, una a una o en selección múltiple (manteniendo pulsada una foto), siempre avisando de que no se borran del móvil.
- ✓ **Historia de un spot:** línea temporal por año y visita (mismo spot y día), con filtro para ver todas, las de un año o las de un mes; fotos y vídeos a pantalla completa. Con el móvil de lado, la foto o el vídeo giran y llenan la pantalla, y los botones se quedan en su sitio girando sus iconos y textos; las fotos se agrandan pellizcando o con doble toque (ADR-0151).

## RF-03. Quiero crear mis spots, sean lugares o eventos

- **Prioridad:** Must
- **Estado:** Hecho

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

## RF-06. Quiero ver la historia de un spot por años

- **Prioridad:** Must
- **Estado:** Hecho

**Criterios de aceptación**

- Línea temporal por año y visita
- fotos y vídeos a pantalla completa
- con el móvil de lado (la app sigue en vertical), la foto o el vídeo giran y se agrandan para llenar la pantalla; los botones (✕, contador, flechas y los de abajo) se quedan en su sitio y solo giran sus iconos y textos, como en la SpotCam; el título (spot o ruta y fecha) va girado, pegado al borde que queda arriba, entre la fila de arriba y la flecha del medio, centrado; deslizar pasa de foto también de lado (ADR-0151)
- las fotos se agrandan pellizcando, de la foto entera a 5× (sin bajar de la foto entera), o con doble toque (2,5× donde se toca, o vuelta a la foto entera); agrandada, se mueve con un dedo hasta su borde y deslizar no pasa de foto; las flechas sí, y vuelven a la foto entera. Los vídeos no se agrandan (ADR-0151)
- al bajar, las acciones quedan fijas arriba con el botón de inicio
- indicador lateral de la posición que no estorba

**Escenarios**

1. **Por años y visitas.** CUANDO se abre la pantalla de un spot ENTONCES sus fotos y vídeos salen por año y, dentro, por visita (el mismo spot en el mismo día local). — *Comprobación:* `tests/asignacion.test.ts` («claveDia») y `tests/periodos.test.ts` («periodosDe»).
2. **A pantalla completa.** CUANDO se toca una foto o un vídeo ENTONCES se abre a pantalla completa. — *Comprobación:* en el móvil.
3. **Al bajar.** CUANDO se baja por la historia ENTONCES las acciones quedan fijas arriba, con el botón de inicio, y un indicador lateral marca la posición sin estorbar. — *Comprobación:* en el móvil.
4. **De lado.** CUANDO, con una foto o un vídeo a pantalla completa, se pone el móvil de lado (a un lado o al otro) ENTONCES la foto o el vídeo giran y llenan la pantalla, los botones siguen en su sitio con sus iconos y textos derechos para quien mira y el título va pegado al borde de arriba; boca abajo o casi plano, nada cambia. — *Comprobación:* `tests/visor.test.ts` («giroPorGravedad», «enLoGirado») y en el móvil.
5. **Agrandar una foto.** CUANDO se pellizca una foto ENTONCES se agranda o se reduce entre la foto entera y 5×, con lo de debajo de los dedos quieto; CUANDO se toca dos veces seguidas ENTONCES se acerca a 2,5× donde se toca o, si ya estaba agrandada, vuelve a la foto entera; agrandada, se mueve con un dedo sin dejar ver negro por donde sobresale. — *Comprobación:* `tests/visor.test.ts` («Zoom de la foto») y en el móvil.

## RF-07. Quiero añadir o quitar fotos de un spot a mano

- **Prioridad:** Must
- **Estado:** Hecho

**Criterios de aceptación**

- Selector de la galería
- sirven fotos sin ubicación, de otros sitios o de otras personas
- conservan su ubicación real
- el GPS no las vuelve a mover
- quitar una foto con su botón (en la miniatura o en el visor) o varias en selección múltiple (mantener pulsada), sin borrarlas nunca del móvil

**Escenarios**

1. **Añadir de la galería.** CUANDO se añaden fotos desde el selector de la galería ENTONCES sirven aunque no tengan ubicación, se hicieran en otro sitio o sean de otra persona, y conservan su ubicación real. — *Comprobación:* en el móvil.
2. **El GPS ya no decide.** CUANDO se crea, se mueve o se borra otro spot ENTONCES las fotos añadidas a mano no se mueven. — *Comprobación:* en el móvil (`asignado_a_mano`).
3. **Quitar.** CUANDO se quita una foto (con su botón, en la miniatura o en el visor) o varias (manteniendo pulsada una) ENTONCES salen del spot y un aviso dice que no se borran del móvil. — *Comprobación:* en el móvil.

## RF-08. Quiero crear un spot desde el mapa

- **Prioridad:** Must
- **Estado:** Hecho

**Criterios de aceptación**

- Mantener pulsado un punto propone «Nuevo spot o ruta aquí», con «Crear spot» y «Crear ruta» lado a lado (ADR-0111)
- el formulario parte de ese punto (el de la salida, en una ruta) y, al guardar, se vuelve al mapa con el spot nuevo elegido, sin abrir la galería (como al crear con «Nuevo spot» o «Nueva ruta», ADR-0110)

**Escenarios**

1. **Mantener pulsado.** CUANDO se mantiene pulsado un punto del mapa ENTONCES sale «Nuevo spot o ruta aquí», con «Crear spot» y «Crear ruta» lado a lado. — *Comprobación:* en el móvil.
2. **El formulario.** CUANDO se elige uno de los dos ENTONCES el formulario parte de ese punto (en una ruta, el de la salida). — *Comprobación:* en el móvil.
3. **Al guardar.** CUANDO se guarda ENTONCES se vuelve al mapa con el spot o la ruta nuevos elegidos, sin abrir la galería. — *Comprobación:* en el móvil.

## RF-10. Quiero filtrar por año y tipo de medio

- **Prioridad:** Should
- **Estado:** Parcial: año y mes en las fotos de un spot (también Global) y al añadir fotos

**Criterios de aceptación**

- Filtros en mapa y ficha

**Escenarios**

1. **Por año y mes en un spot.** CUANDO se filtran las fotos de un spot (también Global) por un año, o por un año y un mes ENTONCES solo salen las de ese periodo; sin filtro, todas. — *Comprobación:* `tests/periodos.test.ts` («enPeriodo»).
2. **Al añadir fotos.** CUANDO se añaden fotos a mano ENTONCES también se pueden filtrar por año y mes. — *Comprobación:* en el móvil.
3. **En el mapa y por tipo de medio.** CUANDO se filtra en el mapa, o por fotos o vídeos ENTONCES solo sale lo filtrado. — *Pendiente.*

## Historial

### Color, estilo y grosor de la línea, 2026-11-18 (ADR-0088)

Decidido por el usuario: en Editar spot y Editar ruta, una sección «En el mapa» con el color (uno de los 8 de la paleta, para la chincheta, el radio y la línea), el estilo de la línea (continua, discontinua o de puntos) y su grosor (fina, media o gruesa). Sin elegir, los de siempre: el color que le toca, el paseo de un spot continuo, la línea de una ruta discontinua y el grosor medio. No se cambia la precisión de la línea de los spots.

### En Editar, 5 colores en una fila y la línea dibujada, 2026-11-18 (ADR-0090)

Decidido por el usuario: los colores caben en una sola fila, también en un móvil pequeño: se eligen 5 (naranja, ámbar, verde, azul y morado, los más distintos); los spots sin color elegido siguen con los 8 de la paleta, así que ninguno cambia. Línea y Grosor llevan, a la derecha de su texto y a su altura, un botón con el dibujo de cada opción (continua, discontinua y de puntos; fina, media y gruesa), en azul como los demás botones: el elegido, en blanco sobre azul.

### Diseño del spot o de la ruta, en un desplegable, 2026-11-18 (ADR-0092)

Decidido por el usuario, para ahorrar espacio: el color, la línea y el grosor van en un desplegable, «Diseño del spot» o «Diseño de la ruta», cerrado al abrir la pantalla (también al editar), con el título, un círculo del color, el dibujo de la línea elegida y la flecha. Sin abrirlo, los mismos valores en un spot y en una ruta: un color al azar de los 5 al crearlo (se guarda, así que sale marcado), línea discontinua (el paseo de un spot deja de ser continuo) y grosor medio.

### Editar con la dirección, el radio en el mapa y las categorías, 2026-11-18 (ADR-0091)

Decidido por el usuario, a partir de una captura de un rediseño de Nuevo spot: la casilla de arriba dice la dirección de la chincheta («Calle Poeta Pedro Lezcano, Arucas») al abrir y al pararse el mapa, al crear y al editar (por comodidad; la posición de la chincheta sale hacia el geocodificador del sistema y se cuenta en la política de privacidad, S17); «Radio: 150 m» en una píldora arriba a la derecha (solo informa); una mano delante de «Mueve el mapa para colocar el spot»; el mapa, de al menos 300 de alto; el círculo del radio, como siempre. Bajo el nombre, una fila que se desliza con las categorías del spot, opcionales y de eventos: Cumpleaños, Fiesta, Visita, Actividad, Deporte, Concierto, Viaje y Otra; su icono sale donde sale el del tipo de una ruta.

### Editar en tarjetas y Home en la ficha, 2026-11-18 (ADR-0094)

Decidido por el usuario: en Editar (crear y editar, spot y ruta), cada sección en su tarjeta, como en Ajustes: nombre y tipo («Tipo de spot» para las categorías del spot, «Tipo de ruta» en una ruta); radio o precisión de la línea; y el diseño. En spot y ruta, el mismo orden: título, botones y la ayuda debajo. El tipo de ruta «Otra» se queda. En la ficha de un spot o ruta (y en Global), Home arriba a la izquierda de la portada y también en la barra fija al bajar: vuelve al mapa como estaba; el botón Mapa sigue abriéndolo en el spot.

### Las fotos de un spot borrado se quedan en Global, 2026-11-19 (ADR-0103)

Decidido por el usuario, al ver que un spot de prueba recién creado («Test 4») se llenaba con 14 fotos de otros días, de spots de prueba ya borrados en el mismo sitio. Al borrar un spot o una ruta, las fotos que entraron en él a mano, hechas desde él o por la marcha se quedan solo en Global, y ningún spot nuevo las recoge por GPS. Las hechas con Foto en Global siguen entrando por GPS en el spot que las contiene, también en uno creado después. Vale para lo que se borre desde ahora: las de spots borrados antes siguen entrando por GPS; para sacarlas de un spot, se quitan a mano.

### Siete colores para elegir en Editar, 2026-11-19 (ADR-0105)

Decidido por el usuario, al ver que en la pantalla hay ancho para más: en Nuevo spot, Nueva ruta y al editarlos se eligen 7 colores en una fila, los 5 de antes (naranja, ámbar, verde, azul y morado) y, al final, turquesa y rosa; el color al azar al crear sale de los 7. La paleta sigue con 8 (el rojo no se ofrece, por parecerse al naranja), así que ningún spot ya creado cambia de color.

### Al crear, se vuelve al mapa, 2026-11-24 (ADR-0110)

Decidido por el usuario: al guardar un spot o una ruta nuevos, se cree manteniendo pulsado el mapa o con «Nuevo spot» y «Nueva ruta», se vuelve al mapa con él elegido. Ya no se abre la galería para añadirle fotos ni su pantalla: las fotos se hacen después, desde el panel o con la cámara del móvil. Las de la galería se añaden a mano desde su pantalla, con «Añadir».

### Crear un spot o una ruta desde el mapa, 2026-11-24 (ADR-0111)

Decidido por el usuario: al mantener pulsado el mapa, la tarjeta dice «Nuevo spot o ruta aquí» y lleva dos botones lado a lado, del mismo ancho y los dos en azul: «Crear spot» y «Crear ruta». La ruta tiene su salida en ese punto.

### Crear un spot más simple, 2026-12-01 (ADR-0135)

Decidido por el usuario, para simplificar la pantalla: en un spot, al crear y al editar, el mapa ocupa al menos el 45 % del alto de la pantalla (antes, 300); las 8 categorías van en una rejilla de 4 × 2, con el icono encima y el nombre debajo (en dos líneas si no cabe), todas a la vista, sin deslizar; y el radio va en un desplegable como el del diseño, cerrado al abrir, con «Radio», el elegido (150 m de fábrica) y la flecha en su cabecera. La ruta, como estaba, salvo sus tipos, en la misma rejilla (ver [spec-rutas.md](spec-rutas.md)). Al probarlo, también en crear y editar una ruta: en el modo claro, el fondo del formulario más oscuro (`#cbd1d8`), para que resalten las tarjetas y se vea el corte con el mapa; en el oscuro, las tarjetas más claras (`#2e415b`).

### El visor, de lado y con zoom, 2026-12-02 (ADR-0151)

Pedido por el usuario: «esta ventana si se pone en horizontal deberia agrandar la imagen para que quepa pero sin embargo los icomos se quedan donde estan rotando unicamente los textos y el icono de todo paara que se lean horizontalmente. Tambien debe permitir al usuario agrandar o reducir el tamaño de la foto». Decidido por el usuario: el título, girado y pegado al borde que queda arriba, junto al ✕; el zoom, pellizcando (de la foto entera a 5×) y con doble toque (2,5×); los vídeos giran, pero sin zoom.


## Historias y tickets relacionados

### RF-03 / RF-07

#### HU-02 — Crear y completar un spot

**Como** persona que visita un lugar o celebra un evento, **quiero** crear un spot y añadir fotos, **para** consultar su historia aunque parte del evento ocurra fuera del radio.

**Criterios de aceptación**

- Crear registra nombre, punto y radio.
- Añadir una foto a mano conserva sus coordenadas reales.
- La asignación manual prevalece frente a la automática por GPS.
- Borrar un spot no borra los originales de la galería.

**Estado:** construido; quedan comprobaciones de avisos y borrado. **RF:** RF-03/RF-07. **Fuente:** `docs/specs/spec-spots.md`.

**Tickets relacionados**

- [DOC-FE-02](../tickets/doc-fe-02-sincronizar-mapa-y-panel.md)
- [DOC-DB-01](../tickets/doc-db-01-migraciones-sqlite-recuperables.md)

### RF-06

#### HU-08 — Ampliar una foto en el visor

**Como** persona que revisa sus recuerdos, **quiero** ampliar una foto con un gesto de pellizco, **para** ver detalles sin salir del visor.

**Criterios de aceptación**

- El pellizco funciona desde el primer dedo, sin necesitar doble toque.
- La lista no se queda con el gesto antes que la foto.
- Deslizar sigue permitiendo pasar de una foto a otra.

**Estado:** corregido y comprobado en el S25. **Fuente:** P38.

**Tickets relacionados**

- [DOC-FE-05](../tickets/doc-fe-05-coordinar-gestos-del-visor.md)
