# ADR-0070: Arrancar en el mapa y volver a una única instancia

> Sustituida en parte por [ADR-0071](https://github.com/palices/daspot/blob/develop/docs/adr/0071-cerca-solo-a-peticion-del-usuario.md): Cerca nunca se abre automáticamente; solo al pulsar la brújula.

- **Estado:** Aceptada; comprobación visual y medición completa en móvil pendientes
- **Fecha:** 2026-11-14
- **Amplía:** [ADR-0067](0067-mapa-con-panel-deslizante.md) (T22)
- **Sustituye en parte a:** ADR-0067 (arranque y filtros pendientes) y [ADR-0066](https://github.com/palices/daspot/blob/develop/docs/adr/0066-centrar-en-mi-en-dos-pasos.md) (el centrado tiene en cuenta el panel)

## Contexto

El mapa ya reúne las tarjetas y las acciones, pero la app seguía arrancando en Mis spots. Abrir el mapa desde otras pantallas añadía otra instancia a la pila. Los encuadres dejaban un margen inferior fijo, aunque el panel tapase más superficie.

## Decisión

- El mapa pasa de `src/app/mapa.tsx` a `src/app/index.tsx` (`/`). La pantalla anterior se conserva en `src/app/gestion.tsx` (`/gestion`, también `daspot://gestion`), cumpliendo H2.
- No se añaden botones de gestión: el usuario indica que ya accede desde el mapa. Se mantienen el nombre, la foto y el lápiz de cada spot como entradas a su pantalla.
- `mapa.tsx` conserva los enlaces antiguos y devuelve al mapa raíz con sus parámetros. `irAlMapa` usa `router.dismissTo`, no crea otro mapa, sustituye los parámetros anteriores e identifica cada nueva petición, incluso si se repite el mismo spot.
- El layout usa `unstable_settings.anchor: 'index'` (Expo Router SDK 58): los enlaces a otras pantallas conservan el mapa debajo.
- Solo el mapa atiende accesos rápidos, notificaciones, precarga inicial y ruta de prueba. Las acciones de notificación mantienen su comportamiento.
- Los parámetros de mapa descartan ids inválidos, valores repetidos y coordenadas incompletas, no finitas o fuera de Mercator. No se elimina el aviso de Cerca; una apertura pendiente queda invalidada al cambiar de petición o abandonar el spot.
- **Atrás**, decidido por el usuario: deja el spot y mantiene la marcha activa. Con el panel subido lo pliega; con una ficha vuelve a la lista. Los modos y menús abiertos se cierran antes. La ✕ y Terminar conservan su comportamiento anterior.
- **Los filtros siguen junto a la brújula por ahora**, por decisión expresa del usuario del 2026-11-14. Se aplaza su traslado a la cabecera.
- Los encuadres reservan el alto del panel y los créditos. El encuadre inicial espera a los datos y a las medidas. La travesía restablece márgenes cero para conservar su cálculo de miniaturas sobre toda la pantalla.

## Alternativas consideradas

- Abrir un mapa nuevo desde cada pantalla: duplica la vista nativa y sus suscripciones.
- Eliminar Mis spots: incumple H2.
- Añadir un acceso de gestión o mover ahora los filtros: no es lo que pide el usuario.

## Consecuencias

- Se conserva la compatibilidad de los enlaces y las pantallas, con el mapa como punto de retorno.
- `src/parametrosMapa.ts` y `margenesConPanel` son dominio puro, comprobado con pruebas de regresión.
- S3 queda parcialmente mitigado para el mapa; siguen pendientes los parámetros de editar y de la pantalla del spot y la validación del identificador de galería.
- No cambian permisos, dependencias, esquema SQLite ni ficheros del usuario.
- La ficha antigua con miniaturas se conserva sin añadir una entrada nueva. Sigue pendiente decidir su uso.

## Validación

- 91 pruebas pasan; TypeScript y lint limpios.
- Pendiente comprobar visualmente en el móvil: arranque, Atrás con y sin marcha, enlaces repetidos, notificaciones y encuadres.
- Rendimiento: medir con JavaScript de producción, como indica P17. La compilación del bundle de Metro y el tiempo de la Activity no equivalen al tiempo hasta ver el mapa.

