# Síntesis de la revisión n.º 2 — 2026-11-22

<!-- Prólogo de la revisión n.º 2. Lo escribe el agente adversarial-synthesis-verifier, independiente del revisor, después de contrastar con el código los dos informes de adversarial-code-architecture-reviewer. Es el punto de entrada para corregir: la tabla «Estado de la corrección» se actualiza con cada arreglo, hasta que la siguiente revisión la sustituya. El resto no se reescribe. No se quita ninguna sección: si no hay nada, «Nada». -->

| Campo | Valor |
| --- | --- |
| Revisión | n.º 2 |
| Fecha | 2026-11-22 |
| Estado | Sustituida por la [n.º 3](../2026-12-03/synthesis-review.md) |
| Commit | `d7dfa9f` en `feat/captura-foto-gps` (14 ficheros sin commit, ninguno de código, pruebas, scripts, plugins, `app.json`, `package.json`, ADR ni PRD; el revisor contó 13 antes de crear `docs/reports/2026-11-22/`) |
| Informes | [Código n.º 2](code-review.md) · [Arquitectura n.º 2](architecture-review.md) |
| Anterior | [n.º 1 · 2026-11-20](../2026-11-20/synthesis-review.md) |
| Siguiente | [n.º 3 · 2026-12-03](../2026-12-03/synthesis-review.md) |
| Corrección | 0 de 41 hallazgos corregidos · última actualización 2026-11-23 |

## 1. Veredictos

| Informe | Veredicto | Críticos | Altos | Medios | Bajos | Anterior |
| --- | --- | --- | --- | --- | --- | --- |
| Código | **RECHAZADO** | 1 | 6 | 8 | 11 | RECHAZADO (1/6/8/8) |
| Arquitectura | **ROTA** | 1 | 3 | 7 | 4 | ROTA (1/3/7/2) |

El código está parado: `285ebbc` solo guardó en git lo que la n.º 1 ya revisó en disco, y las métricas y la matriz de imports salen iguales (527 imports, 67 prohibidos). El problema de fondo es el mismo de la n.º 1: no hay capa de aplicación entre la UI y los adaptadores. Los casos de uso hablan con Expo (cámara, GPS, SQLite) y las pantallas, con SQLite. De ahí sale la mayoría de los 41 hallazgos de los dos informes: el componente gigante, las dos copias de los spots, las entidades en `db.ts` y que no haya pruebas fuera del dominio. Los 5 hallazgos nuevos son bajos y casi todos de documentación (R15 y R16 son reglas nuevas): ADR desfasados, restos de decisiones sustituidas, decisiones sin ADR y una ficha del mapa que nunca se abre.

Un matiz que cambia la primera decisión: ADR-0011 acepta que los casos de uso llamen directamente a las funciones de `db.ts` y `galeria.ts` («puertos implícitos»), pero el PRD lo prohíbe (`docs/prd.md:237`). El propio revisor acepta esa deuda en `code-review.md` §7, aunque luego cuenta esos imports como prohibidos para dar ADR-0011 por no cumplido. Antes de corregir, el usuario tiene que decidir cuál de los dos manda (sección 8).

**ADR** (sección 8 del informe de arquitectura, contrastada):

| Técnicos vigentes | Cumplen | En parte | No cumplen | Consecuencias que tocan y no se han hecho | Decisiones sin ADR | Producto pendiente de móvil |
| --- | --- | --- | --- | --- | --- | --- |
| 63 (el revisor dice 61: ADR-0032 y ADR-0038 son Mixtos, no de Producto) | 58 (el revisor dice 55; se suman ADR-0041, ADR-0032 y ADR-0038) | 4: 0013, 0045, 0081 y 0093 (el revisor dice 5, con 0041) | 1: 0011 | 0 | 5 (2 de ellas cubiertas en parte por ADR-0083, ADR-0085 y ADR-0096) | 29 (sin contrastar uno a uno) |

Lo decidido que no se ha hecho y más pesa son las capas de ADR-0011: cámara y ubicación siguen sin módulo propio y la UI va directa a los adaptadores. También pesa el índice de ADR, que se ha quedado atrás (ADR-0013 y 13 sustituciones parciales sin anotar). Lo hecho sin decidir que más pesa: la cámara con `expo-image-picker` y cómo se enseñan los errores al usuario.

## 2. Lo que se pidió verificar

Quien me lanzó no dio hipótesis: solo el número de la revisión y las rutas de los dos informes. Contrasto las afirmaciones de referencia en las que se apoyan los dos informes.

| Afirmación | Fuente | Resultado | Evidencia |
| --- | --- | --- | --- |
| «La aplicación solo importa el dominio» | `docs/prd.md:237` | Falsa | Los casos de uso hacen 17 imports prohibidos: 10 a adaptadores y 7 a librerías del móvil. Medido con mi script sobre el AST; las líneas exactas, en la sección 3 |
| «Los puertos son de momento implícitos: las funciones de cada módulo» | `docs/adr/0011-arquitectura-por-capas.md:19` | En parte | Vale para `db`, `galeria`, `notificaciones` y `traccar`. La cámara y la ubicación no tienen módulo: están en `src/diario.ts:2-5` y en `src/app/index.tsx:36` y `:497`. Hay 0 puertos |
| «La ficha con miniaturas deja de abrirse desde la interfaz. Su código se conserva hasta que el usuario decida» | `docs/adr/0067-mapa-con-panel-deslizante.md:69`; `0070-…md:38` | Cierta | `setFicha` solo recibe valor en `index.tsx:943` y `:954`, dentro de `mostrarFicha` y `mostrarFichaGlobal`, que solo se llaman con la ficha ya abierta (`:1038`, `:1041` y `:1472`). Contradice al PRD RF-05 («tocar abre una ficha con miniaturas», `docs/prd.md:111`) |
| El código de `src/` es el que revisó la n.º 1 y no se ha corregido nada | Los dos informes, §2 | Cierta | `git log 6e547fb..HEAD` da `285ebbc` y `d7dfa9f`; todas las métricas que medí coinciden con las de la n.º 1; la síntesis n.º 1 tiene los 36 hallazgos «Pendiente» |

## 3. Contraste con el código

Todo lo medí con mis propios comandos. La matriz de imports, los ciclos y los recuentos de `as`, `!`, `any` y `catch` salen de dos scripts míos sobre la API de `typescript` (`ImportDeclaration` y `ExportDeclaration`, `AsExpression`, `CatchClause`, `.catch(fn)`), no del `grafo.js` ni del `ast.js` del revisor. Guardé los scripts en la carpeta temporal de la sesión.

Resumen: 79 confirmados, 11 discrepan, 3 sin contrastar, 0 hallazgos descartados.

| Dato del informe | Comprobación | Resultado |
| --- | --- | --- |
| `d7dfa9f`, `feat/captura-foto-gps`, 13 sin commit, 0 en código | `git rev-parse --short HEAD`; `git status --short \| wc -l` → 14; `git status --short -- src tests scripts plugins index.ts package.json app.json docs/adr docs/prd.md \| wc -l` → 0 | Confirmado (el fichero 14 es la carpeta `docs/reports/2026-11-22/` del revisor) |
| Rango `6e547fb..d7dfa9f`: 2 commits, 11 ficheros, +477/−86 | `git log --oneline 6e547fb..HEAD`; `git diff --stat 6e547fb..HEAD -- src tests scripts plugins index.ts` | Confirmado |
| `tsc` sin errores | `npx tsc --noEmit` → salida 0 | Confirmado |
| Lint con 0 errores y 0 avisos | `CI=1 npx expo lint` → salida 0, sin avisos | Confirmado |
| 217 pruebas en 68 suites, 0 fallan | `npm test` → 217 pasan, 0 fallan, 68 suites | Confirmado |
| 22.285 líneas en 78 ficheros; 19 de más de 400; 7 de más de 800; `index.tsx` con 3.752 | `node -e` propio (sin `marcadoresSpot.ts`) | Confirmado, también la tabla fichero a fichero |
| UI: 42 ficheros | `node -e` sobre `src/app` y `src/componentes` | Confirmado |
| `PantallaMapa` en `index.tsx:296-3038`: 36 `useState`, 11 `useEffect`, 4 `useFocusEffect`, 15 `useRef`, 9 `useCallback`, 9 `useMemo`; 17 `<Layer>` y 10 `<GeoJSONSource>`; `editar.tsx`: 17 `useState` y 2 `useEffect` | `sed -n 296,3038p \| grep -cF` para cada hook; `grep -n "^function"` → `CabeceraFicha` empieza en `:3039` | Confirmado (la n.º 1 decía 37 porque `grep -c useState` cuenta también la línea del import) |
| 23 `as`, 8 `!` y 0 `any` | `ast.js` propio | Confirmado, las 23 y las 8 con su línea |
| `catch`: 8 vacíos, 9 `.catch(() => {})`, 11 que solo registran y 35 que devuelven un valor; 138 en total | `ast.js` propio: 8 + 9 + (1 + 10) + 35 + 75 = 138 | Confirmado |
| 6 `eslint-disable`, todos con su motivo, y 0 `@ts-` | `grep -rn eslint-disable src index.ts`; `index.tsx:846` y `:1379` llevan el motivo en la línea de antes | Confirmado |
| 41 llamadas a `mensaje(` | `grep -rn "mensaje(" src \| grep -v ^src/errores.ts` → 41 (`index.tsx` 15, `Inicio.tsx` 6, `[id].tsx` 5, `editar.tsx` 4…) | Confirmado |
| Con prueba: dominio 14/14, casos de uso 0/4, adaptadores 0/7 | `grep -hoE "from '\.\./src/[^']+'" tests/*.ts \| sort -u` → 14, todos del dominio | Confirmado |
| 69 colores fijos en 15 ficheros, 14 de ellos con comillas dobles | `node -e` propio por líneas → 69 en 15, mismo reparto; 14 con comillas dobles, 26 con simples o acento grave y 29 `rgb(a)(` | Confirmado. 26 + 29 = 55: la síntesis n.º 1 se equivocó por su patrón |
| 52 `tipo === 'ruta'\|'spot'` en 13 ficheros (25 en `index.tsx`); 13 `=== 'global'` en 4 | `grep -rnoE` y `grep -rcoE` | Confirmado |
| 11 `let`/`var` de módulo | `grep -rnE "^let \|^var " src` | Confirmado |
| 37 firmas con `SQLiteDatabase` fuera de `db.ts`; 13 ficheros con `useSQLiteContext()` | `grep -r "db: SQLiteDatabase" … \| grep -v ^src/db.ts`; `grep -rl` | Confirmado |
| `diario.ts`: 20 `Location.`, 2 `ImagePicker.`, 21 `db: SQLiteDatabase`; fan-in 11 | `grep -c`; fan-in con mi script | Confirmado |
| Commits por fichero: `mapa.tsx` 18, `index.tsx` 15, `db.ts` 13, `[id].tsx` 13, `tema.ts` 12, `editar.tsx` 12; 47 commits, 29 de ellos en `src/`; `Aspecto.tsx` y `textos/index.ts`, 1 cada uno | `git log --format= --name-only -- src \| sort \| uniq -c`; `git log --oneline \| wc -l`; `git log --oneline -- src \| wc -l` | Confirmado |
| `precargaEnMarcha` sin uso (y 39 exportaciones que solo se usan dentro) | `grep -rn precargaEnMarcha src tests scripts index.ts` → solo `alrededor.ts:317` | Confirmado lo de `precargaEnMarcha`; las 39, sin repetir |
| Matriz 4.1: 527 imports, 67 prohibidos, 14 solo de tipo, y cada celda | `imports.js` propio sobre el AST | Confirmado: las 35 celdas coinciden con las del revisor |
| R2: el único import del dominio sin `.ts` es `marcha.ts:5`, solo de tipo | `grep -nE "from '\./"` en los 14 ficheros | Confirmado |
| R3: 17 imports (`diario.ts:2`, `:3`, `:4`, `:5`, `:7`, `:44`, `:45`, `:47`; `importar.ts:1`, `:2`, `:4`; `alrededor.ts:3`, `:23`, `:36`; `pruebas.ts:4`, `:6`, `:7`) | `imports.js` | Confirmado, con las mismas líneas |
| R4: 47 imports en 22 de 42 ficheros (26 a adaptadores y 21 a `expo-sqlite`, `expo-media-library` y `expo-location`) | `imports.js` | Confirmado |
| R5: `db.ts:4` (tipo), `tareas.ts:4` y `:6` | `imports.js` | Confirmado |
| R6: 12 tipos en `db.ts:15-141` y 2 en `galeria.ts` | `grep -nE "^export (type\|interface\|class\|enum) "` | Confirmado |
| R7: 0 puertos; `expo-image-picker` y `expo-location` en 3 ficheros | `grep -rnE "Port\b\|interface "` → 0; `grep -rlnE` → `index.tsx`, `diario.ts`, `seguimiento.ts` | Confirmado |
| R9: 0 ciclos | Búsqueda en profundidad propia (aristas de retroceso) → 0 | Confirmado |
| Fan-in: `Aspecto.tsx` 29, `tema.ts` 29, `asignacion.ts` 23, `textos/index.ts` 23, `db.ts` 22 (I = 0,21), `Idioma.tsx` 22. Fan-out: `index.tsx` 38, `[id].tsx` 22, `Inicio.tsx` 20 | `imports.js fan` | Confirmado |
| Imports hacia ficheros sin capa: UI 61, adaptadores 4, casos de uso 2, entre ellos 14 | `imports.js sc` | Confirmado |
| R13: 0 ficheros de `android/` en git; `/android` en `.gitignore:41` | `git ls-files android \| wc -l`; `grep -n android .gitignore` | Confirmado |
| R11: 7 literales, todos nombres propios | — (no repetí `textos.js`) | Sin contrastar |
| Reglas: cumplen 5 de 16 | A partir de las comprobaciones de arriba | Confirmado |
| Hallazgos: 1/6/8/11 (26 `COD`) y 1/3/7/4 (15 `ARQ`) | `node -e` sobre los `### ID` y su `**Gravedad:**` | Confirmado |
| ADR: 105; 66 «Aceptada», 29 «Sustituida en parte» y 10 «Sustituida» | `node -e` propio sobre las 12 primeras líneas de cada ADR: los 10 y los 29 son los mismos que en la tabla 8.1 | Confirmado |
| Tabla 8.1 y 8.2: 95 vigentes, 61 técnicos vigentes, 61 filas en 8.2 (55, 5 y 1) | `node -e` sobre las tablas del informe | Confirmado: las tablas cuadran entre sí |
| Clasificación de los 4 ADR nuevos (0102, 0103 y 0104 Mixto; 0105 Producto) y de 12 al azar (0010, 0015, 0018, 0019, 0041, 0047, 0065, 0073, 0089 y 0101, más 0071 y 0096 como sospechosos) | Lectura de su «Decisión» | Confirmado en los 16 (0105 cambia `COLORES_PARA_ELEGIR`, pero lo decidió el usuario; vale como Producto) |
| ADR-0032 es de Producto | `docs/adr/0032-…md`, «Decisión»: el caso de uso `quitarDelSpot` con `asignarAMano(null)` y el indicador con `Animated.Value.setValue` | Discrepa: es Mixto. Su parte técnica se cumple (`diario.ts:187-196`) |
| ADR-0038 es de Producto | `docs/adr/0038-…md`, «Decisión»: `Marker` de MapLibre, `MapRef.project()` y `event.stopPropagation()` porque en Android MapLibre no pasa los toques a las vistas de un `Marker` | Discrepa: es Mixto. Su parte técnica se cumple (`index.tsx:1047`, `:1249`, `:1401`) |
| Ningún ADR técnico vigente se queda fuera de 8.2 | Con lo anterior | Discrepa: faltan ADR-0032 y ADR-0038. En la muestra salieron 2 Mixtos entre unos 10 de Producto: puede haber más |
| COD-001: `diario.ts:2-5` importa `expo-image-picker`, `expo-location`, `expo-sqlite` y `react-native` | `sed -n 1,48p src/diario.ts`; `git log 6e547fb..HEAD -- src/diario.ts` → nada | Confirmado |
| ARQ-001: 17 imports de los casos de uso | `imports.js` | Confirmado |
| COD-002: `PantallaMapa` en `:296-3038`, con la lógica hasta `:2135` y el JSX desde `:2136` | `sed -n 2134,2137p` (`return (` en `:2136`) | Confirmado |
| COD-003: `EnMarcha.tsx:91-95`, `Localizadores.tsx:57-77` (`let estado`, `traccar`), `useCerca` en `Cerca.tsx:98`, `useInicio` en `Inicio.tsx:40` | Lectura | Confirmado (`faltaNotificacionGrabacion` en `EnMarcha.tsx:78`) |
| COD-004: `Spot` con 10 campos opcionales; la prueba de la ruta con `categoria: 'fiesta'` en `tests/iconosDeTipo.test.ts:15` | `sed -n 15,46p src/db.ts \| grep -cE "^\s+[a-zA-Z]+\?:"` → 9; la prueba está en `:14` | Discrepa en el detalle (9 campos opcionales; línea `:14`). El hallazgo se mantiene |
| COD-005: tres formas de Global (`[id].tsx:53`, `index.tsx:347`, `index.tsx:200-203`) | Lectura | Confirmado |
| COD-006: `listarSpots` en `index.tsx:494`, `:1036`, `:1470` y `:1604`, y en `Inicio.tsx:50`; 2 lecturas alcanzables tras una foto; «5 refs y un contador» (`:448`, `:450`, `:451`, `:537`, `:562`) | `grep -n listarSpots`; lectura de `:1600-1609` y `:1034-1043` | Discrepa en el detalle: son 4 refs (`:448`, `:450`, `:451`, `:562`) y un contador de estado (`refrescoPaseo`, `useState`, `:537`). Lo demás, confirmado |
| COD-007: 0 pruebas de casos de uso y adaptadores; ADR-0103 (`eliminarSpot`, `db.ts:576-590`) entró sin prueba | `ls tests`: 14 ficheros, todos del dominio; en el rango, `git diff --stat -- tests` solo toca `iconosDeTipo` y `paleta` | Confirmado |
| ARQ-002: UI → adaptadores 26 y UI → casos de uso 16 | `imports.js` | Confirmado |
| ARQ-003: entidades en `db.ts` y `galeria.ts`; `dibujoDeChincheta` con un tipo estructural (`iconosDeTipo.ts:37-41`) | Lectura | Confirmado |
| ARQ-004: cámara y ubicación sin módulo; `index.tsx:497` pide el permiso | `sed -n 497p` → `Location.getForegroundPermissionsAsync()` | Confirmado |
| COD-008: `errores.ts:1-3`; los 9 `.catch(() => {})` en las líneas citadas; `TemaMapa.tsx:45` e `Idioma.tsx:56` pierden el ajuste sin aviso | Lectura | Confirmado |
| COD-010: `METROS_POR_GRADO` 4 veces y `externa: { fuente` 3 veces | `grep -rnE "111[_]?320"`; `grep -rn "externa: { fuente"` | Confirmado (el formateador de `sigueme.ts` es `textoKm`, `:396`) |
| COD-011: ninguna prueba de `zonaDelToque`, `zonaDeOrigen`, `zoomParaRadio` ni `mismosPuntos` | `grep -rn … tests` → 0 | Confirmado |
| COD-012: 4 mecanismos de estado global; 11 `let` de módulo | `grep -rnE "^let "` | Confirmado |
| COD-013: `sigueme.ts:9`, `recorrido.ts:3`, `localizadores.ts:4` y `db.ts:3` importan `cerca.ts` por la geometría | `grep -n "from './cerca"` | Confirmado |
| COD-014 y COD-023: `tema.ts` (121 líneas, 20 `require`) carga `marcadoresSpot.ts` (128 `require`); `seguimiento.ts:10` lo importa solo para `COLORES_CLARO.azul` (`:74`), que está en `aspecto.ts:47` | `grep -c "require("`; `grep -n` | Confirmado |
| COD-015: el efecto de `editar.tsx:143` no comprueba si la pantalla sigue montada y el de `:189` sí (`vigente`) | Lectura de `:141-200` | Confirmado |
| COD-016: 7 claves de ajustes definidas | `grep -rnE "const (AJUSTE\|CLAVE)[A-Z_]* = "` | Confirmado |
| COD-018: `IconoRuta.tsx:18` y `tema.ts:64` | Lectura | Confirmado |
| COD-021: `useCerca` devuelve 17 miembros y `useInicio`, 14 | Lectura de `Cerca.tsx:320-340` e `Inicio.tsx:255-272` | Discrepa: son 16 y 13. El hallazgo se mantiene |
| COD-022: `leerUbicacion` (`galeria.ts:69-80`) devuelve el objeto de Expo; `importar.ts:37-38` | Lectura | Confirmado |
| COD-024: los estilos `boton` de `PermisoGaleria.tsx:139-145` y `SelectorGaleria.tsx:306-311` no llevan borde | `grep -c bordeBotonDe` → 0 en los dos | Confirmado |
| COD-025: el parámetro `cerca` se lee, se reenvía y se prueba, pero `index.tsx:302` no lo lee; comentario «de los 5» en `editar.tsx:119` | `grep -n cerca` en los 4 ficheros; ADR-0071 «Decisión»: «Se eliminan las aperturas automáticas y sus estados auxiliares» | Confirmado |
| COD-026: la ficha nunca se abre; 66 líneas con `ficha` | `grep -n "setFicha("` (13 con `null`); los llamantes de `mostrarFicha*`; `grep -n ficha \| wc -l` → 66 líneas, comentarios incluidos | Confirmado |
| ARQ-005: `tareas.ts` hace de raíz de composición | Lectura de `src/tareas.ts` | Confirmado |
| ARQ-006: 11 ficheros sin capa más `marcadoresSpot.ts` | `ls src/*.ts src/textos` | Confirmado |
| ARQ-009: `docs/prd.md:198`, `:231`, `:236` y `:237` | `sed -n` | Confirmado |
| ARQ-010: Overpass (`cerca.ts:178`), Mapillary (`:769`) y Traccar (`localizadores.ts:51-66`, `:166`) en el dominio | Lectura | Confirmado |
| ARQ-011: `eslint.config.js` solo con `expoConfig` e `ignores` | `cat eslint.config.js` | Confirmado |
| ARQ-012: `iconosDeTipo.ts:29` (`'trail-sign'`) | Lectura | Confirmado |
| ARQ-013: `Inicio.tsx:18` importa `pruebas.ts`, frenado por `__DEV__` en `:76` | Lectura | Confirmado |
| ARQ-014: ADR-0013 (`:12-13`, `:25`) frente a `package.json:4`; el índice no recoge las sustituciones parciales | `grep -n`; filas del índice: 0036, 0060, 0062, 0063 y 0066 «Aceptada», 0067 «En curso», 0070 sin su sustituto, frente a la línea 3 de cada fichero | Confirmado |
| ARQ-015: 5 decisiones técnicas sin ADR | `grep -rln` en `docs/adr`: `ImagePicker\|launchCameraAsync` → 0003, 0006, 0012 y **0096** (`:18`); `useSyncExternalStore` → **ADR-0083:60** y **ADR-0085:86**; `geojson` → solo `GeoJSONSource` (ADR-0010:13); `scripts/video` → nada (`montar.mjs`, 642 líneas, 15 `ffmpeg`) | Discrepa en parte. ADR-0083 y ADR-0085 deciden `useSyncExternalStore` para `SeguimientoGps` y `Localizadores`: sin ADR quedan el patrón común, las cachés `let` y `globalThis`. `Linking.sendIntent` lo decide ADR-0048:31, no ADR-0096, aunque ADR-0096:18 sí nombra `launchCameraAsync`. Ningún ADR vigente elige la librería de la cámara. Las otras tres, confirmadas |
| ADR-0011: «No cumple» por R3 (17), R4, R5 y R6 | `docs/adr/0011-…md:12-19` | Discrepa en el matiz. El ADR acepta que los casos de uso llamen a `db` y `galeria` («puertos implícitos»), y el propio revisor lo acepta como deuda (`code-review.md` §7). Esos 10 imports incumplen el PRD, no ADR-0011. El «No cumple» se sostiene por la cámara y la ubicación dentro del caso de uso, la UI contra los adaptadores y la lista de capas desfasada |
| ADR-0013: «En parte» | Lo de ARQ-014 | Confirmado |
| ADR-0041: «En parte», porque `pruebas.ts` entra en el paquete de producción | `docs/adr/0041-rutas.md:27-30`: «En desarrollo (`__DEV__`), `src/pruebas.ts` las pasa al álbum…» | Discrepa: **Cumple**. El ADR pide que corra solo en desarrollo, y es lo que hace `Inicio.tsx:76`; no dice nada de dejarlo fuera del paquete. ARQ-013 se sostiene por R3 y R4, no por ADR-0041 |
| ADR-0045: «En parte», con `bordeBotonDe` en 15 ficheros | `grep -rl bordeBotonDe src/app src/componentes` → 14, más `tema.ts`, que lo define | Confirmado |
| ADR-0081: «En parte» | `docs/adr/0081-…md:18`: los errores leen `textos()`; `mensaje(e)` enseña `e.message` | Confirmado |
| ADR-0093: «En parte» | `AvisoOsm.tsx:39`: `StyleSheet.create` fuera del componente; 69 colores fijos | Confirmado |
| «Cumple» de 32 ADR (más de un tercio de los 55): 0001, 0008, 0010, 0014, 0015, 0017, 0019, 0020, 0023, 0033, 0034, 0042, 0054, 0056, 0058, 0059, 0060, 0061, 0064, 0066, 0068, 0070, 0078, 0082, 0085, 0091, 0092, 0099, 0101, 0102 y 0103 | `sed -n <línea>p` de cada evidencia; `grep -c looksLikeSvg` → 3; `DISABLE_ANIMATION_AVIF_DECODER` → 1; `buildFromSource` en `package.json:61-63`; 0 `from '@expo/vector-icons'` | Confirmado |
| ADR-0104: «128 PNG `marcador-[0-7]-*` y 148 en `assets/marcadores`» | `ls assets/marcadores \| grep -cE "^marcador-[0-7]-"` → 120; `marcador-[0-7].png` → 8; total 148; 128 `require` | Discrepa en el detalle: son 120 con icono y 8 con la cámara (128 chinchetas). Se cumple |
| 8.3: «Toca y no se ha hecho: 0» | `grep -rn "vision-camera\|VisionCamera\|cloudflare\|posthog" src package.json` → 0; `ls modules` → no existe | Confirmado |
| 8.4: restos de ADR sustituidos (el parámetro `cerca` y el comentario de 5 colores); de ADR-0025 y ADR-0005 no queda nada | `db.ts:587`; `grep -rn react-native-maps` → 0 | Confirmado |
| Desde la n.º 1: 0 corregidos de 36 | `git log 6e547fb..HEAD`; tabla de la síntesis n.º 1 | Confirmado |
| Fuera de alcance: `IconoRuta.tsx:18` acepta `'toString'` | Lectura: `tipo && tipo in ICONOS_RUTA` | Confirmado |
| Fuera de alcance: `borrarFicheros(uris)` sin `await` (`diario.ts:190` y `:479`) | `src/externos.ts:179-187`: función síncrona, con `try/catch` en cada fichero | Discrepa: no hay nada que esperar y el error se trata. No es un fallo |
| Fuera de alcance: `tareas.ts:10` abre la base de datos en cada lote | Lectura | Confirmado que la abre; que reutilice la conexión, sin contrastar |
| Fuera de alcance: los `as` del JSON de Traccar (`traccar.ts:138`, `:156`, `:198`) | `ast.js` propio | Confirmado |
| Fuera de alcance: 148 imágenes registradas en el mapa (`index.tsx:2161`) | `sed -n 2161p`; `ls assets/marcadores \| wc -l` → 148 | Confirmado (la memoria, sin medir) |
| Fuera de alcance: PRD RF-05 frente al código | `docs/prd.md:111` frente a `docs/adr/0067-…md:69` | Confirmado: el PRD no recoge lo que decidió ADR-0067 |
| Fuera de alcance: `eliminarSpot` sin `asignado_a_mano = 0` y `reasignarPorGps` | — | Sin contrastar |
| Fuera de alcance: `e.message` puede enseñar URLs de Traccar o rutas de ficheros | — | Sin contrastar |

## 4. Lo más grave

1. **COD-001 / ARQ-001 / ARQ-004 (crítico):** `src/diario.ts` (fan-in 11) importa `expo-image-picker`, `expo-location`, `expo-sqlite` y `react-native` (`:2-5`), y dentro lleva los adaptadores de la cámara, de la ubicación y del geocodificador. La cámara propia de la fase 2 tendría que entrar dentro del caso de uso, y ningún caso de uso se puede probar con Node.
2. **ARQ-002 / COD-003 / COD-006 (alto):** 22 de 42 ficheros de UI usan adaptadores y `expo-sqlite` directamente (47 imports). Hay más imports de adaptadores (26) que de casos de uso (16). Los spots se leen y se guardan en dos sitios (`index.tsx:324` e `Inicio.tsx:42`) que hay que sincronizar a mano con 4 refs y un contador: es la causa de P28 y P29.
3. **COD-004 / ARQ-003 / COD-005 (alto):** las entidades del PRD viven en el adaptador SQLite (`db.ts:15-141`). `Spot` tiene 9 campos opcionales y deja crear una ruta con categoría o un spot con `actividad: 'barco'`. Por eso spot, ruta y Global se distinguen con 52 + 13 comprobaciones repartidas en 13 ficheros.
4. **COD-002 / COD-026 (alto):** `PantallaMapa` (`index.tsx:296-3038`) es un solo componente con 36 `useState`, 11 `useEffect`, 4 `useFocusEffect` y 15 `useRef`. Ahí entraron los tres últimos cambios del mapa (ADR-0100, 0102 y 0104). Además arrastra 66 líneas de una ficha que nunca se abre.
5. **COD-007 (alto):** 0 de 4 casos de uso y 0 de 7 adaptadores tienen pruebas, y no hay ningún adaptador falso, aunque el PRD lo promete (`docs/prd.md:236`). ADR-0103 cambió qué fotos se recolocan al borrar un spot sin ninguna prueba.

## 5. Cambios desde la revisión anterior

- **Corregido:** nada. No hay ningún commit de arreglo (`285ebbc` y `d7dfa9f` son las chinchetas, los 7 colores y documentación), y los 36 hallazgos de la [síntesis n.º 1](../2026-11-20/synthesis-review.md) siguen abiertos, con el mismo ID.
- **Ninguno estaba «Corregido» en la n.º 1** y se reabre: la síntesis n.º 1 los tenía todos «Pendiente».
- **Nuevo (5, todos bajos):**
  - COD-024 (dos botones sin el borde común): la n.º 1 lo tenía en «Sin verificar»;
  - COD-025 (restos de decisiones sustituidas);
  - COD-026 (la ficha antigua del mapa, que no se puede abrir);
  - ARQ-014 (ADR desfasados y el índice sin las sustituciones parciales) y ARQ-015 (decisiones técnicas sin ADR), que salen de las reglas nuevas R15 y R16.
- **Cifras de la síntesis n.º 1 que eran erróneas:**
  - los colores fijos eran 69 y no 55: su patrón no cogía los `color="#…"` con comillas dobles;
  - los `useState` de `index.tsx` eran 36 y no 37: contó la línea del import;
  - dejó abierto si `borrarFicheros` trataba el error: sí lo trata, es síncrona con `try/catch` (sección 3).
- **Recuentos de la n.º 1 que corrige el revisor, y que confirmo:**
  - 4 `useFocusEffect`, no 3;
  - 42 ficheros de UI, no 38;
  - 2 lecturas de `listarSpots` alcanzables tras una foto, no 3.
- **Cambios de etapa frente al plan de la n.º 1:**
  - COD-023 pasa de la 7 a la 1: es una línea y no cambia la app;
  - COD-012 pasa de la 7 a la 5: la fuente única de spots es el primer almacén común;
  - ARQ-005 pasa de la 7 a la 4: lo cierra sobre todo el paso de `ItemGaleria` al dominio.

## 6. Plan de corrección

Las etapas juntan el «Orden de mejora» de los dos informes (`code-review.md` §8 y `architecture-review.md` §10). Cada etapa deja la app funcionando y `tsc`, lint y `npm test` en verde.

| Etapa | Objetivo | Hallazgos | Por qué en este orden |
| --- | --- | --- | --- |
| 0 · Decidir y documentar | El usuario decide lo de la sección 8: sobre todo, qué arquitectura manda (la hexagonal del PRD o los puertos implícitos de ADR-0011) y si mandan el PRD o ADR-0054, ADR-0066 y ADR-0085. Después, un ADR nuevo que sustituya en parte a ADR-0011, el PRD «Arquitectura» y «Capas» de `CLAUDE.md` al día, con las raíces de composición, `textos/`, los ficheros sin capa y, si se quiere, una capa de «presentación pura» | ARQ-009, ARQ-006, ARQ-012 | El PRD manda: sin esta decisión, cada arreglo y cada revisión parten de una arquitectura que no existe. Cambia el alcance de las etapas 2, 5 y 7 |
| 1 · Congelar y limpiar sin cambiar la app | `no-restricted-imports` en `eslint.config.js` (`error` en el dominio, `warn` en lo que ya incumple); marcar ADR-0013 y llevar al índice las 13 sustituciones parciales; ADR cortos para la cámara con `expo-image-picker`, el estado global y los errores; quitar el parámetro `cerca` y corregir el comentario «de los 5»; `seguimiento.ts` importa `COLORES_CLARO` de `aspecto.ts` | ARQ-011, ARQ-014, ARQ-015, COD-025, COD-023 | Es barato y no cambia nada de lo que se ve. A partir de aquí, los imports prohibidos solo pueden bajar, y el índice de ADR vuelve a servir como fuente de verdad |
| 2 · Núcleo | `src/camara.ts` y `src/ubicacion.ts`, con el geocodificador y tipos del dominio; casos de uso que reciben sus dependencias (`deps`); montarlas en `_layout.tsx` y `tareas.ts` | COD-001, ARQ-001, ARQ-004 | Es el crítico de los dos informes, prepara la cámara de la fase 2 y permite las pruebas de la etapa 3 |
| 3 · Pruebas | `tests/diario.test.ts` e `importar` con falsos; `db.ts` con `node:sqlite` (primero `eliminarSpot` de ADR-0103, `listarSpots` y `migrar`) | COD-007 | Con la etapa 2 hecha cuesta poco, y protege las reglas antes de tocar entidades y pantallas |
| 4 · Entidades | `src/spots.ts` en el dominio, con `Spot` como unión de spot y ruta, `Medio`, `Recorrido` e `ItemGaleria`; `zonaDe` o `chinchetaDe` y una sola `Seleccion` para Global; las guardas en vez de los `as`; `tipoRuta` y `claseCerca` | COD-004, ARQ-003, COD-005, COD-018, COD-019, ARQ-005 | `tsc` guía el cambio. COD-005, COD-018 y COD-019 dependen de la unión, y `db.ts` deja de importar el tipo de `galeria.ts` |
| 5 · Una fuente de spots y la UI por casos de uso | Primero, lo que decida el usuario sobre la ficha antigua. Después, un almacén único de spots con `useSyncExternalStore` (el patrón común del ADR de la etapa 1); casos de uso de lectura, ajustes (`src/ajustes.ts`), localizadores y reanudación de «Sígueme»; quitar `db`, `traccar`, `seguimiento`, `notificaciones` y `expo-sqlite` de la UI | COD-026, COD-006, COD-012, COD-003, ARQ-002, ARQ-007, COD-016 | Quita la causa de P28 y P29, baja el fan-in de `db.ts` y deja `PantallaMapa` sin ramas muertas ni copias, lista para partirla |
| 6 · Partir `PantallaMapa` y Editar | Hooks por responsabilidad (`useDatosMapa`, `usePrevia`, `useEncuadre`, un solo `menuAbierto`); capas en componentes; las funciones puras al dominio, con pruebas; `useReducer` y `vigente` en Editar; `useCerca` sin `set*` | COD-002, COD-011, COD-015, COD-017, COD-021 | Con las etapas 4 y 5 hechas, el reparto es mecánico; antes sería arriesgado sin pruebas. Cada paso se prueba en el móvil |
| 7 · Resto | Errores con `textos()`; colores a `Colores`; reglas y constantes repetidas; `geometria.ts` y el formato de los proveedores fuera del dominio (según la etapa 0); repartir `tema.ts`; código sin uso y `pruebas.ts` fuera del paquete; `Coordenadas` desde `galeria.ts`; borde de los dos botones | COD-008, COD-009, ARQ-008, COD-010, COD-013, ARQ-010, COD-014, COD-020, ARQ-013, COD-022, COD-024 | Son cambios localizados y de coste moderado. COD-008, COD-009 y COD-024 esperan las decisiones de diseño de la sección 8 (H1) |

## 7. Estado de la corrección

Todos los hallazgos de los dos informes. **Esta tabla se actualiza con cada arreglo.**

| ID | Pareja | Gravedad | Título | Etapa | Estado | Commit | ADR |
| --- | --- | --- | --- | --- | --- | --- | --- |
| COD-001 | ARQ-001, ARQ-004 | Crítico | El caso de uso central llama directamente a la cámara, al GPS y al sistema | 2 | Pendiente (desde la n.º 1) | | |
| ARQ-001 | COD-001, COD-007 | Crítico | Los casos de uso dependen de adaptadores concretos y de librerías del móvil | 2 | Pendiente (desde la n.º 1) | | |
| COD-002 | ARQ-002, COD-026 | Alto | `PantallaMapa`: un componente de unas 2.740 líneas con 36 estados | 6 | Pendiente (desde la n.º 1) | | |
| COD-003 | ARQ-002 | Alto | Casos de uso y acceso a datos dentro de componentes | 5 | Pendiente (desde la n.º 1) | | |
| COD-004 | ARQ-003 | Alto | Las entidades viven en `db.ts` y el tipo `Spot` admite estados imposibles | 4 | Pendiente (desde la n.º 1) | | |
| COD-005 | COD-004 | Alto | Spot, ruta y Global se distinguen con ramas repartidas por 13 ficheros | 4 | Pendiente (desde la n.º 1) | | |
| COD-006 | ARQ-002, COD-026 | Alto | Los spots se leen y se guardan en dos sitios, sincronizados a mano | 5 | Pendiente (desde la n.º 1) | | |
| COD-007 | COD-001, ARQ-001 | Alto | Ningún caso de uso ni adaptador tiene pruebas | 3 | Pendiente (desde la n.º 1) | | |
| ARQ-002 | COD-002, COD-003, COD-006 | Alto | Pantallas y componentes usan los adaptadores de salida y `expo-sqlite` directamente | 5 | Pendiente (desde la n.º 1) | | |
| ARQ-003 | COD-004 | Alto | Las entidades del modelo de datos están en el adaptador SQLite | 4 | Pendiente (desde la n.º 1) | | |
| ARQ-004 | COD-001, ARQ-001 | Alto | `CamaraPort` y `UbicacionPort` no existen ni como módulo | 2 | Pendiente (desde la n.º 1) | | |
| COD-008 | ARQ-015 | Medio | Errores tragados y mensajes de error crudos ante el usuario | 7 | Pendiente (desde la n.º 1) | | |
| COD-009 | ARQ-008 | Medio | 69 colores fijos en 15 ficheros de pantallas y componentes | 7 | Pendiente (desde la n.º 1) | | |
| COD-010 | COD-011 | Medio | Cálculos y reglas repetidos | 7 | Pendiente (desde la n.º 1) | | |
| COD-011 | COD-002, COD-010 | Medio | Lógica pura atrapada en ficheros `.tsx` que no se pueden probar con Node | 6 | Pendiente (desde la n.º 1) | | |
| COD-012 | ARQ-015 | Medio | Cuatro mecanismos distintos de estado global | 5 | Pendiente (desde la n.º 1) | | |
| COD-013 | ARQ-010 | Medio | `cerca.ts` mezcla la geometría general con el formato de cuatro proveedores | 7 | Pendiente (desde la n.º 1) | | |
| COD-014 | ARQ-006, ARQ-007, COD-023 | Medio | `tema.ts` es un cajón de sastre del que dependen 29 ficheros | 7 | Pendiente (desde la n.º 1) | | |
| COD-015 | COD-004 | Medio | Editar: 17 estados de formulario y un efecto de carga sin cancelar | 6 | Pendiente (desde la n.º 1) | | |
| ARQ-005 | COD-023, ARQ-003 | Medio | Adaptadores que se importan entre sí, y `tareas.ts` mal declarado | 4 | Pendiente (desde la n.º 1) | | |
| ARQ-006 | COD-014 | Medio | Once ficheros de `src/` sin capa declarada | 0 | Pendiente (desde la n.º 1) | | |
| ARQ-007 | COD-014, ARQ-002 | Medio | Las dependencias apuntan a módulos volátiles | 5 | Pendiente (desde la n.º 1) | | |
| ARQ-008 | COD-009 | Medio | Colores fijos fuera de `Colores` | 7 | Pendiente (desde la n.º 1) | | |
| ARQ-009 | ARQ-001, ARQ-004, ARQ-006, ARQ-010 | Medio | La documentación de arquitectura no describe el código | 0 | Pendiente (desde la n.º 1) | | |
| ARQ-010 | COD-013, ARQ-009 | Medio | El formato de cinco proveedores externos vive en el dominio | 7 | Pendiente (desde la n.º 1) | | |
| ARQ-011 | — | Medio | Ninguna regla de capas está automatizada | 1 | Pendiente (desde la n.º 1) | | |
| COD-016 | COD-003 | Bajo | Claves de ajustes repartidas en 7 ficheros, sin registro común | 5 | Pendiente (desde la n.º 1) | | |
| COD-017 | — | Bajo | Efectos usados como eventos, con `exhaustive-deps` desactivado | 6 | Pendiente (desde la n.º 1) | | |
| COD-018 | COD-004 | Bajo | `as` que esconden comprobaciones posibles | 4 | Pendiente (desde la n.º 1) | | |
| COD-019 | COD-004 | Bajo | Nombres que no dicen su intención | 4 | Pendiente (desde la n.º 1) | | |
| COD-020 | ARQ-013 | Bajo | Código sin uso y código de desarrollo en producción | 7 | Pendiente (desde la n.º 1) | | |
| COD-021 | COD-002 | Bajo | Hooks que lo exponen todo | 6 | Pendiente (desde la n.º 1) | | |
| COD-022 | COD-010 | Bajo | El adaptador de la galería deja pasar el tipo de la librería | 7 | Pendiente (desde la n.º 1) | | |
| COD-023 | ARQ-005, COD-014 | Bajo | El adaptador de grabación carga el registro de marcadores para un color | 1 | Pendiente (desde la n.º 1) | | |
| COD-024 | — | Bajo | Dos botones sin el borde común | 7 | Pendiente (nuevo en la n.º 2) | | |
| COD-025 | ARQ-014 | Bajo | Restos de decisiones sustituidas | 1 | Pendiente (nuevo en la n.º 2) | | |
| COD-026 | COD-002, COD-006 | Bajo | La ficha antigua del mapa no se puede abrir, pero ramifica `PantallaMapa` en 66 sitios | 5 | Pendiente (nuevo en la n.º 2; espera la decisión del usuario) | | |
| ARQ-012 | ARQ-009 | Bajo | «Dominio» quiere decir «sin Expo», no «reglas del negocio» | 0 | Pendiente (desde la n.º 1) | | |
| ARQ-013 | COD-020 | Bajo | Un caso de uso solo de desarrollo forma parte del grafo de producción | 7 | Pendiente (desde la n.º 1) | | |
| ARQ-014 | COD-025 | Bajo | ADR que ya no describen el código, sustituciones sin anotar en el índice y restos de ADR sustituidos | 1 | Pendiente (nuevo en la n.º 2) | | |
| ARQ-015 | COD-008, COD-012 | Bajo | Decisiones técnicas sin ADR | 1 | Pendiente (nuevo en la n.º 2) | | |

## 8. Decisiones pendientes del usuario

| Decisión | Opciones | Bloquea |
| --- | --- | --- |
| Qué arquitectura manda (sigue abierta desde la n.º 1). Hoy se contradicen: ADR-0011 acepta que los casos de uso llamen directamente a `db` y `galeria`, y el PRD lo prohíbe (`docs/prd.md:237`) | (a) La hexagonal del PRD: puertos explícitos y casos de uso que los reciben, corrigiendo el código por etapas. (b) Rebajar el PRD a lo que dice ADR-0011: puertos implícitos para `db`, `galeria`, `notificaciones` y `traccar`, aceptados como deuda; cámara y ubicación pasan igualmente a módulo propio. (c) Lo mismo que (b) con plazo: puertos explícitos cuando entre la publicación o la cámara propia (la condición de ADR-0011) | La etapa 0 y el alcance de las etapas 2 y 5. Con (b), ARQ-001 se queda en cámara y ubicación, y R3 deja de contar los 10 imports a adaptadores |
| ¿Manda el PRD o los ADR que lo contradicen? ADR-0054 y ADR-0085 ponen el formato de Overpass, Commons, Mapillary y Traccar en el dominio; ADR-0066, `expo-location` en el caso de uso | (a) Manda el PRD: sacar ese formato a módulos de adaptador sin Expo, que se siguen probando con Node. (b) Mandan los ADR: el PRD dice que el dominio puede contener el formato de los servicios, sin hacer la llamada | ARQ-009, ARQ-010 y COD-013 |
| La ficha antigua del mapa (H2: no se quita una función sin preguntar) y el PRD RF-05, que dice «tocar abre una ficha con miniaturas» aunque ADR-0067:69 decidió que deja de abrirse | (a) Darle una entrada (cuál, es diseño: H1). (b) Llevar `CabeceraFicha` y `CuerpoFicha` a `src/componentes/FichaSpot.tsx`, sin montar, y quitar de `PantallaMapa` el estado `ficha` y sus ramas. (c) Dejarla como está, como deuda aceptada. En los tres casos, corregir RF-05 en el PRD (o ADR-0100) | COD-026; facilita COD-002 y COD-006 |
| Mensajes de error que ve el usuario (H1: son textos de la app; sigue abierta desde la n.º 1) | Qué texto genérico se enseña en lugar de `e.message`, en los 7 idiomas; y si avisar también cuando no se puede guardar un ajuste (`TemaMapa.tsx:45`, `Idioma.tsx:56`) o seguir sin aviso | COD-008 y la parte de ADR-0081 que no se cumple |
| Borde de los dos botones azules de la galería (H1: es un cambio visual) | (a) Añadirles `bordeBotonDe(colores)`, como pide ADR-0045. (b) Dejarlos sin borde y anotar la excepción en ADR-0045 | COD-024 y ADR-0045 |
| Colores fijos (H1) | (a) Pasarlos a `Colores` con su valor exacto, sin que cambie nada de lo que se ve. (b) Además, unificar las 5 variantes de `rgba(20,30,40,…)` del fondo oscuro en una sola, que sí cambia algo el aspecto | COD-009 y ARQ-008 (la opción b) |
| Capa de los ficheros sin capa (sigue abierta desde la n.º 1): `tema.ts`, `errores.ts`, `navegacionMapa.ts`, `textos/` y `marcadoresSpot.ts`, y qué hacer con los 5 ficheros de «presentación pura» del dominio | (a) Asignar a cada uno una capa existente. (b) Crear una capa de «presentación compartida» o «presentación pura» (sin Expo, probada con Node) | ARQ-006 y ARQ-012 |
| Umbrales de las métricas (sigue abierta desde la n.º 1) | 400 y 800 líneas por fichero, 10 `useState` y 5 `useEffect` por componente, o los que elija | Las métricas de la siguiente revisión |
| La foto hecha desde DaSpot con la posición de la línea de «Sígueme» (ADR-0083, «pendiente de decidir con el usuario») | (a) Usar la posición de la línea. (b) Seguir pidiendo su propia posición (`diario.ts:85-89`) | Ningún hallazgo; solo cierra la consecuencia pendiente de ADR-0083 |

## 9. Fuera de alcance

Fallos que vieron de paso los informes (`code-review.md` §9), para el `adversarial-revisor`.

| Dónde | Qué | Contrastado |
| --- | --- | --- |
| `src/componentes/IconoRuta.tsx:18` | `tipo in ICONOS_RUTA` también da cierto con `'toString'` o `'constructor'`, y entonces pasaría una función como nombre de icono | Sí |
| `src/db.ts:587` (ADR-0103) | `eliminarSpot` ya no pone `asignado_a_mano = 0`: falta comprobar que `reasignarPorGps` (`diario.ts:484`) recoloca lo que dice el comentario de `db.ts:570-574` | No |
| `src/diario.ts:190` y `:479` | `borrarFicheros(uris)` sin `await` después de borrar en la base de datos | Sí: **no es un fallo**. `borrarFicheros` es síncrona y trata el error de cada fichero (`externos.ts:179-187`) |
| `src/tareas.ts:10` | `openDatabaseAsync(NOMBRE_BD)` en cada lote de posiciones de «Sígueme» | Sí, abre una en cada lote. El comentario (`:8-9`) dice que expo-sqlite reutiliza la conexión por su nombre: sin comprobar |
| `src/errores.ts:1-3` y sus 41 usos | `e.message` sin tratar podría enseñar URLs del servidor Traccar o rutas de ficheros | No |
| `src/traccar.ts:138`, `:156` y `:198` | `as` sobre el JSON del servidor | Sí, los tres existen (protegidos por `Array.isArray` y validados en `localizadores.ts`) |
| PRD RF-05 (`docs/prd.md:111`) y ADR-0100 | Describen la ficha como si se abriera; en el código, nada la abre (COD-026) | Sí; es decisión del usuario (sección 8) |
| `src/app/index.tsx:2161` | `<Images images={IMAGENES_MAPA} />` registra 148 imágenes a la vez en MapLibre | Sí, son 148; la memoria, sin medir |

## 10. Sin verificar

- **`android/` en la copia local:** no está en git, así que no se puede saber si se ha editado a mano en disco. **Cómo comprobarlo:** en una copia aparte, `npx expo prebuild --clean` y un `diff` contra `android/`.
- **Imports «solo de tipo»:** mi script usa `isTypeOnly` del AST, no el compilador entero. Coincide con el del revisor, pero ninguno de los dos usa `tsc`.
- **R11 (textos fijos):** no repetí `textos.js`; los textos que se montan con plantillas en otros sitios no los revisó nadie uno a uno.
- **Las 39 exportaciones que solo se usan en su fichero** (COD-020): no las repetí.
- **Que `src/marcadoresSpot.ts` sea la salida exacta del generador:** **Cómo comprobarlo:** `npm run marcadores` en una copia y `git diff`.
- **Coste de cargar `tema.ts` (148 `require`) en la tarea sin pantalla, de registrar 148 imágenes en el mapa y de las 2 lecturas de `listarSpots` tras una foto:** **Cómo comprobarlo:** perfil de una versión release en el móvil (P17).
- **`useCallback` y `useMemo` de adorno:** **Cómo comprobarlo:** React DevTools en una versión de producción.
- **Si `assets/logo.png` (`Inicio.tsx:378` y `:421`) es el logo de ADR-0024 o el de ADR-0098:** **Cómo comprobarlo:** abrirlo y compararlo con `assets/marca-claro.png`.
- **Que a `src/licencias-terceros.json` solo le falten `expo-dev-client` y `react-dom`** (ADR-0064): no lo contrasté.
- **Los 29 ADR de producto pendientes de comprobar en el móvil** (`architecture-review.md` §8.7): solo los lista el revisor; no los revisé uno a uno.
- **Para la próxima revisión (sin ID):**
  - en una muestra de unos 10 ADR clasificados como Producto, 2 tenían parte técnica (ADR-0032 y ADR-0038). Conviene repasar los 38 de Producto en busca de más Mixtos y comprobar su parte técnica en 8.2;
  - el informe de código acepta como deuda los puertos implícitos de `db`, `galeria`, `notificaciones` y `traccar` (§7), pero el de arquitectura cuenta esos mismos imports como prohibidos (R3) y como motivo de que ADR-0011 no se cumpla. La próxima revisión debería usar un solo criterio, el que salga de la primera decisión de la sección 8;
  - R15 trata como no cumplido lo que un ADR no pide: ADR-0041 solo pide que `pruebas.ts` corra en desarrollo. Que no entre en el paquete de producción es una regla de capas (ARQ-013), no de ese ADR.


