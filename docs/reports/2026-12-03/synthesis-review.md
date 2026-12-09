# Síntesis de la revisión n.º 3 — 2026-12-03

<!-- Prólogo de la revisión n.º 3. Lo escribe el agente adversarial-synthesis-verifier, independiente del revisor, después de contrastar con el código los dos informes de adversarial-code-architecture-reviewer. Es el punto de entrada para corregir: la tabla «Estado de la corrección» se actualiza con cada arreglo, hasta que la siguiente revisión la sustituya. El resto no se reescribe. No se quita ninguna sección: si no hay nada, «Nada». -->

| Campo | Valor |
| --- | --- |
| Revisión | n.º 3 |
| Fecha | 2026-12-03 |
| Estado | Vigente |
| Commit | `f35fec3` en `develop` (antes de la revisión, 1 fichero sin commit: `docs/prompts.md`, solo documentación; el resto de lo que está sin commit lo escribió esta revisión: los tres informes de `docs/reports/2026-12-03/`, el índice y las cabeceras de la n.º 2. Nada de código) |
| Informes | [Código n.º 3](code-review.md) · [Arquitectura n.º 3](architecture-review.md) |
| Anterior | [n.º 2 · 2026-11-22](../2026-11-22/synthesis-review.md) |
| Siguiente | Ninguna todavía |
| Corrección | 3 de 46 hallazgos corregidos y 1 en parte (etapa 0, sin commit) · última actualización 2026-12-03 |

## 1. Veredictos

| Informe | Veredicto | Críticos | Altos | Medios | Bajos | Anterior |
| --- | --- | --- | --- | --- | --- | --- |
| Código | **RECHAZADO** | 1 | 7 | 11 | 11 | RECHAZADO (1/6/8/11) |
| Arquitectura | **ROTA** | 1 | 3 | 8 | 4 | ROTA (1/3/7/4) |

Desde la n.º 2 entraron unas 10.500 líneas en `src/` y `tests/` (SpotCam, PDF, tutorial, chinchetas, visor), pero no se corrigió ninguno de los 41 hallazgos. El problema de fondo sigue siendo el mismo: no hay capa de aplicación entre la interfaz y los adaptadores. Cada función nueva entró igual que las anteriores:

- se colgó de `PantallaMapa`, que ya tiene 3.613 líneas y 43 `useState`;
- habla directamente con SQLite y con Expo: la SpotCam guarda su ajuste en la base, el tutorial también, y el caso de uso del PDF importa `db` y `pdf`;
- trae un tipo propio en vez de una entidad del dominio.

Lo nuevo de esta revisión es que se cumplió la condición que ADR-0011 ponía a los puertos implícitos («cuando entre… la cámara propia», `docs/adr/0011-arquitectura-por-capas.md:24`) y no se formalizó ninguno. Con eso, ya no hay ADR que justifique la deuda. Los dos informes la cuentan ya con el mismo criterio, que era lo que pedía la síntesis n.º 2.

**ADR** (sección 8 del informe de arquitectura, contrastada):

| Técnicos vigentes | Cumplen | En parte | No cumplen | Consecuencias que tocan y no se han hecho | Decisiones sin ADR | Producto pendiente de móvil |
| --- | --- | --- | --- | --- | --- | --- |
| 99 | 91 (el revisor dice 90: ADR-0021 se cumple, porque la excepción del lint la decide ADR-0113:65) | 7: 0013, 0045, 0081, 0093, 0113, 0123 y 0143 (el revisor dice 8, con 0021) | 1: 0011 | 1: ADR-0011:24 (los puertos, al entrar la cámara propia) | 5 (el revisor dice 6). La del lint por fichero sí tiene ADR (ADR-0113:65). La del estado global está cubierta en parte por ADR-0083:60 y ADR-0085:86 | 53 (sin contrastar uno a uno) |

Lo decidido que no se ha hecho y que más pesa:

- los puertos de ADR-0011, ahora que ha entrado la cámara propia;
- la SpotCam «sin base de datos» de ADR-0113:50.

Lo hecho sin decidir que más pesa:

- cómo se enseñan los errores al usuario (`mensaje(e)`, 45 llamadas);
- el `dashboard/`, un servidor HTTP local sin ADR, que entró directamente en `develop`.

## 2. Lo que se pidió verificar

Quien me lanzó no dio hipótesis: solo las rutas de los dos informes y de la síntesis. Contrasto las afirmaciones de referencia en las que se apoyan los dos informes.

| Afirmación | Fuente | Resultado | Evidencia |
| --- | --- | --- | --- |
| «Cuando entren la publicación (Cloudflare) o la cámara propia habrá que formalizar los puertos como interfaces» | `docs/adr/0011-arquitectura-por-capas.md:24` | Cierta, y toca: la condición se cumplió y no se ha hecho | La SpotCam entró el 2026-11-25 (`ae5e0de`, ADR-0113). `grep -rnE "Port\b\|interface " src --include=*.ts --include=*.tsx \| grep -v textos/` no da nada |
| «La cámara es una pieza de interfaz… No toca la base de datos» | `docs/adr/0113-spotcam-camara-dentro-de-daspot.md:50` | Falsa | `SpotCam.tsx:28` (`useSQLiteContext`), `:30` (`guardarAjuste`, `leerAjusteAlMomento` de `db`), `:145-148` y `:332`. Entraron en el mismo commit que el ADR (`git log -S"spotcam_silencio"` → `ae5e0de`) |
| «`preserve-manual-memoization` y `refs` se desactivan solo en `index.tsx`, con el motivo arriba del fichero (P7)» | `docs/adr/0113-…md:65` | Cierta. Contradice a COD-027, a la fila de ADR-0021 en 8.2 y a la decisión 6 de 8.5, que dicen que eso no lo decide ningún ADR | `src/app/index.tsx:1-6` |
| «El mapa usa esas mismas funciones para sus capas (`centros` y `fotos-spots`)» | `docs/adr/0143-…md:25` | En parte | La pantalla usa `spotsQueSeVen` (`index.tsx:698`), `fotosQueSeVen`, `recorreSuTrazado` y `fotoMasCercanaASuPunto` (`:160`). `chinchetasDelMapa`, la que junta la posición y la regla `limpio`, solo la usa `tests/chinchetas.test.ts` |
| «La ubicación sigue en `diario.ts`: sacarla es la etapa 2 de la revisión de código n.º 2 (COD-001)» | `docs/adr/0113-…md:51` | Cierta, y sin hacer | `src/diario.ts:2` (`expo-location`), `:101-123`, `:625-700` y `:707-760` |
| «La aplicación solo importa el dominio» | `docs/prd.md:251` | Falsa | 18 imports prohibidos de los casos de uso (mi script, sección 3) |
| La SpotCam es un adaptador de salida con `CamaraPort` | `docs/prd.md:229` y `:247` | Falsa | No hay puerto. La SpotCam es un componente de interfaz que usa `expo-camera` directamente |
| Ninguno de los 41 hallazgos de la n.º 2 está corregido | Los dos informes, §2 | Cierta | `git log d7dfa9f..HEAD --format=%s%n%b \| grep -c "COD-\|ARQ-"` → 0. La síntesis n.º 2 los tiene todos «Pendiente». Lo único que mejora es la parte de la cámara de COD-001 (`ae5e0de`) |

## 3. Contraste con el código

Todo lo medí con mis propios comandos. La matriz de imports, los ciclos y el fan-in salen de un script mío sobre la API de `typescript` (`ImportDeclaration` y `ExportDeclaration`), no del `grafo.js` del revisor. Los recuentos de `as`, `!`, `any` y `catch` salen de otro script mío sobre el AST; las líneas, de `metricas.js`; las exportaciones, de `v-exports.js`; los textos fijos, de `v-textos.js`; y las tablas de ADR, de `v-adr.js`, que cruza el informe con la cabecera de cada fichero. El lint lo agrupé con `npx eslint -f json`. Los scripts están en la carpeta temporal de la sesión.

Resumen: 66 confirmados, 9 discrepan, 2 sin contrastar, 0 hallazgos descartados.

| Dato del informe | Comprobación | Resultado |
| --- | --- | --- |
| `f35fec3` en `develop`, 1 fichero sin commit (`docs/prompts.md`) | `git rev-parse --short HEAD`; `git branch --show-current`; `git status --short` | Confirmado. Ahora salen 5 entradas: las otras 4 son de esta revisión (informes, índice y cabeceras de la n.º 2) |
| Rango `d7dfa9f..f35fec3`: 72 commits, 53 sin merges, 21 tocan `src/`; `src/` y `tests/`: 61 ficheros, +10.550/−855; en `src/`, 15 nuevos y 37 cambiados | `git log --oneline … \| wc -l` (con y sin `--no-merges`, y `-- src`); `git diff --stat`; `git diff --name-status … \| awk` | Confirmado |
| `tsc` sin errores | `npx tsc --noEmit` → salida 0 | Confirmado |
| `CI=1 npx expo lint`: 0 errores y 0 avisos | Salida 0 | Confirmado |
| Sin las directivas: 23 problemas (16 errores y 7 avisos); 19 en `index.tsx` (9 `preserve-manual-memoization`, 6 `refs` y 4 `exhaustive-deps`); uno en `[id].tsx`, `Inicio.tsx`, `PanelMapa.tsx` y `SelectorGaleria.tsx` | `npx eslint --no-inline-config -f json src`, agrupado por regla y fichero | Confirmado. Los 15 errores de `index.tsx` están en `:567`, `:1135`, `:1361`, `:2367`, `:2448` y `:2462` |
| 360 pruebas en 92 suites, 0 fallan | `npm test` | Confirmado |
| 30.398 líneas en 93 ficheros (25.990 sin `textos/`); 24 de más de 400 y 10 de más de 800; `index.tsx` con 4.785 | `metricas.js` propio (sin `marcadoresSpot.ts`) | Confirmado, también la tabla fichero a fichero |
| `PantallaMapa` en `index.tsx:369-3981` (JSX desde `:2731`): 43 `useState`, 16 `useEffect`, 4 `useFocusEffect`, 18 `useRef`, 10 `useCallback`, 10 `useMemo`; 19 `<Layer` y 9 `<GeoJSONSource` | `grep -nE "^(export )?function"` → `:369` y `CabeceraFicha` en `:3982`; `sed -n 369,3981p \| grep -cF` por hook | Confirmado |
| `editar.tsx` 18/2/3; `SpotCam.tsx` 16/8/8; `Tutorial.tsx` 11/23/18; `Visor.tsx` 12/4/5 (`useState`/`useEffect`/`useRef`); `Visor.tsx` pasa de 360 a 898 líneas | `grep -cE`; `git show d7dfa9f:src/componentes/Visor.tsx \| wc -l` → 360 | Confirmado |
| 28 `as`, 8 `!` y 0 `any` | AST propio, con las 28 líneas | Confirmado, en las mismas líneas que cita COD-018 |
| De 168 tratamientos de error: 9 `catch {}` vacíos, 9 `.catch(() => {})`, 13 que solo registran y 56 `.catch(() => valor)` | AST propio: 9 + 9 + (2 + 11) + 55 + 82 = 168 | Confirmado. Mi script da 55 literales; el 56.º es `.catch(() => [] as FotoExterna[])`, que no cuento como literal por el `as`. Los 9 vacíos y los 9 `.catch(() => {})` están en las líneas que cita COD-008 |
| 9 `eslint-disable`, todos con su motivo, y 0 `@ts-` | `grep -rn "eslint-disable\|@ts-" src index.ts` | Confirmado: en `index.tsx:957`, `:1537` y `:1891`, el motivo va en la línea de antes |
| COD-008: «`mostrar(mensaje(e), true)` en 45 sitios» | `grep -rn "mensaje(" src \| grep -v ^src/errores.ts` → 45; `grep -rnF "mostrar(mensaje("` → 34 | Discrepa en el detalle. Hay 45 llamadas a `mensaje(`, en los ficheros que dice el informe, pero solo 34 son `mostrar(mensaje(…`. Las otras 11 van por `setError`, `onAviso`, `alAvisar` o `setEstado`. El hallazgo se mantiene |
| Con prueba: dominio 20/20, casos de uso 0/5, adaptadores 0/8; «`tests/`: 20 ficheros de módulos del dominio más `prd.test.ts`» | `ls tests`; `grep -hoE "from '\.\./src/[^']+'" tests/*.ts \| sort -u` → 20 módulos | Discrepa en el detalle. Son 19 ficheros de prueba (18 más `prd.test.ts`) que cargan 20 módulos: `pdfRuta.test.ts` carga también `iconosPdf.ts` y `logoDaspot.ts`, que son datos generados. Las proporciones por capa son ciertas |
| 87 colores fijos en 16 ficheros (`SpotCam.tsx` 20, `Visor.tsx` 14, `index.tsx` 12…) | El patrón de COD-009, `grep -rnE` y `grep -rcE` | Confirmado, con el mismo reparto |
| 52 `tipo === 'ruta'\|'spot'` en 15 ficheros (`index.tsx` 23); 22 `=== 'global'` en 4 | `grep -rnoE`, `grep -rloE` y `grep -rcoE` | Confirmado |
| 13 `let`/`var` de módulo, entre ellos `index.tsx:245` y `navegacionMapa.ts:8` | `grep -rnE "^let \|^var " src` | Confirmado |
| `Spot` con 10 campos opcionales (9 en `d7dfa9f`) | `awk '/^export type Spot = \{/,/^\};/' \| grep -c "?:"`, sobre el disco y sobre `git show d7dfa9f:src/db.ts` | Confirmado |
| `diario.ts`: 24 `Location.`, 23 `db: SQLiteDatabase`, 0 `ImagePicker.` y 0 `react-native`; fan-in 13 | `grep -c`; mi script de imports | Confirmado. En `d7dfa9f`, `diario.ts:2` y `:5` importaban `expo-image-picker` y `react-native` |
| Matriz 4.1: 631 imports, 77 prohibidos (18 de tipo), y cada celda | `imports.js` propio sobre el AST | Confirmado: las 35 celdas coinciden |
| R3: 18 imports (12 a adaptadores: `db` 5, `galeria` 3, `externos` 2, `seguimiento` 1, `pdf` 1; 6 a librerías: 5 `expo-sqlite` de tipo y `expo-location`) | `imports.js prohibidos` | Confirmado, en las mismas líneas (`rutaEnPdf.ts:6`, `:9` y `:11`, nuevas) |
| R4: 56 imports en 26 de 49 ficheros de interfaz (30 a adaptadores, 7 de tipo; 26 a `expo-sqlite` (21), `expo-media-library` (3) y `expo-location` (2)) | `imports.js` | Confirmado, también el reparto por fichero de ARQ-002 |
| R5: `db.ts:4` (tipo), `tareas.ts:4` y `:6` | `imports.js` | Confirmado |
| R6: 12 tipos en `db.ts:15-141` y 2 en `galeria.ts` | `grep -nE "^export (type\|interface\|class\|enum) "` | Confirmado |
| R7: 0 puertos; `expo-camera` y `expo-location` en `index.tsx`, `SpotCam.tsx`, `diario.ts` y `seguimiento.ts` | `grep -rnE "Port\b\|interface "`; `grep -rlnE "from 'expo-(camera\|location)'" src` | Confirmado |
| R9: 0 ciclos | Búsqueda en profundidad propia (aristas de retroceso) → 0 | Confirmado |
| Fan-in: `tema.ts` 35, `Aspecto.tsx` 34, `asignacion.ts` 28, `db.ts` 27 (I = 0,18), `textos/index.ts` 26, `Idioma.tsx` 26, `cerca.ts` 15, `diario.ts` 13. Fan-out: `index.tsx` 46, `[id].tsx` 24, `Inicio.tsx` 21, `editar.tsx` 20 | `imports.js fan` | Confirmado |
| Imports hacia ficheros sin capa: UI 70, adaptadores 4, casos de uso 4, entre ellos 14 | `imports.js sc` | Confirmado |
| R2: el único import del dominio sin `.ts` es `marcha.ts:5`, solo de tipo | `grep -nE "from '\./"` en los 20 | Confirmado |
| R11: solo nombres propios, «m» (`editar.tsx:583`, `:597`), la «A» del flash (`SpotCam.tsx:439`) y dos `new Error` de desarrollo | `v-textos.js` propio (`JsxText`, props de texto, `Alert.alert`, `new Error`) | Confirmado (más «Global» en `Inicio.tsx:480`, que no se traduce) |
| R13: 0 ficheros de `android/` en git, `/android` en `.gitignore:41`, plugins en `app.json:57`, `:70` y `:71` | `git ls-files android \| wc -l`; `grep -n` | Confirmado |
| Reglas: cumplen 5 de 16 (R1, R2, R9, R11 y R13) | Las comprobaciones de arriba | Confirmado |
| Hallazgos: 1/7/11/11 (30 `COD`) y 1/3/8/4 (16 `ARQ`); desde la anterior, 9/17/4 y 5/10/1 | `awk` sobre los `### ID`, su `**Gravedad:**` y su `**Estado:**` | Confirmado |
| Commits: `index.tsx` 31, `db.ts` 15, `tema.ts` 13, `diario.ts` 13; 119 en total; 16 de los 21 del rango tocan `index.tsx` | `git log --oneline --no-merges -- <fichero> \| wc -l` | Confirmado. Con el comando de §12 de arquitectura (`git log --oneline -- <fichero>`, sin `--no-merges`), `index.tsx` da 33 |
| 1 exportación sin uso (`precargaEnMarcha`) y 49 que solo se usan en su fichero | `v-exports.js` propio | Confirmado |
| COD-016: «16 claves (antes 9) en 13 ficheros» | `grep -rnE "const (AJUSTE\|CLAVE)[A-Z_]* = \|'importado_hasta'"`, sobre el disco y sobre `d7dfa9f` | Discrepa en el detalle. Hoy hay 16 claves distintas en 13 ficheros, pero una (`traccar.ts:41`) es de expo-secure-store, no de la tabla `ajustes`. En `d7dfa9f` había 8 claves en 9 ficheros, no 9. El hallazgo se mantiene |
| ADR: 151 ficheros; 93 «Aceptada», 48 «Sustituida en parte» y 10 «Sustituida» | `v-adr.js` propio, que lee la cabecera de cada fichero | Confirmado: las 48 y las 10 coinciden una a una con la tabla 8.1 |
| Tablas 8.1 y 8.2: 141 vigentes, 99 técnicos vigentes y 99 filas en 8.2 (90, 8 y 1) | `v-adr.js`: cruza los técnicos vigentes de 8.1 con las filas de 8.2 | Confirmado: no falta ni sobra ninguno en 8.2 |
| Clasificación de los 46 ADR nuevos (0106-0151) | Los 12 de Producto (0106, 0110, 0111, 0112, 0127, 0128, 0129, 0130, 0134, 0138, 0139 y 0144), por su «Decisión» y sus identificadores; los Mixtos, por su parte técnica en el código; las Convenciones (0119-0123, 0126, 0131, 0133 y 0150), por su texto | Confirmado. Los de Producto solo nombran el código que aplica decisiones de interfaz ya cubiertas por otros ADR (ADR-0067, ADR-0093, ADR-0100) |
| Reclasificados: ADR-0032 y ADR-0038 (los pidió la síntesis n.º 2), ADR-0046 y ADR-0079 | «Decisión» de cada uno: `recorrido.ts:8` y `:56`; `FranjaCreditos.tsx`; `logo={false}` y `attribution={false}` en `index.tsx:2739-2740` | Confirmado |
| Clasificación de 12 más al azar: 0018, 0027, 0040, 0050, 0064, 0065, 0071, 0073, 0075, 0086, 0089 y 0105 | Lectura de su «Decisión» (identificadores entre comillas invertidas) | Confirmado en los 12 |
| ADR-0011 «No cumple»; 8.3: «Toca y no se ha hecho» | `0011-…md:12-19` y `:24`; R3, R4, R5, R6 y R7 | Confirmado. A diferencia de la n.º 2, ya no hay matiz: la condición de los puertos implícitos se cumplió |
| ADR-0013 «En parte» | `0013-expo-router.md:12-13` (`"main": "expo-router/entry"`, `/`: Mis spots) frente a `package.json:4` (`"main": "index.ts"`) | Confirmado |
| ADR-0021 «En parte», porque `index.tsx:1` apaga dos reglas sin ADR | `docs/adr/0113-…md:65` | Discrepa: **Cumple**. ADR-0113:65 decide esa excepción, solo en `index.tsx` y con el motivo arriba, y ADR-0021 no la prohíbe. Lo que queda es si esa excepción sigue justificada (COD-027) |
| ADR-0045 «En parte»: 2 botones sin `bordeBotonDe` | `grep -c bordeBotonDe` → 0 en `PermisoGaleria.tsx` y `SelectorGaleria.tsx`; los estilos `boton` en `:161` y `:306-311` | Confirmado |
| ADR-0081 «En parte» | `0081-…md:18`: los errores leen `textos()`. `mensaje(e)` enseña `e.message` | Confirmado |
| ADR-0093 «En parte» | `StyleSheet.create` sin `crearEstilos` solo en `AvisoOsm.tsx:39` y `BocadilloCamara.tsx:60`; 87 colores fijos | Confirmado |
| ADR-0113 «En parte» | Lo de la sección 2 | Confirmado |
| ADR-0123 «En parte»: `1f0d0f5`, `59d1f7a` y `ca4c8db`, directos en `develop` | `git log --first-parent --date=iso -- dashboard`: 22:37-23:19 del 2026-11-27; ADR-0123 se fusionó a las 22:23 (`56fa222`) | Confirmado: entraron después de la regla |
| ADR-0143 «En parte» | Lo de la sección 2 | Confirmado, con un matiz. La pantalla sí comparte el filtro (`spotsQueSeVen`, que `chinchetasDelMapa` envuelve). Lo que no comparte es la regla `limpio` (`index.tsx:2987`) y la posición (`:798`) |
| «Cumple» de 46 ADR (más de un tercio de los 90): 0001, 0008, 0009, 0010, 0014, 0015, 0017, 0019, 0020, 0023, 0031, 0032, 0033, 0034, 0042, 0043, 0046, 0049, 0056, 0058, 0059, 0061, 0064, 0067, 0068, 0069, 0070, 0077, 0078, 0082, 0083, 0084, 0087, 0088, 0089, 0091, 0092, 0099, 0103, 0104, 0107, 0109, 0115, 0117, 0136 y 0151 | `sed -n <línea>p` de cada evidencia; `looksLikeSvg` ×3, `DISABLE_ANIMATION_AVIF_DECODER` ×1; `buildFromSource` con `expo-image` y `expo-camera`; 144 `require` y 165 ficheros en `assets/marcadores`; `git branch --list` | Confirmado |
| ADR-0064: en `src/licencias-terceros.json` solo faltan `expo-dev-client` y `react-dom` | `node -e` propio: las 31 dependencias de `package.json` frente al JSON | Confirmado |
| 8.4: restos del parámetro `cerca`, del comentario «de los 5» y de las dos intenciones de la Cámara | `parametrosMapa.ts:6` y `:28`; `navegacionMapa.ts:32`; `mapa.tsx:10-13`; `editar.tsx:136`; `withConsultasAndroid.js:9-10`; `grep -rn "STILL_IMAGE_CAMERA\|VIDEO_CAMERA" src` → nada | Confirmado |
| 8.5: el estado global (`let`, `useSyncExternalStore`, `globalThis`) no tiene ADR | `grep -rln useSyncExternalStore docs/adr` → `0083-…md:60` y `0085-…md:86` | Discrepa en parte (como ya dijo la síntesis n.º 2). ADR-0083 y ADR-0085 deciden `useSyncExternalStore` para el nivel del GPS y los localizadores. Sin ADR quedan el patrón común, las cachés `let` y `globalThis` (solo P23) |
| 8.5: errores al usuario, `@types/geojson`, `scripts/video/montar.mjs` y `dashboard/` sin ADR | `grep -rln` en `docs/adr`: `errores.ts` o `mensaje(` → nada; `geojson` → solo `GeoJSONSource` (ADR-0010:13) y la columna `trazado` (ADR-0054:41); `montar.mjs\|scripts/video\|ffmpeg` → nada; `dashboard` → nada, tampoco en `CLAUDE.md`. `wc -l dashboard/*` → 5 ficheros, 800 líneas; `servidor.mjs:9-10` (`127.0.0.1:4173`) y `:14` (`spawnSync`) | Confirmado |
| 8.5: «desactivar reglas del lint para todo un fichero, que lo decide P7, no un ADR» | `docs/adr/0113-…md:65` | Discrepa: lo decide ADR-0113. Falta, si se quiere, una regla general sobre cuándo se puede desactivar una regla, pero este caso tiene ADR |
| 8.7: 53 ADR de producto pendientes de comprobar en el móvil | — | Sin contrastar uno a uno. Las cabeceras de 0145 a 0151 cuadran: 0145 «sin comprobar»; 0147, 0148, 0149 y 0151, «comprobada en el S25» |
| Índice de ADR: ADR-0013 sin marcar; 10 filas sin las sustituciones de sus ficheros; la fila de ADR-0145 partida en `docs/adr/README.md:164-165` | Cabecera de cada fichero frente a su fila; `sed -n 164,165p \| od -c` | Confirmado: en la fila de 0145, «`` `n ``» se convirtió en una barra y un salto de línea |
| Desde la n.º 2: 0 de 41 corregidos; la parte de la cámara de COD-001 salió en `ae5e0de` | Sección 2; `git show d7dfa9f:src/diario.ts` | Confirmado |
| COD-001: `diario.ts:2-3`, `:5`, `:44`, `:45`, `:47`, `:101`, `:109` y `:126-131` (`posicion: Promise<Location.LocationObject \| null>`); `index.tsx:43`, `:617` y `:1744`; `SpotCam.tsx:27` | `sed -n` de cada línea | Confirmado |
| COD-002: el reparto de `PantallaMapa` | Lo de las métricas; `index.tsx:2731` (`return (`) | Confirmado |
| COD-003: `EnMarcha.tsx:16`, `:88` y `:105`; `SpotCam.tsx:30`, `:145-148` y `:332`; `Tutorial.tsx:4` y `:33`; `PermisoGaleria.tsx:37` y `:89`; `useCerca` (16 miembros) y `useInicio` (13) | Lectura de cada línea y de los dos `return {…}` | Confirmado |
| COD-004: `db.ts:15-49`; `rutaEnPdf.ts:9` importa `Medio` y `Spot` de `db`; `SpotDelMapa` y `FotoDelMapa` en `chinchetas.ts` | Lectura | Confirmado |
| COD-005: cinco formas de Global (`[id].tsx:55`, `index.tsx:419`, `:426`, `:1676`, `:274`, `:2312` y `:1755`) | `sed -n` | Confirmado, con un matiz: `{ tipo: 'global' }` (`:274`) es del tipo `Ficha`, la ficha antigua que nunca se abre (COD-026) |
| COD-006: `refrescar` en `:659-662` (12 llamadas), `lecturaMapa` (`:552`), `releidas` (`:683`), el vigilante (`:836-862`) y `RELECTURAS_MAXIMAS = 3` (`:185`); las lecturas sueltas de `:1161` y `:1630` | `grep -n listarSpots`; lectura de `:1159-1167` y `:1626-1634` | Discrepa en el detalle. Las lecturas de `:1161` y `:1630` solo corren con `ficha` abierta, y `ficha` siempre es `null` (COD-026): no se ejecutan nunca. Las dos copias y los mecanismos de sincronía sí existen |
| COD-007: sin pruebas de `diario.ts`, `importar.ts`, `alrededor.ts`, `rutaEnPdf.ts` ni de los 8 adaptadores | `ls tests`; los módulos que cargan | Confirmado |
| COD-029: 54 `IdObjetivo` (`tutorial.ts:17-79`); API de 27 miembros (`Tutorial.tsx:121-173`); 62 referencias en `index.tsx`; 20 `avisar(` (26 en todos los `.tsx`); los 6 commits del tutorial del rango tocan `index.tsx`; ADR-0124:62 | `grep -c`; el bucle del informe, que repetí; los 6 commits cruzados con `git show --name-only` | Confirmado |
| ARQ-001, ARQ-002, ARQ-003 y ARQ-004, en las líneas que citan | `imports.js prohibidos`; `grep -nE "^export (type…"`; los `grep` de R7 | Confirmado |
| COD-027: «desactivar reglas para todo un fichero no lo decide ningún ADR, solo el problema resuelto P7»; esconde 15 errores | `docs/adr/0113-…md:65`; `eslint -f json` | Discrepa en parte. Los 15 errores sí existen, y `index.tsx:2448` (`b352c6d`, 2026-12-02) entró ya sin la regla. Pero la excepción la decide ADR-0113:65. Por el propio criterio del revisor (§7, «Deuda reconocida»), es deuda decidida, y quitarla pide un ADR nuevo, porque ADR-0113 está congelado (ADR-0133). Se mantiene como hallazgo porque la justificación («no cambian nada en la app») vale para `preserve-manual-memoization`, que es del React Compiler, y no del todo para `refs` |
| COD-028 / ARQ-016: `chinchetasDelMapa` solo la usa su prueba; `centros` en `index.tsx:793-807` y `:2987` | `grep -rn chinchetasDelMapa src tests` | Confirmado, con el matiz de ADR-0143 de arriba |
| COD-008 a COD-015 (muestra): las líneas de los `catch`; los 87 colores; `METROS_POR_GRADO` ×4, `externa: { fuente` ×3, `conPlazo` (`pdf.ts:25`) y `conLimite` (`diario.ts:758`), `textoDistancia` (`cerca.ts:926`) y `textoKm` (`sigueme.ts:478`); las funciones puras de `index.tsx:257-354`, `Cerca.tsx:344-545` e `Inicio.tsx:675-720` sin prueba; 5 contextos (2 en `Tutorial.tsx:197-198`) y `globalThis` (`textos/index.ts:24`); los 9 importadores de `cerca.ts`; `rutaEnPdf.ts:26` importa `TEMAS_MAPA`; el efecto de `editar.tsx:162` sin `vigente` y el de `:212`, con él | `grep` y `sed -n` | Confirmado |
| COD-017 a COD-026 y COD-030 (muestra): 7 `exhaustive-deps` y 1 `refs`; los 28 `as`; `comoMedios` en `index.tsx:332` y `diario.ts:570`; `precargaEnMarcha`; `Inicio.tsx:18` y `:79`; `galeria.ts:69-80` e `importar.ts:36-37`; `seguimiento.ts:10` (`COLORES_CLARO` está en `aspecto.ts:90`); los botones de `PermisoGaleria.tsx:128` y `SelectorGaleria.tsx:206`; el parámetro `cerca`; `ficha` (68 líneas; `setFicha` con valor solo en `:1060` y `:1071`); la SpotCam en `:124-642` | `grep` y `sed -n` | Confirmado |
| ARQ-005 a ARQ-011, ARQ-013 y ARQ-014 (muestra): `tareas.ts:10`; los 13 ficheros sin capa; 50 funciones exportadas en `db.ts`; las líneas del PRD (`:214`, `:229`, `:245-251`, `:294`); `consultaMapillary` (`cerca.ts:769`) y `consultaCommons` (`:538`), sin cambios en el rango; `eslint.config.js` sin cambios; `Inicio.tsx:18` | `sed -n`; `git log d7dfa9f..HEAD -- src/cerca.ts src/localizadores.ts eslint.config.js` → nada | Confirmado |
| ARQ-012: «el HTML con CSS y 14 colores fijos de `pdfRuta.ts:294`» | `awk 'NR>=294' src/pdfRuta.ts \| grep -oE "#[0-9a-fA-F]{3,8}\b"` | Discrepa en el detalle: son 15 hexadecimales, 7 distintos (17 con los `rgba(`). El hallazgo se mantiene |
| Fuera de alcance: `withConsultasAndroid.js:9-10`; `SpotCam.tsx:355` y `:377` (`mensaje(e)` de CameraX); `IconoRuta.tsx:18` (`'toString'`); `tareas.ts:10`; 165 imágenes en `<Images>` (`index.tsx:2763`); `SpotCam.tsx:145-148` (lectura síncrona de SQLite) | `sed -n`; 144 + 21 `require` | Confirmado. La lectura de `SpotCam.tsx:145-148` está en el inicializador perezoso de `useState`, así que solo corre al montar |
| Fuera de alcance: `dashboard/servidor.mjs`, recorrido de rutas en `/docs/` | Lectura de `servidor.mjs:28-51` | Confirmado que hay protección: `path.relative(docsRoot, …)` y se rechaza lo que empieza por `..` o es absoluto (`:32-34`). No comprueba la cabecera `Host` (sección 9) |
| Fuera de alcance: `avisosSigueme.ts:47` (`LOCATION_SOURCE_SETTINGS` sin `<queries>`) | `withConsultasAndroid.js:8-14`; `avisosSigueme.ts:45-50` | Sin contrastar si hace falta. Es cierto que no está declarada, pero el `catch` vuelve a los ajustes de la app |

## 4. Lo más grave

1. **COD-001 / ARQ-001 / ARQ-004 (crítico):**
   - los casos de uso hacen 18 imports prohibidos: `expo-location` y los adaptadores `db`, `galeria`, `externos`, `seguimiento` y `pdf`;
   - el tipo `Location.LocationObject` de Expo cruza ahora de la SpotCam (interfaz) al caso de uso (`SpotCam.tsx:27`, `index.tsx:1744` y `diario.ts:126-131`);
   - el caso de uso nuevo, `rutaEnPdf.ts`, se escribió con el mismo patrón;
   - la condición de ADR-0011:24 se cumplió con la cámara propia y no hay ni un puerto. Por eso ningún caso de uso tiene pruebas (COD-007), ni siquiera `guardarCaptura`, reescrita con la SpotCam.
2. **ARQ-002 / COD-003 / COD-030 (alto):** 26 de los 49 ficheros de interfaz usan adaptadores o `expo-sqlite` directamente (56 imports), y la interfaz importa más adaptadores (30) que casos de uso (20). De los 7 ficheros de interfaz nuevos, 4 entraron así. La SpotCam junta cámara, permisos, su ajuste en SQLite, gestos y giro en 520 líneas, en contra de lo que dice su ADR (ADR-0113:50: «no toca la base de datos»).
3. **COD-002 / COD-029 / COD-027 (alto):** `PantallaMapa` (`index.tsx:369-3981`) tiene 43 `useState`, 16 `useEffect` y 18 `useRef`; ahí entraron la SpotCam, el tutorial, la pantalla despejada, las chinchetas y el visor (16 de los 21 commits del rango). El tutorial atraviesa la pantalla: 62 referencias, y cada botón explicado lleva su `ref` y su `avisar`. Además, dos reglas del lint de React están apagadas en todo el fichero desde ADR-0113:65 y esconden 15 errores; el código nuevo entra sin esa comprobación.
4. **COD-006 / COD-026 / COD-028 / ARQ-016 (alto):** el panel y el mapa guardan cada uno su copia de los spots. Para que no se desfasen ya hacen falta `refrescar` (12 llamadas), `lecturaMapa`, `releidas` y un vigilante que vuelve a leer hasta 3 veces (P35, «sin saber la causa»). La prueba que se escribió para P35 comprueba `chinchetasDelMapa`, que la pantalla no usa. Además, `PantallaMapa` sigue ramificando sobre una ficha que nunca se abre (68 líneas).
5. **COD-004 / ARQ-003 / COD-005 (alto):** las entidades del PRD siguen en el adaptador SQLite (`db.ts:15-141`). `Spot` tiene 10 campos opcionales y admite estados imposibles, como una ruta con categoría o un spot con tramos sin señal. Cada módulo nuevo del dominio inventa su forma parcial (`SpotDelMapa`, `FotoDelMapa`, `pdfRuta.ts:230`), y spot, ruta y Global se distinguen con 52 + 22 comprobaciones repartidas en 15 ficheros.

## 5. Cambios desde la revisión anterior

- **Corregido:** nada entero. Ningún commit del rango cita un `COD-` ni un `ARQ-`, y los 41 hallazgos de la [síntesis n.º 2](../2026-11-22/synthesis-review.md) siguen abiertos con el mismo ID: 14 siguen igual y 27 empeoran. La única mejora es parcial: `ae5e0de` (SpotCam, ADR-0113) sacó `expo-image-picker` y `react-native` de `diario.ts`. Con eso mejoran COD-001, ARQ-001 y ARQ-004, y ARQ-015 pierde la decisión de `expo-image-picker`; aun así, los cuatro siguen abiertos.
- **Ninguno estaba «Corregido» en la n.º 2** y se reabre: la síntesis n.º 2 los tenía todos «Pendiente».
- **Nuevos (5):**
  - COD-027 (el lint de React apagado en todo `index.tsx`, Medio). Aquí matizo: lo decide ADR-0113:65 (sección 3);
  - COD-028 y ARQ-016 (la prueba de las chinchetas no prueba lo que pinta la pantalla, Medio): el mismo problema;
  - COD-029 (el tutorial tejido en las pantallas, Alto);
  - COD-030 (la SpotCam como componente de responsabilidad múltiple, Medio).
- **Lo que pidió la síntesis n.º 2 y ha recogido el revisor:**
  - ADR-0032 y ADR-0038 pasan a Mixto; además reclasifica ADR-0046 y ADR-0079;
  - ADR-0041 pasa a «Cumple»;
  - los puertos implícitos se juzgan con un solo criterio, porque la condición de ADR-0011 se cumplió.
- **Lo que no ha recogido:** que ADR-0083 y ADR-0085 deciden `useSyncExternalStore`. La decisión 1 de 8.5 vuelve a darlo como sin ADR.
- **Cifras del revisor que corrijo:**
  - ADR-0021 se cumple, y las decisiones sin ADR son 5;
  - las lecturas de `index.tsx:1161` y `:1630` (COD-006) no se ejecutan nunca;
  - 34 de las 45 llamadas a `mensaje(` son `mostrar(mensaje(…`;
  - antes había 8 claves de ajustes, no 9;
  - el HTML del PDF tiene 15 colores hexadecimales, no 14.
- **Cambios de etapa frente al plan de la n.º 2:**
  - COD-027 y COD-028/ARQ-016 entran en la etapa 1: son baratos y vuelven a poner red (el lint y la prueba de P35) antes de tocar `index.tsx`;
  - COD-030 va a la etapa 2, con el adaptador de la cámara;
  - COD-029 va a la etapa 5: el tutorial deja de leer y guardar en SQLite (`src/ajustes.ts`, COD-016), y se monta un envoltorio para que cada botón no conozca su API, antes de partir `PantallaMapa`.

## 6. Plan de corrección

Las etapas juntan el «Orden de mejora» de los dos informes (`code-review.md` §8 y `architecture-review.md` §10) y el plan de la n.º 2, que no se empezó. Cada etapa deja la app funcionando y `tsc`, lint y `npm test` en verde. Lo que toca `index.tsx` se prueba en el móvil en cada paso.

| Etapa | Objetivo | Hallazgos | Por qué en este orden |
| --- | --- | --- | --- |
| 0 · Decidir y documentar | El usuario decide lo de la sección 8, sobre todo:<br>• qué arquitectura manda, ahora que la condición de ADR-0011 se ha cumplido;<br>• dónde va la SpotCam: un adaptador con `CamaraPort`, como dice el PRD, o un componente de interfaz sin base de datos, como dice ADR-0113;<br>• qué manda si el PRD choca con ADR-0054, ADR-0066 y ADR-0085.<br>Después:<br>• un ADR nuevo que sustituya en parte a ADR-0011, con las capas reales, las raíces de composición (`_layout.tsx`, `tareas.ts`) y los puertos;<br>• el PRD «Arquitectura» al día;<br>• «Capas» de `CLAUDE.md` al día: `textos/`, `tema.ts`, `errores.ts`, `navegacionMapa.ts`, `marcadoresSpot.ts`, la «presentación pura» si se quiere, y la línea de `withConsultasAndroid` | ARQ-009, ARQ-006, ARQ-012 | El PRD manda: sin esta decisión, cada arreglo y cada revisión parten de una arquitectura que no existe. La decisión cambia el alcance de las etapas 2 y 5 |
| 1 · Congelar y limpiar sin cambiar la app | • `no-restricted-imports` en `eslint.config.js`: `error` en el dominio y `warn` en lo que ya incumple.<br>• Quitar la directiva de fichero de `index.tsx:1` y poner `eslint-disable-next-line` con su motivo en cada uno de los 15 sitios (o arreglarlos), con un ADR que sustituya esa parte de ADR-0113:65.<br>• `centros` desde `chinchetasDelMapa`, o un ADR que corrija ADR-0143:25.<br>• Marcar ADR-0013 y llevar al índice las 10 sustituciones que faltan; arreglar la fila de ADR-0145.<br>• ADR cortos: el estado global, los errores, `@types/geojson`, `scripts/video/` y `dashboard/`.<br>• Quitar el parámetro `cerca` y corregir el comentario «de los 5».<br>• `seguimiento.ts` importa `COLORES_CLARO` de `aspecto.ts` | ARQ-011, COD-027, COD-028, ARQ-016, ARQ-014, ARQ-015, COD-025, COD-023 | Es barato y no cambia nada de lo que se ve. Después de esta etapa, los imports prohibidos solo pueden bajar, el lint vuelve a vigilar `PantallaMapa` y la prueba de P35 prueba lo que pinta la pantalla. Todo eso hace falta antes de tocar `index.tsx` en las etapas 5 y 6 |
| 2 · Núcleo | • `src/ubicacion.ts`, con la posición, la última conocida, la posición en dos pasos y el geocodificador, y tipos del dominio (`PosicionCaptura` en vez de `LocationObject`).<br>• Un adaptador de cámara (`useCamara()`) para la SpotCam, y la lógica del pellizco y del giro al dominio.<br>• Casos de uso que reciben sus dependencias (`deps`), también `rutaEnPdf.ts`.<br>• Montarlos en `_layout.tsx` y `tareas.ts` | COD-001, ARQ-001, ARQ-004, COD-030 | Es el crítico de los dos informes, ya no lo cubre ningún ADR y prepara la fase 2 de la SpotCam y las pruebas de la etapa 3 |
| 3 · Pruebas | • `tests/diario.test.ts` con falsos: `guardarCaptura`, `reasignarPorGps` y `cerrarSigueme`.<br>• `rutaEnPdf.ts` con un `pdf` falso.<br>• `db.ts` con `node:sqlite`: la migración 13, `eliminarSpot` y `listarSpots` | COD-007 | Con la etapa 2 hecha cuesta poco, y protege los datos del usuario (la migración 13 y los tramos sin señal) antes de tocar entidades y pantallas |
| 4 · Entidades | • `src/spots.ts` en el dominio, con `Spot` como unión de spot y ruta, y `Medio`, `Recorrido` e `ItemGaleria`.<br>• `chinchetas.ts`, `pdfRuta.ts` e `iconosDeTipo.ts` reciben `Spot`.<br>• Una sola `Seleccion` para Global.<br>• Guardas en vez de `as`; `tipoRuta` y `claseCerca` | COD-004, ARQ-003, COD-005, COD-018, COD-019, ARQ-005 | `tsc` guía el cambio. COD-005, COD-018 y COD-019 dependen de la unión, y `db.ts` deja de importar el tipo de `galeria.ts` |
| 5 · Una fuente de spots y la interfaz por casos de uso | • Primero, lo que decida el usuario sobre la ficha antigua.<br>• Después, un almacén único de spots (`useSyncExternalStore`, el patrón del ADR de la etapa 1), que quite `lecturaMapa`, `releidas` y el vigilante.<br>• `src/ajustes.ts`: el silencio de la SpotCam, las partes del tutorial y los avisos.<br>• Casos de uso de lectura, de localizadores y de reanudar «Sígueme».<br>• El tutorial detrás de un envoltorio (`<Iluminable>`, `useObjetivoTutorial`), sin claves de ajustes en el dominio.<br>• Quitar `db`, `traccar`, `seguimiento`, `notificaciones` y `expo-sqlite` de la interfaz | COD-026, COD-006, COD-012, COD-003, ARQ-002, ARQ-007, COD-016, COD-029 | Quita la causa de P28, P29, P35 y P36, baja el fan-in de `db.ts` y deja `PantallaMapa` sin ramas muertas, sin copias y sin la API del tutorial dentro, lista para partirla |
| 6 · Partir `PantallaMapa` y Editar | • Hooks por responsabilidad: `useDatosMapa`, `useCapturaMapa`, `useEncuadre`, `usePantallaDespejada` y un solo `menuAbierto`.<br>• Las capas, en componentes.<br>• Las funciones puras, al dominio, con pruebas.<br>• `useReducer` y `vigente` en Editar.<br>• `useCerca` sin `set*` | COD-002, COD-011, COD-015, COD-017, COD-021 | Con las etapas 1, 4 y 5 hechas, el reparto es mecánico y el lint vigila. Antes sería arriesgado sin pruebas |
| 7 · Resto | • Errores con `textos()`.<br>• Colores a `Colores`.<br>• Reglas y constantes repetidas en un solo sitio (`conPlazo`, `METROS_POR_GRADO`, un formateador de distancias).<br>• `geometria.ts`, y el formato de los proveedores fuera del dominio, según la etapa 0.<br>• Repartir `tema.ts`.<br>• Quitar el código sin uso y sacar `pruebas.ts` del paquete.<br>• `Coordenadas` desde `galeria.ts`.<br>• El borde de los dos botones | COD-008, COD-009, ARQ-008, COD-010, COD-013, ARQ-010, COD-014, COD-020, ARQ-013, COD-022, COD-024 | Son cambios localizados. COD-008, COD-009 y COD-024 esperan las decisiones de diseño de la sección 8 (H1) |

## 7. Estado de la corrección

Todos los hallazgos de los dos informes, sin saltarse ninguno: 30 `COD` y 16 `ARQ`. **Esta tabla se actualiza con cada arreglo.**

| ID | Pareja | Gravedad | Título | Etapa | Estado | Commit | ADR |
| --- | --- | --- | --- | --- | --- | --- | --- |
| COD-001 | ARQ-001, ARQ-004 | Crítico | El caso de uso central sigue hablando con el GPS y con SQLite, y ahora recibe el tipo de Expo desde la UI | 2 | Pendiente (desde la n.º 1; mejora en parte en `ae5e0de`; decidido el 2026-12-03: la ubicación, a su adaptador con `UbicacionPort`) | | ADR-0152 |
| ARQ-001 | COD-001, COD-007 | Crítico | Los casos de uso dependen de adaptadores concretos y de librerías del móvil | 2 | Pendiente (desde la n.º 1; el alcance se queda en la ubicación y la cámara: los demás adaptadores, deuda aceptada hasta publicar) | | ADR-0152 |
| COD-002 | ARQ-002, COD-026, COD-027, COD-029 | Alto | `PantallaMapa`: un componente de unas 3.610 líneas con 43 estados | 6 | Pendiente (desde la n.º 1) | | |
| COD-003 | ARQ-002, COD-016, COD-030 | Alto | Casos de uso y acceso a datos dentro de componentes | 5 | Pendiente (desde la n.º 1) | | |
| COD-004 | ARQ-003 | Alto | Las entidades viven en `db.ts`, `Spot` admite estados imposibles y el dominio inventa los suyos | 4 | Pendiente (desde la n.º 1) | | |
| COD-005 | COD-004 | Alto | Spot, ruta y Global se distinguen con ramas repartidas por 15 ficheros | 4 | Pendiente (desde la n.º 1) | | |
| COD-006 | ARQ-002, COD-026 | Alto | Los spots se leen y se guardan en dos sitios, y ya hacen falta tres mecanismos para sincronizarlos | 5 | Pendiente (desde la n.º 1) | | |
| COD-007 | COD-001, ARQ-001 | Alto | Ningún caso de uso ni adaptador tiene pruebas | 3 | Pendiente (desde la n.º 1) | | |
| COD-029 | COD-002, ARQ-012 | Alto | El tutorial está tejido en las pantallas: cada botón nuevo arrastra al tutorial y a `index.tsx` | 5 | Pendiente (nuevo en la n.º 3) | | |
| ARQ-002 | COD-002, COD-003, COD-006, COD-030 | Alto | Pantallas y componentes usan los adaptadores de salida y `expo-sqlite` directamente | 5 | Pendiente (desde la n.º 1) | | |
| ARQ-003 | COD-004 | Alto | Las entidades del modelo de datos están en el adaptador SQLite | 4 | Pendiente (desde la n.º 1) | | |
| ARQ-004 | COD-001, COD-030, ARQ-001, ARQ-009 | Alto | Se cumplió la condición de ADR-0011 y no hay `CamaraPort` ni `UbicacionPort`, ni como módulo | 2 | Pendiente (desde la n.º 1; mejora en parte en `ae5e0de`; decidida la SpotCam: adaptador con `CamaraPort`) | | ADR-0152, ADR-0153 |
| COD-008 | ARQ-015 | Medio | Errores tragados y mensajes de error crudos ante el usuario | 7 | Pendiente (desde la n.º 1; decidido el 2026-12-03: un texto sencillo según lo que fallaba, en los 7 idiomas, y el detalle solo en el registro; los textos, a propuesta antes de ponerlos; sin aviso si no se guarda un ajuste) | | |
| COD-009 | ARQ-008 | Medio | 87 colores fijos en 16 ficheros de pantallas y componentes | 7 | Pendiente (desde la n.º 1; decidido el 2026-12-03: a `Colores`, unificando los fondos oscuros semitransparentes) | | |
| COD-010 | COD-011, COD-028 | Medio | Cálculos y reglas repetidos | 7 | Pendiente (desde la n.º 1) | | |
| COD-011 | COD-002, COD-010 | Medio | Lógica pura atrapada en ficheros `.tsx` que no se pueden probar con Node | 6 | Pendiente (desde la n.º 1) | | |
| COD-012 | ARQ-015 | Medio | Cuatro mecanismos distintos de estado global, y más estado de módulo | 5 | Pendiente (desde la n.º 1) | | |
| COD-013 | ARQ-010 | Medio | `cerca.ts` mezcla la geometría general con el formato de cuatro proveedores, y cada vez más módulos lo importan por la geometría | 7 | Pendiente (desde la n.º 1) | | |
| COD-014 | ARQ-006, ARQ-007, COD-023 | Medio | `tema.ts` es un cajón de sastre del que dependen 35 ficheros, también un caso de uso | 7 | Pendiente (desde la n.º 1) | | |
| COD-015 | COD-004 | Medio | Editar: 18 estados de formulario y un efecto de carga sin cancelar | 6 | Pendiente (desde la n.º 1) | | |
| COD-027 | COD-002, ARQ-011, ARQ-015 | Medio | El lint de React está apagado en todo `index.tsx` y esconde 15 errores | 1 | Pendiente (nuevo en la n.º 3; la excepción la decide ADR-0113:65, así que quitarla pide un ADR nuevo) | | |
| COD-028 | ARQ-016, COD-010 | Medio | La prueba de las chinchetas prueba una función que la pantalla no usa | 1 | Pendiente (nuevo en la n.º 3) | | |
| COD-030 | COD-003, COD-009, ARQ-004 | Medio | La SpotCam junta cámara, permisos, ajustes, gestos, giro y vídeo en un componente | 2 | Pendiente (nuevo en la n.º 3; decidido: adaptador de cámara, lógica a `controlesCamara.ts`, silencio por `ajustes.ts`) | | ADR-0153 |
| ARQ-005 | COD-023, ARQ-003 | Medio | Adaptadores que se importan entre sí, y `tareas.ts` mal declarado | 4 | Pendiente (desde la n.º 1) | | |
| ARQ-006 | COD-014 | Medio | Once ficheros de `src/` sin capa declarada | 0 | Corregido (2026-12-03): cada uno, con su capa en ADR-0152 y en «Capas» de `CLAUDE.md`. Repartir `tema.ts` sigue en COD-014 | Sin commit | ADR-0152 |
| ARQ-007 | COD-014, ARQ-002 | Medio | Las dependencias apuntan a módulos volátiles | 5 | Pendiente (desde la n.º 1) | | |
| ARQ-008 | COD-009 | Medio | Colores fijos fuera de `Colores` | 7 | Pendiente (desde la n.º 1; decidido con COD-009) | | |
| ARQ-009 | ARQ-001, ARQ-004, ARQ-006, ARQ-010, ARQ-016 | Medio | La documentación de arquitectura no describe el código | 0 | En parte (2026-12-03): los puntos 1 a 9, con ADR-0152, ADR-0153, el PRD («Arquitectura») y «Capas» de `CLAUDE.md`, que dicen qué es deuda aceptada y hasta cuándo. Falta el punto 10 (ADR-0143:25, con COD-028 en la etapa 1) y el comentario de `plugins/withConsultasAndroid.js:1-5` | Sin commit | ADR-0152, ADR-0153 |
| ARQ-010 | COD-013, ARQ-009 | Medio | El formato de cinco proveedores externos vive en el dominio | 7 | Corregido (2026-12-03), por decisión del usuario: mandan ADR-0054 y ADR-0085; el PRD dice ya que el dominio puede conocer el formato, sin hacer la llamada. Sacar la geometría de `cerca.ts` sigue en COD-013 | Sin commit | ADR-0152 |
| ARQ-011 | COD-027 | Medio | Ninguna regla de capas está automatizada | 1 | Pendiente (desde la n.º 1) | | |
| ARQ-016 | COD-028, ARQ-009 | Medio | ADR-0143 se cumple solo en parte: la pantalla no usa la función que su prueba comprueba | 1 | Pendiente (nuevo en la n.º 3) | | |
| COD-016 | COD-003 | Bajo | Claves de ajustes repartidas en 13 ficheros, también en el dominio, sin registro común | 5 | Pendiente (desde la n.º 1) | | |
| COD-017 | COD-027 | Bajo | Efectos usados como eventos, con `exhaustive-deps` desactivado | 6 | Pendiente (desde la n.º 1) | | |
| COD-018 | COD-004 | Bajo | `as` que esconden comprobaciones posibles | 4 | Pendiente (desde la n.º 1) | | |
| COD-019 | COD-004, COD-026 | Bajo | Nombres que no dicen su intención | 4 | Pendiente (desde la n.º 1) | | |
| COD-020 | ARQ-013, COD-028 | Bajo | Código sin uso y código de desarrollo en producción | 7 | Pendiente (desde la n.º 1) | | |
| COD-021 | COD-002, COD-029 | Bajo | Hooks que lo exponen todo | 6 | Pendiente (desde la n.º 1) | | |
| COD-022 | COD-010, COD-001 | Bajo | El adaptador de la galería deja pasar el tipo de la librería | 7 | Pendiente (desde la n.º 1) | | |
| COD-023 | ARQ-005, COD-014 | Bajo | El adaptador de grabación carga el registro de marcadores para un color | 1 | Pendiente (desde la n.º 1) | | |
| COD-024 | — | Bajo | Dos botones sin el borde común | 7 | Pendiente (desde la n.º 2; decidido el 2026-12-03: con `bordeBotonDe`) | | |
| COD-025 | ARQ-014 | Bajo | Restos de decisiones sustituidas | 1 | Pendiente (desde la n.º 2) | | |
| COD-026 | COD-002, COD-006, COD-019 | Bajo | La ficha antigua del mapa no se puede abrir, pero ramifica `PantallaMapa` en 68 sitios | 5 | Pendiente (desde la n.º 2; decidido: a `FichaSpot.tsx` sin montar; RF-05 ya corregido) | | ADR-0154 |
| ARQ-012 | ARQ-009, COD-029 | Bajo | «Dominio» quiere decir «sin Expo», no «reglas del negocio» | 0 | Corregido (2026-12-03): capa de presentación pura aparte del dominio, con 10 ficheros | Sin commit | ADR-0152 |
| ARQ-013 | COD-020 | Bajo | Un caso de uso solo de desarrollo forma parte del grafo de producción | 7 | Pendiente (desde la n.º 1) | | |
| ARQ-014 | COD-025, COD-027, ARQ-016 | Bajo | ADR que ya no describen el código, un índice que se queda atrás y restos de ADR sustituidos | 1 | Pendiente (desde la n.º 2; decidido el 2026-12-03: el `dashboard/` va por rama, con un ADR corto que describa el servidor) | | |
| ARQ-015 | COD-008, COD-012, COD-027 | Bajo | Decisiones técnicas sin ADR (5, no 6: la del lint la decide ADR-0113:65) | 1 | Pendiente (desde la n.º 2) | | |

## 8. Decisiones pendientes del usuario

| Decisión | Opciones | Bloquea |
| --- | --- | --- |
| **Qué arquitectura manda** (sigue abierta desde la n.º 1). La condición de ADR-0011 para tener los puertos implícitos («cuando entre… la cámara propia») ya se cumplió con la SpotCam, así que hoy ningún ADR cubre la deuda, y el PRD (`docs/prd.md:251`) la prohíbe | (a) La hexagonal del PRD: puertos explícitos y casos de uso que los reciben, por etapas. (b) Rebajar el PRD: puertos implícitos para `db`, `galeria`, `notificaciones`, `traccar` y `pdf`, aceptados como deuda hasta la publicación (Cloudflare), con un ADR que sustituya en parte a ADR-0011; cámara y ubicación pasan igualmente a módulo propio. (c) Dejarlo como está, con un ADR que acepte la deuda sin plazo (no lo recomiendo: 18 imports prohibidos en los casos de uso y ninguna prueba posible) | La etapa 0 y el alcance de las etapas 2 y 5. Con (b), ARQ-001 se queda en cámara y ubicación, y R3 deja de contar los 12 imports a adaptadores |
| **Dónde va la SpotCam** (nueva). El PRD la dibuja como adaptador de salida con `CamaraPort` (`docs/prd.md:229` y `:247`); ADR-0113:50 dice que es una pieza de interfaz que no toca la base de datos; y el código es un componente de interfaz que usa `expo-camera` y guarda su ajuste en SQLite | (a) Como en el PRD: un adaptador `useCamara()` o `src/camara.ts` con `CamaraPort`, y el componente queda solo como interfaz. (b) Como en ADR-0113: componente de interfaz, pero sin base de datos (el silencio, por un caso de uso de ajustes), y se corrige el PRD | COD-030, ARQ-004 y el punto 8 de ARQ-009 |
| **¿Manda el PRD o los ADR que lo contradicen?** (sigue abierta). ADR-0054 y ADR-0085 ponen en el dominio el formato de Overpass, Commons, Mapillary y Traccar; ADR-0066 pone `expo-location` en el caso de uso | (a) Manda el PRD: ese formato pasa a módulos de adaptador sin Expo, que se siguen probando con Node. (b) Mandan los ADR: el PRD dice que el dominio puede contener el formato de los servicios, sin hacer la llamada | ARQ-009, ARQ-010 y COD-013 |
| **La ficha antigua del mapa** (H2; sigue abierta). El PRD RF-05 dice que tocar «abre una ficha con miniaturas», pero ADR-0067:69 decidió que deja de abrirse. Desde ADR-0144, «la ficha» es otra pantalla, `spot/[id].tsx` | (a) Darle una entrada (cuál, es diseño: H1). (b) Llevar `CabeceraFicha` y `CuerpoFicha` a `src/componentes/FichaSpot.tsx`, sin montar, y quitar de `PantallaMapa` el estado `ficha` y sus ramas. (c) Dejarla como deuda aceptada. En los tres casos, corregir RF-05 en el PRD | COD-026. Facilita COD-002, COD-005, COD-006 y COD-019 |
| **Mensajes de error que ve el usuario** (H1: son textos de la app; sigue abierta) | Qué texto genérico se enseña en lugar de `e.message` (también los de CameraX de la SpotCam), en los 7 idiomas. Y si se avisa cuando no se puede guardar un ajuste (el silencio de la SpotCam, la bienvenida vista, el tema, el idioma) o se sigue sin aviso | COD-008 y la parte de ADR-0081 que no se cumple |
| **Borde de los dos botones azules de la galería** (H1; sigue abierta) | (a) Añadirles `bordeBotonDe(colores)`, como pide ADR-0045. (b) Dejarlos sin borde y anotar la excepción en un ADR nuevo | COD-024 y ADR-0045 |
| **Colores fijos** (H1; sigue abierta; ahora son 87, 20 de ellos en la SpotCam) | (a) Pasarlos a `Colores` con su valor exacto, sin que cambie nada de lo que se ve. (b) Además, unificar las variantes del fondo oscuro semitransparente (`FONDO_CONTROL` de la SpotCam, los `rgba(…)` del visor y de las fotos) en una sola, que sí cambia algo el aspecto | COD-009 y ARQ-008 (la opción b) |
| **Capa de los ficheros sin capa** (sigue abierta): `tema.ts`, `errores.ts`, `navegacionMapa.ts`, `textos/` y `marcadoresSpot.ts`, y qué hacer con los 10 ficheros de «presentación pura» del dominio | (a) Dar a cada uno una capa que ya existe. (b) Crear una capa de «presentación pura» (sin Expo, probada con Node) | ARQ-006 y ARQ-012 |
| **El `dashboard/`, directo en `develop`** (nueva). Tres commits del 2026-11-27 (`1f0d0f5`, `59d1f7a` y `ca4c8db`) entraron sin rama, después de ADR-0123, con el tipo `add:`, que no está en la regla H3 | (a) A partir de ahora, va por rama como el resto. (b) Un ADR que lo exceptúe, por ser una herramienta aparte de la app. En los dos casos, un ADR corto que diga qué sirve el servidor, en qué dirección escucha y qué ejecuta | El punto 4 de ARQ-014, la quinta decisión sin ADR de ARQ-015 y el «En parte» de ADR-0123 |
| **Umbrales de las métricas** (sigue abierta desde la n.º 1) | 400 y 800 líneas por fichero, 10 `useState` y 5 `useEffect` por componente, o los que elija | Las métricas de la siguiente revisión |
| **La posición de lo que se hace con la SpotCam** (producto; siguen abiertas). (1) ADR-0083: ¿la foto hecha desde DaSpot usa la posición de la línea de «Sígueme»? (2) ADR-0113:87: ¿se escribe el GPS en el EXIF, para que lo vean otras apps? (privacidad) | (1) (a) La de la línea. (b) Su propia posición, como ahora (`diario.ts:109`). (2) (a) Escribirlo. (b) Guardarlo solo en DaSpot, como ahora | Ningún hallazgo; cierran consecuencias pendientes de ADR-0083 y ADR-0113 |

## 9. Fuera de alcance

Fallos que vieron de paso los informes (`code-review.md` §9), para el `adversarial-revisor`.

| Dónde | Qué | Contrastado |
| --- | --- | --- |
| `src/componentes/avisosSigueme.ts:47` | `Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS')` sin esa acción en `<queries>` | En parte: es cierto que `withConsultasAndroid.js:8-14` no la declara. Si hace falta, sin contrastar. Si falla, el `catch` vuelve a los ajustes de la app (`:49-50`) |
| `plugins/withConsultasAndroid.js:8-14` | Siguen declaradas `STILL_IMAGE_CAMERA` y `VIDEO_CAMERA`, que ya nadie usa | Sí: `grep -rn` en `src` no da nada. ADR-0113:91 las deja a propósito |
| `dashboard/servidor.mjs` | Servidor HTTP local en `127.0.0.1:4173` con `spawnSync`: recorrido de rutas en `/docs/` | Sí: se protege con `path.relative` y rechaza `..` y las rutas absolutas (`:32-34`); `spawnSync` lleva argumentos fijos. Lo veo de paso y no lo recoge el informe: no comprueba la cabecera `Host` (un ataque de DNS *rebinding* podría leer `docs/` desde el navegador). Sin contrastar si importa |
| `src/componentes/SpotCam.tsx:355` y `:377` | Los errores de CameraX llegan crudos al usuario con `mensaje(e)` (podrían llevar rutas de ficheros) | Sí, llegan crudos; qué contienen, sin contrastar |
| `src/componentes/SpotCam.tsx:145-148` | Lectura síncrona de SQLite (`leerAjusteAlMomento`) al pintar | Sí, pero en el inicializador perezoso de `useState`: solo corre al montar |
| `src/componentes/IconoRuta.tsx:18` | `tipo in ICONOS_RUTA` también da cierto con `'toString'` | Sí (de la n.º 2) |
| `src/tareas.ts:10` | `openDatabaseAsync(NOMBRE_BD)` en cada lote de posiciones | Sí, la abre en cada lote. Que expo-sqlite reutilice la conexión (`:8-9`), sin contrastar |
| `src/traccar.ts:138`, `:156` y `:198`; `src/errores.ts` | `as` sobre el JSON del servidor; `e.message` crudo con datos de Traccar | Los tres `as`, sí. El contenido de `e.message`, sin contrastar |
| `src/app/index.tsx:2763` | `<Images images={IMAGENES_MAPA} />` registra 165 imágenes en MapLibre (144 de `marcadoresSpot.ts` y 21 de `tema.ts`) | Sí; la memoria, sin medir |

## 10. Sin verificar

- **`android/` en la copia local:** no está en git. **Cómo comprobarlo:** en una copia aparte, `npx expo prebuild --clean` y un `diff` contra `android/`.
- **Imports «solo de tipo»:** mi script usa `isTypeOnly` del AST, no el compilador. Coincide con el del revisor, pero ninguno de los dos usa `tsc`.
- **Los 53 ADR de producto pendientes de comprobar en el móvil** (`architecture-review.md` §8.7): solo los lista el revisor. Solo contrasté las cabeceras de 0145 a 0151.
- **Que los 15 errores de `refs` y `preserve-manual-memoization` de `index.tsx` sean avisos sin efecto,** como dice ADR-0113:65: los de `refs` (`:2367`, `:2448`, `:2462`) son llamadas dentro de manejadores de toque y parecen falsos positivos, pero no los revisé uno a uno. **Cómo comprobarlo:** leer cada aviso con `npx eslint --no-inline-config src/app/index.tsx`.
- **Que `src/marcadoresSpot.ts` e `src/iconosPdf.ts` sean la salida exacta de sus generadores:** **Cómo comprobarlo:** `npm run marcadores` y `npm run iconos:pdf` en una copia, y `git diff`.
- **El coste de cargar `tema.ts` (165 imágenes) en la tarea sin pantalla y en el caso de uso del PDF, y de registrarlas en el mapa:** **Cómo comprobarlo:** perfil de una versión release en el móvil (P17).
- **La limpieza de los 23 efectos de `Tutorial.tsx` y los 8 de `SpotCam.tsx`:** no la revisó nadie uno a uno.
- **El script `ast.js` del revisor:** la carpeta temporal de la sesión es la misma para el revisor y para mí, y guardé mi `ast.js` encima del suyo. Su descripción sigue en `code-review.md` §11; mis cifras no dependen de él.
- **Para la próxima revisión (sin ID):**
  - `src/sigueme.ts:175-176`: los comentarios de las velocidades de `tren` y `esqui` citan ADR-0135, pero esos tipos los decide ADR-0136;
  - `src/app/gestion.tsx` no tiene ninguna entrada en la app (`grep -rn gestion src`: solo sus textos). Ya está en `docs/reanudar-sesion.md` como decisión abierta (H2), pero ningún informe lo recoge, y COD-006 la cuenta entre los ficheros que hay que tocar;
  - ARQ-015 vuelve a dar como sin ADR el patrón `useSyncExternalStore`, que deciden ADR-0083:60 y ADR-0085:86 (ya lo dijo la síntesis n.º 2). La próxima revisión debería separar lo decidido (los dos almacenes) de lo que no lo está (el patrón común, las cachés `let` y `globalThis`);
  - antes de dar algo por «sin ADR», conviene buscar también en el texto de los ADR, no solo en sus títulos: la excepción del lint de `index.tsx` está en ADR-0113:65.


