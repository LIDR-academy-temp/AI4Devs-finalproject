# ADR-0067: El mapa como pantalla principal, con un panel deslizante

> Sustituida en parte por [ADR-0071](https://github.com/palices/daspot/blob/develop/docs/adr/0071-cerca-solo-a-peticion-del-usuario.md): Cerca nunca se abre automáticamente; solo al pulsar la brújula.

- **Estado:** En curso; ampliada y sustituida en parte por [ADR-0070](0070-arranque-en-el-mapa-y-retorno-unico.md) (arranque, Atrás, encuadres y aplazamiento de filtros), [ADR-0079](https://github.com/palices/daspot/blob/develop/docs/adr/0079-franja-de-creditos-encima-del-panel.md) (créditos del mapa en una franja encima del panel) y [ADR-0080](https://github.com/palices/daspot/blob/develop/docs/adr/0080-pestana-guardados-en-el-panel.md) (pestañas, con Guardados, a la vista con el panel plegado). Ampliada por [ADR-0154](https://github.com/palices/daspot/blob/develop/docs/adr/0154-la-ficha-antigua-del-mapa-a-su-componente.md) (la ficha con miniaturas, a su propio componente, sin montar)
- **Fecha:** 2026-11-13
- **Sustituye en parte a:** [ADR-0045](https://github.com/palices/daspot/blob/develop/docs/adr/0045-rutas-aparte-en-el-mapa-y-botones-con-borde.md) (listas de spots y rutas en la barra del mapa), [ADR-0047](https://github.com/palices/daspot/blob/develop/docs/adr/0047-las-dos-listas-del-mapa-alejan-igual.md), [ADR-0052](https://github.com/palices/daspot/blob/develop/docs/adr/0052-velo-del-mapa-al-abrir-las-listas.md) y [ADR-0053](https://github.com/palices/daspot/blob/develop/docs/adr/0053-toque-con-el-color-de-la-chincheta-en-las-listas.md) (abrir y elegir en esas listas)
- **Idea:** [T22](https://github.com/palices/daspot/blob/develop/docs/to-do/T22-mapa-como-pantalla-principal.md)
- **Origen:** decisión del usuario: "las aplicaciones entran por los ojos", y quien use DaSpot vivirá en el mapa. El resto son pantallas de gestión.

## Contexto

DaSpot tenía dos pantallas principales: inicio (Global, Mis spots, Mis rutas y la marcha) y el mapa. El mapa ya acumulaba muchos botones: la barra con Inicio y las listas, la columna de la derecha, los filtros de Cerca, las fichas y la etiqueta del spot activo. Esa etiqueta se quitó porque no cabía.

## Decisión

**Panel deslizante abajo, tipo Google Maps** (`src/componentes/PanelMapa.tsx`):

- **Tres alturas:** plegado, medio y desplegado.
  - Se arrastra desde la cabecera (un gesto rápido salta a la siguiente altura) y la barrita cambia de altura al tocarla.
  - Está hecho con `Animated` y `PanResponder` de React Native, **sin librerías nativas nuevas**: así no hay que recompilar. `@gorhom/bottom-sheet` necesitaría `react-native-reanimated` y `gesture-handler` enlazados en la app.
- **Cabecera (plegado),** decidida por el usuario:
  - lo que está en marcha;
  - el spot o ruta activo, con Foto, Vídeo y dejarlo (✕);
  - si no hay nada, el resumen "N spots · M rutas" con "Nuevo spot".
- **Cuerpo:** lo de inicio (`src/componentes/Inicio.tsx`, que comparten inicio y el panel): las pestañas Mis spots y Mis rutas, Global, las tarjetas y "Nuevo spot" y "Nueva ruta". Tocar una tarjeta pliega el panel y lleva al spot en el mapa.
- **Se esconde** con una ficha, al situar una foto, al crear un spot aquí y en modo travesía.
- **Con Cerca abierto,** se pliega.
- **Lo flotante** (columna de la derecha, aviso de OpenStreetMap, pista, filtros de Cerca y avisos) sube y baja con el panel, y desaparece con el panel desplegado.
- **Barra de arriba:** se quitan Inicio y las listas de Spots y Rutas. Queda un botón "DaSpot" (Acerca de y, más adelante, ajustes).
- **Foto y Vídeo** del spot activo pasan de la columna de la derecha al panel.
- **El cuerpo del panel va recortado,** para que nada asome bajo los botones del sistema (Android) ni la barra de inicio (iOS).

**Segunda entrega (2026-11-13):**

- **Ficha del spot (o de Global) dentro del panel,** decidido por el usuario.
  - Cabecera: ← para volver a la lista, nombre y cifras, borrar, Foto y Vídeo.
  - Cuerpo: las miniaturas y "Ver fotos del spot".
  - Al abrirla, el panel sube a media altura. Antes era una tarjeta flotante (`FichaSpot`).
- **El panel arranca a media altura,** decidido por el usuario al verlo: el mapa arriba y lo de inicio abajo.
- **Fuera el código de las listas antiguas:**
  - el velo al abrirlas (ADR-0052);
  - elegir sin cerrar (ADR-0053);
  - "ver todo" al abrirlas (ADR-0047);
  - cerrar la ficha al hacer zoom, que solo tenía sentido con la ficha flotando sobre el mapa.

**Ajustes tras verlo en el móvil (2026-11-13),** decididos por el usuario:

- Sin nada activo ni en marcha, la cabecera ya no dice "N spots · M rutas" (las cifras van en las pestañas). En su lugar lleva **"Nuevo spot" y "Nueva ruta"**, y esos botones dejan de estar al final de la lista.
- **Barra fina siempre visible** a la derecha de la lista (`ListaConBarra`), gris azulada, que indica que se puede desplazar y dónde se está. Es propia porque la del sistema, en Android, solo sale al moverse y no admite color.

**Dentro de un spot (2026-11-13),** decidido por el usuario: "Foto y Vídeo, las dos únicas opciones al estar en el spot".

- **Panel fijo:** al entrar en un spot, ruta o Global (desde la lista o tocando su chincheta), el panel queda plegado y **fijo**, sin barrita y sin poder subirlo, hasta que se cierra con ✕ (`PanelMapa fijo`).
  - Muestra su foto (la portada), el nombre y las cifras ("Spot · N fotos · N visitas"). Si está en marcha, muestra "En marcha desde las … · Terminar".
  - Un botón con **lápiz** (azul, redondo, con el borde de siempre), el nombre o la foto abren la pantalla del spot (gestión).
    - El usuario lo pidió al verlo en el móvil. Primero fue un ⓘ delante de la foto; luego, un lápiz, que indica mejor "editar el spot o la ruta".
    - Al final va **a la izquierda de Foto**. Orden de la fila: foto, nombre, lápiz, Foto, Vídeo y ✕.
  - **En marcha,** el panel se vuelve **azul**, como la tarjeta "En marcha" de Mis spots y de la pantalla del spot (decidido por el usuario: "no solamente texto").
    - Los textos van en blanco, con el icono de marcha ◉ delante de "En marcha desde las … · Terminar". El icono va en **rojo vivo** (`colores.rojoMarcha`, `#ff3b30`) para que destaque sobre el azul, como pidió el usuario.
    - El lápiz, Foto y Vídeo pasan a blancos con el icono azul (`PanelMapa colorFondo`).
  - **"Terminar"** acaba la marcha y abre la pantalla del spot o ruta para ver lo hecho (decidido por el usuario). La función es `terminarYVer`.
  - **La ✕ con el spot en marcha también la termina** y abre su pantalla. Antes solo dejaba el spot, y salía una tarjeta "En marcha" que daba a entender que había que terminar otra vez.
  - **Fuera del spot con la marcha en curso** (al dejarlo con ✕), la cabecera enseña la **misma fila** que dentro, en una tarjeta azul y sin ✕ (la marcha se acaba con "Terminar"). Antes salía la tarjeta "En marcha" de Mis spots, con otro diseño, y el usuario pidió que fuera igual. Las dos usan `filaSpot`, y Foto y Vídeo usan `fotosEn`.
- **Foto y Vídeo:** si el spot no está en marcha, avisan "Todas las fotos (o vídeos) que hagas a partir de ahora se quedarán en «X»" (Cancelar / Seguir).
  - Al seguir, lo ponen en marcha (ADR-0043), con el aviso de cambio si había otro y el permiso de la notificación (ADR-0049), y abren la app Cámara del móvil (ADR-0048).
  - Si ya estaba en marcha, abren la cámara directamente.
  - En Global no hay marcha: capturan desde DaSpot, como antes.
- **Tocar la chincheta entra en el spot,** como ya hacía. La ficha con miniaturas deja de abrirse desde la interfaz. Su código se conserva (`CabeceraFicha`, `CuerpoFicha`) hasta que el usuario decida.
- **Cerca activado por defecto:** al entrar en un spot o ruta, Cerca se abre solo a su alrededor, con la última distancia y filtro, y el mapa mantiene el encuadre del spot.
  - Si el aviso de privacidad no está aceptado, se pide la primera vez; si se cancela, no se vuelve a abrir solo hasta que se toque la brújula.
  - En Global y sin spot, no se abre.

**Más ajustes tras verlo en el móvil (2026-11-13):**

- **Pestañas del panel** con aspecto de pestaña, para no confundirlas con "Nuevo spot" y "Nueva ruta" (decidido por el usuario): icono, texto y contador, y una raya azul bajo la activa (`PestanasInicio comoPestanas`). En la pantalla Mis spots siguen como botones.
- **Barra de desplazamiento** más oscura (gris al 70 %) y más gruesa (6 px).
- **Cerca solo:** se abre también al entrar en el mapa con un spot pedido (desde la pantalla del spot, por ejemplo), y conserva la última distancia y el filtro (`cerca.abrir(…, { conservar: true })`). Antes volvía a 5 km y "Todo".
- **Créditos del mapa:** el logotipo de MapLibre y su ⓘ suben con el panel (ADR-0062).
- **Sin spots ni rutas propios,** el panel arranca plegado, con solo "Nuevo spot" y "Nueva ruta" (decidido por el usuario). Con alguno, a media altura. Hasta leer los datos (`useInicio().cargado`), oculto, para que no dé un salto. Lo que elija después el usuario (arrastrar, entrar en un spot) manda.
- **La brújula (Cerca) siempre a la vista** en la columna de la derecha, también sin spot. El usuario lo había pedido varias veces.
  - Dentro de un spot o ruta, abre o cierra Cerca a su alrededor.
  - Sin spot (o en Global), lo abre alrededor del centro de lo que se ve (`cercaDe = 'mapa'`, `alternarCercaDelMapa`).
  - Los filtros de Cerca salen en los dos casos.

**Pantalla del spot y Cerca (2026-11-13),** decidido por el usuario:

- **Pantalla del spot:** la fila queda en **Editar, Añadir y Mapa**. Editar, con el mismo formato que Añadir y a su izquierda, lo pidió el usuario. Se quita el **botón de inicio** de arriba a la izquierda (y "Inicio" de la barra compacta): el inicio es ahora el mapa. Después se quita también el **lápiz de arriba a la derecha** (pedido por el usuario), que repetía Editar; su hueco se deja para que la portada mida lo mismo.
- **Pantalla del spot (antes):** se quitan Foto, Vídeo y Cerca de su fila de acciones. Hacer fotos en el spot va por la tarjeta "En marcha" y por el panel del mapa, y Cerca, por la brújula del mapa. **Añadir** (fotos de la galería a mano) y **Mapa** se quedan: Añadir es la única forma de esa función (H2).
- **El aviso de Foto y Vídeo** del panel añade "Termina sola a medianoche.", como la tarjeta "En marcha".
- **Cerca abre con la última distancia solo si esa zona ya está guardada.** Si falta algo por descargar, empieza en 5 km.
  - Antes, a 50 km en una zona nueva (Alemania), eran 32 peticiones a Overpass; el servidor público dio "ocupado" a los 80 segundos.
  - Se comprueba con `buscarCerca(…, { soloCache: true })` y su `aDescargar`.

**Regla H2 del harness:** ninguna pantalla se elimina. Inicio (Mis spots) se queda, y cuando el mapa sea la pantalla de arranque pasará a ser la de gestión.

**Pendiente (siguientes entregas),** decidido por el usuario:

- los filtros de Cerca en la cabecera plegada;
- el mapa como pantalla de arranque, con Mis spots como gestión (rutas, enlaces `daspot://`, accesos rápidos y notificación);
- el botón Atrás pliega el panel o, con la ficha abierta, vuelve a la lista;
- encuadrar el mapa teniendo en cuenta el alto del panel;
- el estilo del mapa ([T23](https://github.com/palices/daspot/blob/develop/docs/to-do/T23-estilo-del-mapa.md)).

## Consecuencias

- Inicio y el mapa comparten las mismas piezas: no hay listas duplicadas.
- Desde ADR-0070, el mapa es el inicio y atiende los accesos rápidos y la notificación (`useInicio({ atenderAccesos: true })`). Gestión no los atiende: si lo hicieran las dos pantallas, se ejecutarían dos veces.
- Punto de vuelta: el commit `e630574`, anterior al panel.

