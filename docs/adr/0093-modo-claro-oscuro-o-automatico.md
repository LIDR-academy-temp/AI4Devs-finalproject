# ADR-0093: Modo claro, oscuro o automático, elegido en Ajustes

- **Estado:** Aceptada; sin comprobar en el móvil
- **Fecha:** 2026-11-18
- **Amplía:** [ADR-0045](https://github.com/palices/daspot/blob/develop/docs/adr/0045-rutas-aparte-en-el-mapa-y-botones-con-borde.md) (el borde de los botones toma el color de cada modo) y [ADR-0089](https://github.com/palices/daspot/blob/develop/docs/adr/0089-ajustes-con-el-diseno-de-google-stitch.md) (la tarjeta de DaSpot en Ajustes)
- **PRD:** «Manejo visual y sencillo» y «Modo claro, oscuro o automático»

## Contexto

La app solo tenía colores claros, en un objeto fijo (`colores` de `src/tema.ts`), y cada pantalla creaba sus estilos al cargarse (`StyleSheet.create` fuera de los componentes, en 26 ficheros). El usuario pidió un modo oscuro para todas las pantallas, con un boceto de Ajustes en oscuro, y elegirlo a la derecha de la tarjeta de DaSpot en Ajustes.

Decisiones del usuario (2026-11-18), entre las opciones que se le propusieron (H1):

- **tres opciones:** Claro, Oscuro y Automático (el del móvil), con tres botones pequeños: sol, luna y «A»; **sin elegir, Automático**;
- **colores:** los del boceto: fondo azul marino casi negro y acento cian;
- **el mapa sigue su propio tema** (el del menú de temas, ADR-0068): no cambia al cambiar el modo;
- **el cambio es al momento**, en todas las pantallas, sin reiniciar.

Del boceto solo se toman los colores: lo inventado que trae («Activo», «PRO», «GPS Engine», «Recomendado», señal…) ya se había descartado en ADR-0089.

## Decisión

**Dominio** (`src/aspecto.ts`, puro, con pruebas)

- `Colores` (el tipo), `COLORES_CLARO` (los de siempre, sin cambiar ninguno) y `COLORES_OSCURO`.
- Colores nuevos, con el mismo valor que tenían escrito a mano en el modo claro, para que lo claro no cambie:
  - `superficie`: fondo de tarjetas, menús y botones claros (blanco en claro). `blanco` queda solo para textos e iconos sobre el azul o sobre fotos;
  - `bordeSuave`, `bordeCampo`, `bordeChip` y `separador`: los bordes finos que estaban escritos a mano;
  - `fondoFranja` (la franja de los créditos, ADR-0079), `desactivado` (botón que aún no se puede pulsar) y `textoPista` (lo que se lee en un campo vacío).
- Los oscuros, propuestos por el agente dentro de «los del boceto»:
  - fondo `#0b1220`, tarjetas `#151f2c` y partes fijas `#172234`;
  - texto `#e6edf5` y gris `#94a3b8`;
  - acento cian `#0e9fbf`, bastante oscuro para que el texto blanco se lea encima (3,1:1, texto grande);
  - borde de los botones `#22b8d6`, más claro que el acento para que se vea sobre el fondo;
  - verde `#34d399` y rojo de error `#f87171`.
  
  El panel del mapa y el rojo de grabar no cambian.
- `ModoAspecto` (`claro`, `oscuro`, `automatico`), `esModoAspecto`, `esquemaDe(modo, delMovil)` y `contraste(a, b)` (WCAG 2). Las pruebas comprueban, en los dos modos, que el texto, el gris, el azul y el error se leen sobre fondos y tarjetas (4,5:1), y que el blanco sobre el azul y el borde de los botones llegan a 3:1.

**Proveedor** (`src/componentes/Aspecto.tsx`)

- `ProveedorAspecto`, dentro de `SQLiteProvider` (en `_layout.tsx`), lee el modo guardado (`ajustes`, clave `aspecto`) **antes de pintar** (`leerAjusteAlMomento`, como el idioma, ADR-0081), para que no se vea un destello del otro modo. En automático usa `useColorScheme()`.
- `Appearance.setColorScheme` pasa el modo a lo nativo: los avisos de Android y el teclado siguen al elegido; en automático, al del móvil (`'auto'`).
- `useAspecto()`, `useColores()` y `useEstilos(crearEstilos)`. Cada fichero define `const crearEstilos = (colores: Colores) => StyleSheet.create({…})` y cada componente toma `const colores = useColores()` y `const styles = useEstilos(crearEstilos)`. La hoja de cada fichero se crea una vez por modo y se guarda (`WeakMap`).
- `colores` y `bordeBoton` ya no existen en `src/tema.ts`: si un componente nuevo los usa sin los hooks, `tsc` falla. El borde común pasa a `bordeBotonDe(colores)`.
- Lo de fuera de React (la notificación de «Sígueme») usa `COLORES_CLARO`.

**Pantallas**

- Las 26 pantallas y componentes con colores pasan a `crearEstilos` y a los hooks.
- La barra de estado y el fondo de las pantallas al entrar y salir (`contentStyle` del `Stack`) siguen al modo. En la ficha de un spot, la barra es clara sobre la foto y, con la cabecera fija, la del modo.
- **Lo del mapa no cambia con el modo:** el radio de Editar, los puntos de Global y la posición del usuario usan `COLORES_CLARO`, porque el mapa sigue su propio tema.
- El visor de fotos, los fondos oscuros sobre fotos y el panel antracita del mapa ya eran oscuros: no cambian.

**Ajustes:** `SelectorAspecto` (`src/componentes/SelectorAspecto.tsx`, aparte para no crear un ciclo de imports con `Idioma.tsx`), a la derecha de la tarjeta de DaSpot:

- tres botones de 36 con el borde común, en una fila: sol, luna y «A»;
- el elegido, en azul con el icono blanco;
- el lector de pantalla los lee como «Claro», «Oscuro» y «Automático, como el móvil», dentro de «Modo claro u oscuro». Textos en los 7 idiomas (`aspecto`).

**Nativo:** `app.json` pasa a `"userInterfaceStyle": "automatic"`. En Android el tema ya era `DayNight` y, sin `expo-system-ui`, ese valor no cambia nada: no hace falta recompilar. En iOS, sin «automatic» el móvil se quedaría siempre en claro, y ahí sí hace falta `prebuild`.

## Consecuencias

- El usuario elige claro, oscuro o el del móvil, y todas las pantallas cambian al momento.
- El modo claro se ve como antes: sus colores, también los que estaban escritos a mano, tienen el mismo valor.
- Cada pantalla nueva tiene que usar `useColores` y `useEstilos`, porque ya no hay colores fijos que importar.
- Los colores de un spot (paleta, chinchetas y líneas) no cambian con el modo. Están pensados para verse sobre el mapa, que tampoco cambia.
- En oscuro, algunos detalles pueden pedir ajuste al verlos en el móvil, como el gris de los botones desactivados o el contraste de algún icono. Se corrigen preguntando antes (H1).

