# ADR-0124: Tutorial interactivo con coach marks propios

- **Estado:** Aceptada; sustituida en parte por [ADR-0155](0155-sin-localizadores-gps-en-la-primera-version.md) (sin los pasos de los localizadores)
- **Fecha:** 2026-11-30
- **Backlog:** [T17](https://github.com/palices/daspot/blob/develop/docs/to-do/T17-tutorial-de-introduccion.md)
- **PRD:** RF-21 ([tutorial.md](https://github.com/palices/daspot/blob/develop/docs/prd/tutorial.md))

## Contexto

El usuario quiere un tutorial **interactivo** que explique todos los botones de la pantalla principal y cómo se hace cada cosa (crear un spot, una ruta, las listas, Cerca, Ajustes), con una bienvenida antes del permiso de la galería (T17). Decidió que el usuario toque el botón de verdad, que el spot y la ruta se creen de verdad, que vaya por partes y el estilo (burbuja junto al botón, aro que late, oscurecido al 70 %).

Los pasos están en tres pantallas (el mapa, Nuevo spot o Nueva ruta y Ajustes), que son modales de Expo Router encima del mapa. Lo iluminado cambia de sitio (el panel sube y baja, los menús se abren y se cierran) y algunos botones solo existen a veces (los localizadores con Traccar, las pestañas fuera de un spot).

## Decisión

- **Coach marks propios, sin librería** (las de React Native no conocen las pantallas de Expo Router ni dejan pasar el toque al botón real):
  - el dominio, puro y probado, en `src/tutorial.ts`: partes, pasos (`PASOS`), su avance (`toca`, `libre`, `mira`, `haz`), qué pasos se ven según las condiciones, lo visto y la geometría del hueco y la burbuja;
  - la parte de React en `src/componentes/Tutorial.tsx`: `ProveedorTutorial` (en `_layout.tsx`, dentro de `EnMarcha`) y la `CapaTutorial` que pinta cada pantalla con pasos, la última, encima de todo.
- **Medir lo iluminado:** cada botón se apunta con una ref (`objetivo(id)`, con la ref en caché para que no cambie entre pintadas). La capa mide con `measureInWindow` lo iluminado y a sí misma cada 250 ms, y resta: así sigue al panel y a los menús. Si lo iluminado no se ve entero en la parte visible de un formulario (medida del propio `ScrollView`: debajo del mapa de Nuevo spot, encima del teclado), lo desplaza hasta el borde de arriba de esa parte (`desplazamientoPara`, con 700 ms entre desplazamientos; `useDesplazableTutorial`). La posición dentro del formulario se mide con `measureLayout` respecto a su contenido (`getInnerViewRef`), y el desplazamiento de ahora sale de las medidas: apuntado con `onScroll`, en el OPPO no coincidía y el formulario no se movía. Al principio se desplazaba una sola vez y al 30 % de la pantalla, y en Nueva ruta el tipo quedaba detrás del mapa. Fuera del paso del nombre, el teclado se esconde (`pideTexto`).

- **El velo:** una `View` con un borde enorme (del tamaño de la diagonal de la pantalla) y `borderRadius` igual al radio del hueco más el borde, que deja un hueco redondo o con las esquinas redondeadas; encima, un aro animado (escala; quieto con «Quitar animaciones»).
- **El foco se desliza** (decidido por el usuario: al abrir un menú, el salto del botón al menú parecía ir a otro botón):
  - el proveedor guarda dónde quedó el foco del último paso de cada pantalla (`ponerFoco`: hueco, alto de la burbuja y flecha); se borra al acabar una parte y al terminar;
  - el paso nuevo lo lee al montarse (`focoAnterior`) y, cuando mide lo suyo, anima un `Animated.Value` de 0 a 1 en `MS_DESLIZAR_FOCO` (350 ms);
  - el velo, el aro, la burbuja y la flecha interpolan con él su posición, su tamaño y su radio;
  - mientras lo nuevo no se ve, se pinta el hueco anterior (`huecoMostrado`);
  - todo con el driver de JS, porque el nativo no anima posición ni tamaño y en una misma vista no se mezclan los dos; por eso el latido del aro también pasa al driver de JS;
  - sin animación con «Quitar animaciones».
- **El dedo en el asa del panel** (decidido por el usuario: en «Sube el panel» no se veía que se arrastra):
  - los pasos con `gesto: 'subirPanel'` (el asa de «Los botones del mapa» y la de «Tus spots y tus rutas») pintan una mano (`hand-pointing-up` de MaterialCommunityIcons, en `colores.dedoTutorial` con la sombra `colores.sombraDedoTutorial`) sobre el asa;
  - el proveedor tiene un `Animated.Value`, `empujePanel`, que `PanelMapa` suma a su alto (`Animated.add(visible, empujePanel)`) y `app/index.tsx` a lo flotante del mapa y a la franja de créditos (`encimaDelPanel`), que suben con él como al arrastrarlo; el foco lo anima en bucle: espera, aparece la mano, sube `SUBIDA_DEDO` (80) en 700 ms, se queda, se desvanece y baja;
  - la mano, el velo y el aro se mueven con el mismo valor (`translateY`): el hueco va pegado al asa y lo de encima (centrar) queda bajo el velo. `huecoConDedo` solo coloca la burbuja, encima de donde llega el asa, para que no se meta debajo. Al principio el hueco se alargaba hacia arriba y centrar, que no subía, se quedaba iluminado dentro (visto en el OPPO, pedido por el usuario);
  - mientras `empujePanel` no es 0, la capa no mide (el asa está subida): si no, el hueco subiría y bajaría con ella;
  - al dejar el paso, `empujePanel` vuelve a 0 en 150 ms; arrastrar el panel lo para y lo pone a 0, para que el arrastre no pelee con la animación;
  - con «Quitar animaciones», la mano quieta y el panel sin moverse. Todo con el driver de JS: el alto del panel no lo anima el nativo.
- **El toque:** cuatro `View` transparentes alrededor del hueco con `onStartShouldSetResponder` paran los toques de fuera; en «mira», otra encima del hueco. Así el toque de «toca», «libre» y «haz» llega al botón real.
- **Avanzar:** los botones de verdad llaman a `avisar(evento)` (`useTutorial`); el paso avanza si lo espera. Lo que no es un toque también avisa (mantener pulsado, entrar en un spot, crear el spot o la ruta). «Siguiente» hace lo mismo que el botón con las acciones que registra cada pantalla (`useAccionesTutorial`); si esa acción ya avisó, no avanza otra vez.
- **Qué se ve:** cada pantalla da sus condiciones (`useCondicionesTutorial`: Traccar conectado, spots propios, algo creado, dentro de un spot) y el dominio salta los pasos que no tocan. Un paso puede hacer algo al entrar o al salir (`alEntrar`, `alSalir`: cerrar los menús, salir del spot, ir a la pestaña de spots) y decir qué pasa si lo iluminado desaparece (`siDesaparece`: un menú que se cierra al elegir avanza; cancelar el punto nuevo vuelve atrás).
- **Cerca, dentro de «Los botones del mapa»:** la brújula es un paso «toca» (`cerca`) que abre Cerca de verdad, y le siguen `cercaFiltros` y `cercaResultados` («libre») y `cercaCerrar` («toca», la brújula otra vez); después, `centrar`. Al principio la brújula era «mira» y Cerca tenía su propia parte (7 partes): en el mapa, tocar la brújula no abría nada y el foco saltaba al botón siguiente (decidido por el usuario: abrir Cerca ahí y quitar su parte; quedan 6). `leerVistas` ya ignora lo que no es una parte, así que la «cerca» guardada en un móvil se descarta sola.
- **Lo que pide un paso:** un paso puede pedir algo antes de seguir (`pide`, hoy solo `'nombre'`); la pantalla dice si se cumple (`useRequisitoTutorial`) y, mientras no, «Siguiente» sale en gris y no responde (decidido por el usuario).
- **El ✓ del nombre no guarda antes de tiempo:** en Nuevo spot o Nueva ruta, `guardar` pregunta primero al tutorial (`guardarComoSiguiente`). Mientras el paso sea de esa pantalla y no sea «Guardar» (`guardarEsSiguiente`), el ✓ del teclado y el ✓ verde del campo hacen lo mismo que «Siguiente» y no guardan. Antes creaban el spot al momento (una ruta sin tipo no se guarda) y la parte volvía a empezar sin explicar el tipo, el radio ni el diseño (decidido por el usuario).
- **«Atrás»:** `volver` va al paso de `pasoParaAtras`: el último que se ve antes, en la misma pantalla, saltándose los de un menú (`siDesaparece: 'avanza'`), porque al volver el menú se cierra y se vuelve al botón que lo abre. Primero cambia el paso y después hace el `alSalir` del de ahora (cerrar el menú), para que el menú que se cierra no cuente como elegido. La brújula de Cerca cierra Cerca al entrar (`alEntrar: 'cerrarCerca'`), para tocarla otra vez al volver desde los filtros. No se cruza de pantalla: no se puede deshacer un spot guardado ni reabrir una pantalla cerrada. El botón atrás del móvil hace lo mismo (`BackHandler` en el foco) salvo si `atrasDelMovilVuelve` dice que no (sin paso anterior, o en el paso que espera salir de Ajustes); entonces hace lo de siempre. `siDesaparece: 'vuelve'` usa el mismo camino. Decidido por el usuario: «Atrás» en texto azul junto a «Siguiente».
- **La burbuja y «¡Hecho!»:** borde (y flecha) en `colores.bordeTutorial` (cian en los dos modos), para que se vean sobre el velo y sobre el mapa, que tiene su propio tema claro u oscuro (decidido por el usuario tras probarlo en el OPPO). Su fondo, `colores.fondoTutorial` (cian muy claro `#e0f5fa` en el modo claro, azul petróleo `#17465c` en el oscuro; el azul noche `#0f2d3d` del principio se parecía a las tarjetas `#151f2c`), y el aro de lo iluminado, también en `bordeTutorial`. En el OPPO, la burbuja y una tarjeta blanca de Ajustes se veían iguales y el aro blanco desaparecía: se perdía el foco (decidido por el usuario).
- **El panel, plegado al empezar cada parte:**
 al entrar en el primer paso de una parte, el tutorial hace la acción `plegarPanel` (decidido por el usuario tras probarlo: a media altura, la burbuja tapaba los botones del panel).
- **Al acabar una parte y al terminar:** `terminarParte` deja el mapa limpio con la acción `limpiarMapa` (la registra `app/index.tsx`: cierra los menús y Cerca, sale del spot, quita la ficha y pliega el panel; a su altura de siempre se desplegaba a media altura, decidido por el usuario) y pinta «¡Hecho!». Si `parteSiguiente` da otra sin ver, «¡Hecho!» es una ventana con «Seguir» (`seguir`) y «Terminar» (`terminar`, también el botón atrás); si no, se va sola tras `MS_HECHO`. «Saltar» es `terminar`. Ya no se distingue si se empezó con «Empezar» o con una parte (`seguidas`): siempre se pregunta (decidido por el usuario; antes seguía sola y el primer paso de la parte siguiente se quedaba en pantalla como si sobrara).
- **Salir de una pantalla:**
 la capa cuenta las pantallas montadas; al desmontarse una, espera 300 ms (el modo estricto de React monta dos veces) y, si no ha vuelto, avisa `salioEditar` o `salioAjustes`: si el paso lo esperaba, avanza; si era de esa pantalla, la parte empieza otra vez.
- **Dos contextos:** el de la API, estable, para que `app/index.tsx` no se repinte en cada paso; y el del estado, que solo leen las capas.
- **Lo visto, en la tabla `ajustes`:** `tutorial_partes_vistas` (JSON, en el orden de la lista), `tutorial_lista_vista` y `tutorial_bienvenida_vista`.
- **Sin importación circular:** `MenuIdioma` recibe la ref por una prop, porque `Tutorial.tsx` importa `Idioma.tsx`.
- **La bienvenida** (`Bienvenida.tsx`) la pinta `PermisoGaleria` antes del permiso, solo si no se ha visto y aún se puede pedir.

## Alternativas consideradas

- **Una librería de coach marks** (react-native-copilot, rn-tourguide): pintan en un `Modal` propio que no deja pasar el toque al botón real ni sigue a las pantallas modales de Expo Router.
- **Recortar el velo con SVG o una máscara:** más caro de pintar cada 250 ms y sin ventaja: el borde enorme ya da el hueco redondeado.
- **Medir solo al empezar cada paso:** lo iluminado se mueve (el panel, los menús, el teclado); medir de continuo es barato y no falla.

## Consecuencias

- Cada botón explicado lleva su `ref` y su `avisar`; un botón nuevo en la pantalla principal debería entrar en el tutorial (su paso en `PASOS` y su texto en los 7 idiomas: `tsc` avisa si falta uno).
- `tests/tutorial.test.ts` prueba el dominio; lo que depende del móvil (medidas, toques, el teclado) queda por probar en el móvil.
- `CabeceraPantalla` acepta `objetivoVolver` para que el tutorial ilumine su flecha.
- Ajustes gana la fila «Aprende a usar DaSpot», que vuelve al mapa y abre la lista.

