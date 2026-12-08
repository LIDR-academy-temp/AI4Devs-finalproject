# Revisión de código n.º 3 — 2026-12-03

<!-- Plantilla del agente adversarial-code-architecture-reviewer. Se copia a docs/reports/<carpeta>/code-review.md y se rellena; <carpeta> es la fecha de la revisión (AAAA-MM-DD, con -2, -3… si hay otra el mismo día). Una vez escrito no se reescribe: de él solo cambian después «Estado» y «Siguiente», como en los ADR. No se quita ninguna sección: si no hay nada, «Nada». -->

| Campo | Valor |
| --- | --- |
| Revisión | n.º 3 |
| Fecha | 2026-12-03 |
| Estado | Vigente |
| Commit | `f35fec3` en `develop` (1 fichero sin commit: `docs/prompts.md`, solo documentación; se revisa el disco) |
| Alcance | Todo el sistema (rango cambiado desde la anterior: `d7dfa9f..f35fec3`, 72 commits, 53 sin merges, 21 de ellos tocan `src/`) |
| Anterior | [n.º 2 · 2026-11-22](../2026-11-22/code-review.md) |
| Siguiente | Ninguna todavía |
| Pareja | [Arquitectura n.º 3](architecture-review.md) |
| Síntesis | [Síntesis n.º 3](synthesis-review.md): prólogo y estado de la corrección |
| Veredicto | **RECHAZADO** (anterior: RECHAZADO) |
| Hallazgos | 1 críticos, 7 altos, 11 medios, 11 bajos |
| Desde la anterior | 0 corregidos, 9 siguen, 17 empeoran, 4 nuevos, 0 pasan a deuda aceptada |

## 1. Resumen

En el rango entraron unas 10.500 líneas en `src/` y `tests/` (SpotCam, PDF, tutorial, visor de lado, chinchetas en el dominio, tramos sin señal) y ninguno de los 26 hallazgos de la n.º 2 se ha corregido; la síntesis n.º 2 los tiene todos «Pendiente». Lo único que mejora es la mitad de COD-001: `ae5e0de` sacó `expo-image-picker` y `react-native` de `diario.ts`, pero la ubicación y SQLite siguen en el caso de uso y ahora el tipo `Location.LocationObject` cruza de la UI al caso de uso. 17 hallazgos empeoran: `PantallaMapa` pasa de unas 2.740 a unas 3.610 líneas y de 36 a 43 `useState`; los imports prohibidos de la UI suben de 47 a 56; los colores fijos, de 69 a 87; las llamadas a `mensaje(e)`, de 41 a 45; y `index.tsx` desactiva dos reglas del lint para todo el fichero, que esconden 15 errores. Hay 4 hallazgos nuevos: el tutorial tejido en las pantallas (Alto), el lint desactivado por fichero, la prueba de chinchetas que prueba una función que la pantalla no usa y la SpotCam como componente de responsabilidad múltiple. Las pruebas crecen (217 → 360), pero todas siguen siendo del dominio: 0 de 5 casos de uso y 0 de 8 adaptadores.

## 2. Cambios desde la revisión anterior

- **Rango revisado:** `d7dfa9f..f35fec3` (72 commits, 53 sin merges; `git diff --stat d7dfa9f..HEAD -- src tests`: 61 ficheros, +10.550/−855). Con `scripts/`, `plugins/`, `index.ts`, `package.json`, `app.json`, `eslint.config.js` y `patches/`: 70 ficheros, +11.058/−881.
  - Ficheros nuevos en `src/`: `chinchetas.ts`, `iconosPdf.ts`, `logoDaspot.ts`, `pdf.ts`, `pdfRuta.ts`, `rutaEnPdf.ts`, `tutorial.ts`, `visor.ts`; componentes `Bienvenida`, `BocadilloCamara`, `FueraDeUbicacion`, `Salvavidas`, `SpotCam`, `Tutorial` y `avisoPdf.ts`.
  - Pruebas nuevas: `chinchetas`, `pdfRuta`, `prd`, `tutorial`, `visor`.
  - Más cambiados en `src/` (`git log d7dfa9f..HEAD --name-only --format= -- src | sort | uniq -c | sort -rn`): `index.tsx` 16 de los 21 commits que tocan `src/`.
- **Corregido:** ningún hallazgo entero. En parte, COD-001: `ae5e0de` (2026-11-25, ADR-0113) quitó de `diario.ts` `expo-image-picker`, `react-native`, `hacerCaptura` y `abrirCamaraDelMovil` (sección 6).
- **Principios que cambian de estado:** ninguno cambia de casilla; empeoran dentro de la suya SRP, LSP, DRY, React, Errores, Tipos, Convenciones y Cohesión (sección 3).
- **Métricas que cambian** (sección 4): líneas 22.285 → 30.398; ficheros de más de 400 líneas 19 → 24 y de más de 800, 7 → 10; `index.tsx` 3.752 → 4.785; `useState` de `PantallaMapa` 36 → 43 y `useEffect` 11 → 16; `as` 23 → 28; `eslint-disable` 6 → 9 (uno de fichero entero); `catch` que tragan 28 → 31 y que devuelven un valor sin avisar 35 → 56; pruebas 217 → 360; colores fijos 69 → 87; `mensaje(e)` 41 → 45.
- **Nuevo:**
  - COD-027 (lint desactivado en todo `index.tsx`): lo trajo `ae5e0de` (`git log -S"preserve-manual-memoization, react-hooks/refs" -- src/app/index.tsx`);
  - COD-028 (prueba de chinchetas que no prueba la pantalla): ADR-0143 y ADR-0145 (2026-12-02);
  - COD-029 (tutorial tejido en las pantallas): ADR-0124 y siguientes (0140, 0148);
  - COD-030 (SpotCam con responsabilidad múltiple): `ae5e0de` y ADR-0142, ADR-0149.
- **Corrección de la n.º 2:** decía que `Spot` tenía 10 campos opcionales; eran 9 (`git show d7dfa9f:src/db.ts | awk '/^export type Spot = \{/,/^\};/' | grep -c "?:"` da 9). Ahora son 10, por `trazadoSinSenal` (ADR-0107).

## 3. Principios

| Principio | Estado | Evidencia (fichero:línea o métrica) | Hallazgos | Tendencia |
| --- | --- | --- | --- | --- |
| SRP | Incumple | `PantallaMapa` (`src/app/index.tsx:369-3981`, unas 3.610 líneas, 72 funciones internas, 19 `<Layer>` y 9 `<GeoJSONSource>`). `Tutorial.tsx` (1.470 líneas: proveedor, capa, foco, lista y 6 hooks públicos). `SpotCam.tsx:124-642` mezcla cámara, permisos, ajustes en SQLite, gestos, giro y vídeo. `Visor.tsx` 360 → 898 líneas. Lógica de casos de uso en `EnMarcha.tsx:101-105`, `Localizadores.tsx:57-266`, `Cerca.tsx:99-340` e `Inicio.tsx:41-256` | COD-002, COD-003, COD-013, COD-014, COD-029, COD-030 | ↓ empeora |
| OCP | Parcial | Los tipos de ruta, categorías, idiomas y temas siguen en tablas: los dos tipos de ADR-0136 entraron en `asignacion.ts:21-24`, `iconosDeTipo.ts`, `sigueme.ts:175`, los 7 diccionarios y dos generados (`git show --stat b13b740`). Pero spot o ruta se decide en 52 `tipo === 'ruta'\|'spot'` en 15 ficheros (antes 13), y cada botón nuevo del mapa obliga a tocar el tutorial (COD-029) | COD-005, COD-029 | = |
| LSP | Incumple | Global tiene ahora 5 formas: `null` (`[id].tsx:55`), `'global'` (`index.tsx:419`, `:426`, `:1676`), `{ tipo: 'global' }` (`index.tsx:274`), `ResumenSpot \| 'global'` (`:2312`) y `undefined` al guardar una captura (`:1755`); 22 comprobaciones `=== 'global'` (antes 13) | COD-005 | ↓ empeora |
| ISP | Parcial | Props: como mucho 11 (`LineaTemporal`), 10 en `SpotCam`. Hooks: `useCerca` devuelve 16 miembros (`Cerca.tsx:321-340`), `useInicio` 13 (`Inicio.tsx:237-256`) y la API del tutorial 27 (`Tutorial.tsx:121-173`) | COD-021, COD-029 | = |
| DIP | Incumple | `diario.ts:2-3` importa `expo-location` y el tipo de `expo-sqlite`; `posicionParaCaptura` devuelve `Location.LocationObject` (`diario.ts:109`) y `guardarCaptura` lo recibe (`:126-131`). `rutaEnPdf.ts` importa `db`, `pdf` y `tema`. 0 puertos | COD-001, COD-004, COD-022 | = (mejora la cámara, empeora el PDF) |
| KISS | Incumple | Para que las dos copias de spots no se desfasen hay ahora `lecturaMapa` (`index.tsx:552`), `releidas` (`:683-696`), el vigilante `relecturasSinChinchetas` (`:838-862`, P35) y `RELECTURAS_MAXIMAS` (`:185`). `ficha` aparece en 68 líneas y no se abre nunca | COD-006, COD-012, COD-026 | ↓ empeora |
| DRY | Incumple | `METROS_POR_GRADO` 4 veces; `externa: { fuente` 3; dos formateadores de distancia (`cerca.ts:926`, `sigueme.ts:478`); dos temporizadores de plazo (`pdf.ts:25` `conPlazo`, `diario.ts:758` `conLimite`); la regla `limpio` y la posición de la chincheta, en la pantalla y en `chinchetas.ts:105` | COD-010, COD-016, COD-028 | ↓ empeora |
| YAGNI | Parcial | `precargaEnMarcha` (`alrededor.ts:317`) sin uso; 49 exportaciones solo usadas dentro de su fichero (antes 39); `chinchetasDelMapa` solo la usa su prueba; `pruebas.ts` en producción; parámetro `cerca` sin uso; la ficha antigua | COD-020, COD-025, COD-026, COD-028 | ↓ empeora |
| Ley de Demeter | Parcial | Los casos de uso leen `latitude`/`longitude` de objetos de Expo: `importar.ts:36-37`; `diario.ts:145`, `:581`, `:616`, `:660`, `:690`, `:718`; y la UI pasa el `LocationObject` de Expo al caso de uso (`index.tsx:1744`, `SpotCam.tsx:27`) | COD-001, COD-022 | = |
| Cohesión y acoplamiento | Incumple | Fan-out: `index.tsx` 46 (antes 38), `[id].tsx` 24, `Inicio.tsx` 21, `editar.tsx` 20. Fan-in: `tema.ts` 35 (29), `db.ts` 27 (22). El tutorial: 62 referencias en `index.tsx` y 6 de 6 commits del tutorial arrastran `index.tsx`. Ciclos de ficheros: 0 | COD-013, COD-014, COD-023, COD-029 | ↓ empeora |
| Funciones puras e inmutabilidad | Parcial | El dominio sigue sin `Date.now` ni azar sin inyectar (`paleta.ts:85`). Fuera del dominio, 13 `let` de módulo (antes 11): nuevos `index.tsx:245` (`capturasPorGuardar`) y `navegacionMapa.ts:8` (`recienCreado`); colas de módulo en `diario.ts:96` y `:98`; `globalThis` en `textos/index.ts:24` | COD-012 | ↓ empeora |
| Errores | Incumple | De 168 tratamientos de error: 9 `catch` vacíos, 9 `.catch(() => {})`, 13 que solo registran y 56 `.catch(() => valor)` sin avisar. 45 `mensaje(e)` enseñan `e.message` sin `textos()`, también los de CameraX en la SpotCam (`SpotCam.tsx:355`, `:377`) | COD-008 | ↓ empeora |
| Tipos | Parcial | `strict`, 0 `any`, 0 `@ts-`; 28 `as` (antes 23) y 8 `!`. `Spot` con 10 campos opcionales; el dominio inventa `SpotDelMapa` y `FotoDelMapa` (`chinchetas.ts`) porque no puede importar el `Spot` de `db.ts`. Un `eslint-disable` de fichero entero (`index.tsx:1`) | COD-004, COD-018, COD-027 | ↓ empeora |
| Nombres | Parcial | 0 identificadores con «ñ». `actividad` guarda dos conceptos (`db.ts:28`); `ficha` tiene dos sentidos (la antigua del mapa y la pantalla `[id].tsx`, ADR-0144); `AJUSTE_GIRO_LOGO`/`AJUSTE_GIRO_TIEMPO` (`SpotCam.tsx:64`, `:66`) no son ajustes guardados pero comparten el prefijo de las claves | COD-019 | ↓ empeora |
| Pruebas y testabilidad | Incumple | Dominio 20/20 (360 pruebas), casos de uso 0/5, adaptadores 0/8; 0 adaptadores falsos. `tests/chinchetas.test.ts` prueba `chinchetasDelMapa`, que la pantalla no usa | COD-007, COD-011, COD-028 | = |
| React | Incumple | `PantallaMapa`: 43 `useState`, 16 `useEffect`, 4 `useFocusEffect`, 18 `useRef`. `EditarSpot`: 18 `useState`. `SpotCam`: 16 `useState`, 8 `useEffect`. `Tutorial.tsx`: 23 `useEffect` en el fichero. El lint de React (`refs`, `preserve-manual-memoization`) apagado en `index.tsx`. Efecto de carga de Editar sin cancelar (`editar.tsx:162`) | COD-002, COD-006, COD-015, COD-017, COD-027, COD-030 | ↓ empeora |
| Convenciones del proyecto | Parcial | Textos (R11) e iconos por familia: cumplen. `crearEstilos`: todos salvo `AvisoOsm.tsx:39` y `BocadilloCamara.tsx:60` (los dos sobre el mapa, con `COLORES_CLARO`). Colores: 87 fijos en 16 ficheros. `bordeBotonDe`: siguen 2 botones sin el borde | COD-009, COD-024 | ↓ empeora |

## 4. Métricas

Cada métrica lleva su comando, para repetirla y comparar. «Anterior» sale de la revisión anterior.

| Métrica | Valor | Anterior | Comando | Umbral |
| --- | --- | --- | --- | --- |
| Líneas de `src/` (sin generados) | 30.398 (93 ficheros); sin `src/textos/`, 25.990 | 22.285 (78) | `find src -type f \( -name "*.ts" -o -name "*.tsx" \) ! -name marcadoresSpot.ts \| xargs wc -l \| tail -1` | — |
| Ficheros de más de 400 líneas | 24 (7 son diccionarios de `src/textos/`) | 19 | `… \| xargs wc -l \| awk '$2!="total" && $1>400'` | 0 |
| Ficheros de más de 800 líneas | 10 | 7 | `… \| xargs wc -l \| awk '$2!="total" && $1>800' \| wc -l` | 0 |
| Fichero más grande | `src/app/index.tsx` (4.785 líneas) | `src/app/index.tsx` (3.752) | `… \| xargs wc -l \| sort -rn \| head -2` | ≤ 800 |
| Componente con más `useState` | `src/app/index.tsx`, `PantallaMapa` (43) | 36 | `grep -c "useState[<(]" <fichero>` en cada fichero de `src/app` y `src/componentes` | ≤ 10 |
| Componente con más `useEffect` | `src/app/index.tsx`, `PantallaMapa` (16, más 4 `useFocusEffect`) | 11, más 4 | `grep -cF "useEffect(" <fichero>` · `grep -cF "useFocusEffect(" <fichero>` | ≤ 5 |
| `any` / `as` / `!` / `@ts-ignore` / `eslint-disable` | 0 / 28 / 8 / 0 / 9 (los 9 con su motivo; uno, `index.tsx:1`, apaga dos reglas en todo el fichero) | 0 / 23 / 8 / 0 / 6 | Script `ast.js tipos` (sección 11); `grep -rn "eslint-disable\|@ts-" src index.ts` | 0 sin justificar |
| `catch` vacíos o que solo registran | 31: 9 bloques vacíos, 9 `.catch(() => {})` y 13 que solo registran. Además, 56 `.catch(() => undefined\|null\|false\|[])` | 28 (y 35) | Script `ast.js catch` (sección 11) | 0 |
| Módulos con prueba / módulos por capa | dominio 20/20 · casos de uso 0/5 · adaptadores 0/8 | 14/14 · 0/4 · 0/7 | `grep -hoE "from '\.\./src/[^']+'" tests/*.ts \| sort \| uniq -c` | dominio 100 % |
| Pruebas (`npm test`) | 360 pasan, 0 fallan (92 suites) | 217 pasan, 0 fallan (68) | `npm test` | 0 fallan |
| `npx tsc --noEmit` | sin errores | sin errores | `npx tsc --noEmit` | 0 |
| `npx expo lint` | 0 errores, 0 avisos (sin las directivas en línea: 16 errores y 7 avisos, 19 de ellos en `index.tsx`) | 0 errores, 0 avisos | `CI=1 npx expo lint` · `npx eslint --no-inline-config src` | 0 errores |

Ficheros de más de 400 líneas, de mayor a menor:

| Fichero | Líneas | Anterior | Capa |
| --- | --- | --- | --- |
| `src/app/index.tsx` | 4.785 | 3.752 | Pantalla |
| `src/componentes/Tutorial.tsx` | 1.470 | — (nuevo) | Componente |
| `src/app/spot/editar.tsx` | 1.140 | 1.013 | Pantalla |
| `src/db.ts` | 1.117 | 1.065 | Adaptador |
| `src/componentes/Localizadores.tsx` | 1.096 | 1.096 | Componente |
| `src/componentes/Cerca.tsx` | 1.068 | 1.049 | Componente |
| `src/componentes/Inicio.tsx` | 967 | 957 | Componente |
| `src/cerca.ts` | 933 | 933 | Dominio |
| `src/componentes/Visor.tsx` | 898 | 360 | Componente |
| `src/componentes/SpotCam.tsx` | 857 | — (nuevo) | Componente |
| `src/diario.ts` | 764 | 685 | Caso de uso |
| `src/tutorial.ts` | 744 | — (nuevo) | Dominio |
| `src/app/spot/[id].tsx` | 670 | 654 | Pantalla |
| `src/textos/es.ts` | 667 | 487 | Sin capa (textos) |
| `src/textos/pl.ts` | 623 | 455 | Sin capa (textos) |
| `src/textos/fr.ts` | 623 | 457 | Sin capa (textos) |
| `src/textos/de.ts` | 620 | 454 | Sin capa (textos) |
| `src/textos/nb.ts` | 607 | 444 | Sin capa (textos) |
| `src/textos/en.ts` | 607 | 444 | Sin capa (textos) |
| `src/textos/da.ts` | 607 | 444 | Sin capa (textos) |
| `src/sigueme.ts` | 535 | 454 | Dominio |
| `src/alrededor.ts` | 506 | 506 | Caso de uso |
| `src/componentes/LineaTemporal.tsx` | 450 | 450 | Componente |
| `src/pdfRuta.ts` | 421 | — (nuevo) | Dominio |

Aparte, generados: `src/iconosPdf.ts` (30 líneas, 123 KB de PNG en base64), `src/logoDaspot.ts` (13,9 KB) y `src/marcadoresSpot.ts` (144 `require`; `assets/marcadores` tiene 165 ficheros).

## 5. Hallazgos

Del más grave al menos. ID `COD-NNN`, incremental entre revisiones; un hallazgo que sigue abierto conserva su ID. Aquí van los abiertos (nuevos, que siguen o que empeoran); los corregidos solo aparecen en la sección 6.

### COD-001 · El caso de uso central sigue hablando con el GPS y con SQLite, y ahora recibe el tipo de Expo desde la UI

- **Gravedad:** Crítico
- **Principio:** DIP (SRP)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20). Mejora en parte: la cámara salió en `ae5e0de`.
- **Relacionado:** `ARQ-001`, `ARQ-004`
- **Dónde:** `src/diario.ts:2-3` (imports), `:5` (`db`), `:44` (`externos`), `:45` (`galeria`), `:47` (`seguimiento`); `:101` (`permitirUbicacionParaCaptura`), `:109` (`posicionParaCaptura`), `:126-131` (`guardarCaptura`), `:306` (`empezarSigueme`), `:625-700` (posición), `:707-760` (geocodificador). En la UI: `src/app/index.tsx:43`, `:617` y `:1744`; `src/componentes/SpotCam.tsx:27`.
- **Qué falla:** `diario.ts`, del que dependen 13 módulos, importa `expo-location` y cuatro adaptadores, y contiene él mismo el adaptador de la ubicación y el del geocodificador. La cámara ya no está, pero su sustituta deja pasar el tipo de Expo por la frontera: la SpotCam (UI) recibe un `Promise<Location.LocationObject | null>` del caso de uso y se lo devuelve a `guardarCaptura`.
- **Evidencia:**
  ```ts
  // src/diario.ts:109 y :126-131
  export async function posicionParaCaptura(): Promise<Location.LocationObject | null> {
  export async function guardarCaptura(
    db: SQLiteDatabase, captura: Captura, spotDestino: …,
    posicion: Promise<Location.LocationObject | null>, enElAlbum?: …)
  // src/componentes/SpotCam.tsx:27
  import type * as Location from 'expo-location';
  ```
  `grep -c "Location\." src/diario.ts` da 24 (antes 20); `grep -c "db: SQLiteDatabase" src/diario.ts`, 23 (antes 21). `ImagePicker.` y `react-native`: 0 (antes 2 y 1). ADR-0113 (`docs/adr/0113-…md:51`) deja escrito que «sacarla es la etapa 2 de la revisión de código n.º 2 (COD-001)»; no hay commit de esa etapa.
- **Por qué importa:** el PRD (`docs/prd.md:250`) promete «cambiar la librería de la SpotCam» y probar «con adaptadores falsos»; hoy cambiar de librería de ubicación obliga a tocar el caso de uso, la pantalla del mapa y la SpotCam (el tipo cruza las tres), y `guardarCaptura`, la función que más cambió en el rango, no se puede cargar con `node --test` porque `diario.ts` importa `expo-location`.
- **Arreglo propuesto:**
  1. `src/ubicacion.ts` (adaptador): permiso, posición, última conocida, posición en dos pasos y geocodificador, con `conLimite`; devuelve `Coordenadas` y `{ coordenadas, precisionM }` del dominio.
  2. `posicionParaCaptura` y `guardarCaptura` con un tipo del dominio (`PosicionCaptura`), no con `LocationObject`; quitar `import type * as Location` de `SpotCam.tsx` e `index.tsx`.
  3. `type Dependencias = { repositorio, galeria, ubicacion, grabacion }` recibido por los casos de uso; se monta en `_layout.tsx` y en `tareas.ts`.
  4. Probar `guardarCaptura`, `reasignarPorGps` y `cerrarSigueme` con falsos (COD-007).
- **Superficie del cambio:** `diario.ts`, 1 fichero nuevo, `_layout.tsx`, `tareas.ts`, `index.tsx`, `SpotCam.tsx` y `editar.tsx`. Riesgo medio.

### COD-002 · `PantallaMapa`: un componente de unas 3.610 líneas con 43 estados

- **Gravedad:** Alto
- **Principio:** SRP (React)
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-002`, `COD-026`, `COD-027`, `COD-029`
- **Dónde:** `src/app/index.tsx:369-3981` (lógica `:369-2730`, JSX `:2731-3981`); funciones puras de primer nivel en `:257-354`; `CabeceraFicha` y `CuerpoFicha` en `:3982-4098`.
- **Qué falla:** un solo componente lee la base de datos y los permisos; lleva el panel, las fichas, el visor, Cerca, los localizadores, «Sígueme», la SpotCam y su guardado, el aviso «Fuera de ubicación», el tutorial (62 referencias), la pantalla despejada y los menús; encuadra la cámara; y pinta 19 capas.
- **Evidencia:** 43 `useState` (antes 36), 16 `useEffect` (11), 4 `useFocusEffect`, 18 `useRef` (15), 10 `useCallback`, 10 `useMemo`; 72 funciones o callbacks de primer nivel; 19 `<Layer` y 9 `<GeoJSONSource` (bucle `grep -c` de la sección 11). Fan-out 46 (antes 38). 31 commits en total, 16 de los 21 del rango que tocan `src/` (`git log --oneline d7dfa9f..HEAD --no-merges -- src/app/index.tsx \| wc -l`).
- **Por qué importa:** SpotCam (ADR-0113), PDF, tutorial (ADR-0124, 0140, 0148), pantalla despejada (0127-0139), chinchetas (0143, 0145), «Fuera de ubicación» (0149) y visor (0151) entraron todos aquí. Para meterlos se apagó el lint de React en el fichero (COD-027). La publicación (RF-12) y la fase 2 de la SpotCam (volumen y pantalla de bloqueo) caerán en el mismo sitio, sin pruebas de pantalla (ADR-0021).
- **Arreglo propuesto:**
  1. Hooks por responsabilidad: `useDatosMapa` (con la fuente única de COD-006), `useCapturaMapa` (SpotCam y `guardarDeSpotCam`, `:1744`), `useEncuadre`, `usePantallaDespejada` y `useMenusMapa` (un `menuAbierto: 'tema' | 'idioma' | 'seguimiento' | 'localizadores' | null`).
  2. Capas en componentes (`CapasSpots`, `CapasGlobal`, `CapasRecorridos`, `CapasSinSenal`).
  3. Funciones puras de `:257-354` al dominio (COD-011).
  4. Antes, que el usuario decida qué hacer con la ficha antigua (COD-026).
- **Superficie del cambio:** `index.tsx` y 6 o 7 ficheros nuevos. Riesgo alto, por pasos y probando en el móvil cada uno.

### COD-003 · Casos de uso y acceso a datos dentro de componentes

- **Gravedad:** Alto
- **Principio:** SRP (Pruebas y testabilidad)
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-002`, `COD-016`, `COD-030`
- **Dónde:**
  - `src/componentes/EnMarcha.tsx:101-105`: reanudar la grabación (`grabando()` de `seguimiento.ts` en `:105`; `faltaNotificacionGrabacion()` de `notificaciones.ts`, importada en `EnMarcha.tsx:16` y llamada en `:88`);
  - `src/componentes/Localizadores.tsx:57-266`: almacén de módulo y refresco de `traccar.ts`;
  - `src/componentes/Cerca.tsx:99-340` (`useCerca`) e `src/componentes/Inicio.tsx:41-256` (`useInicio`);
  - `src/app/index.tsx:610-630` (`cargar()`: consultas, el permiso de ubicación con `Location.getForegroundPermissionsAsync()` en `:617` y la recolocación);
  - nuevos en el rango: `SpotCam.tsx:145-148` y `:332` (lee y guarda `spotcam_silencio` con `leerAjusteAlMomento`/`guardarAjuste` de `db.ts`); `Tutorial.tsx:4` y `:33` (lee y guarda las partes vistas); `PermisoGaleria.tsx:37` y `:89` (la bienvenida vista);
  - ajustes también en `Aspecto.tsx`, `Idioma.tsx`, `TemaMapa.tsx` y `avisosMarcha.ts`.
- **Qué falla:** reglas del PRD (reanudar «Sígueme», refrescar localizadores, el tutorial visto una vez, el silencio de la SpotCam) viven en componentes que Node no puede cargar, y la UI llama a `db.ts` directamente.
- **Evidencia:** la UI hace 30 imports de adaptadores (antes 26) y 20 de casos de uso (16) (script `grafo.js matriz`); `SpotCam.tsx:30`: `import { guardarAjuste, leerAjusteAlMomento } from '../db';`. ADR-0113 (`:50`) dice que la SpotCam «no toca la base de datos».
- **Por qué importa:** cambiar de proveedor de localizadores, la copia de seguridad (T28) o publicar obliga a tocar componentes; cada componente nuevo del rango (SpotCam, Tutorial, Bienvenida) repitió el patrón en vez de pasar por un caso de uso.
- **Arreglo propuesto:** `reanudarSigueme(deps)` en `diario.ts`; un caso de uso de localizadores con `traccar` como dependencia; `src/ajustes.ts` (COD-016) con `leerSilencio`/`guardarSilencio`, `partesVistas`…; `useCerca`, `useInicio`, `useLocalizadores` y `ProveedorTutorial` como adaptadores finos de React.
- **Superficie del cambio:** 9 componentes, `diario.ts` y 2 casos de uso nuevos. Riesgo medio.

### COD-004 · Las entidades viven en `db.ts`, `Spot` admite estados imposibles y el dominio inventa los suyos

- **Gravedad:** Alto
- **Principio:** Tipos (DIP, LSP)
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-003`
- **Dónde:** `src/db.ts:15-49` (`Spot`), `:51` (`Recorrido`), `:74` (`ResumenSpot`), `:97` (`Medio`), `:107` (`PuntoMapa`) y 7 tipos más; `src/galeria.ts:7` (`ItemGaleria`). Tipos estructurales del dominio que repiten la forma: `src/chinchetas.ts` (`SpotDelMapa`, `FotoDelMapa`), `src/iconosDeTipo.ts` (`dibujoDeChincheta`), `src/pdfRuta.ts:230` y `:236` (`actividad: string | null | undefined`). El caso de uso nuevo `src/rutaEnPdf.ts:9` importa `Medio` y `Spot` de `db.ts`.
- **Qué falla:** el dominio no tiene entidad Spot ni Medio. `Spot` es un registro plano que pasa de 9 a 10 campos opcionales (`trazadoSinSenal`, ADR-0107) y no distingue spot de ruta; cada módulo nuevo del dominio define su propia forma parcial.
- **Evidencia:**
  ```ts
  // src/db.ts:15-49
  export type Spot = {
    tipo: TipoSpot; radioM: number;
    actividad?: Actividad | TipoRuta | null;   // de una ruta, su tipo; de Cerca, su actividad
    trazadoSinSenal?: Linea[] | null;          // nuevo en el rango, solo rutas
    precisionLinea?: PrecisionLinea | null;    // solo rutas
    categoria?: CategoriaSpot | null;          // solo spots
    …
  };
  ```
  `awk '/^export type Spot = \{/,/^\};/' src/db.ts | grep -c "?:"` da 10.
- **Por qué importa:** la publicación y la copia de seguridad tendrán que importar el adaptador SQLite para conocer un Spot; cada función nueva del dominio sobre spots (ya van 3 en el rango: chinchetas, PDF e iconos) inventa su tipo; el tipo no impide una ruta con categoría ni un spot con tramos sin señal.
- **Arreglo propuesto:** `src/spots.ts` en el dominio con `type Spot = SpotConRadio | Ruta` (la ruta con `tipoRuta`, `trazado`, `trazadoSinSenal`, `precisionLinea`; el spot con `radioM` y `categoria`); mover allí `Medio`, `Recorrido` e `ItemGaleria`; `db.ts` traduce cada fila (`aSpot`); `chinchetas.ts`, `pdfRuta.ts` e `iconosDeTipo.ts` reciben `Spot`.
- **Superficie del cambio:** `db.ts`, `galeria.ts`, `diario.ts`, `rutaEnPdf.ts`, 4 ficheros del dominio, 3 pantallas y 7 componentes. Riesgo medio (`tsc` guía).

### COD-005 · Spot, ruta y Global se distinguen con ramas repartidas por 15 ficheros

- **Gravedad:** Alto
- **Principio:** LSP (OCP)
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-004`
- **Dónde:** 52 comprobaciones `tipo === 'ruta'|'spot'` en 15 ficheros (antes 13): `index.tsx` 23, `Inicio.tsx` 7, `[id].tsx` 6, `diario.ts` 3, `confirmarQuitarDelSpot.ts` 2, `alrededor.ts` 2, y una en `rutaEnPdf.ts`, `notificaciones.ts`, `iconosDeTipo.ts`, `db.ts`, `Visor.tsx`, `FueraDeUbicacion.tsx`, `ControlMarcha.tsx`, `Cerca.tsx` y `editar.tsx`. Global: 22 comparaciones `=== 'global'` en 4 ficheros (antes 13) y 5 representaciones.
- **Qué falla:** el PRD dice que «Global es un spot más», pero cada pantalla pregunta qué es antes de usarlo, y el rango añadió dos formas nuevas de Global.
- **Evidencia:**
  ```ts
  // src/app/index.tsx:448
  const idDespejado = ficha ? (ficha.tipo === 'spot' ? ficha.spot.id : null) : typeof activo === 'number' ? activo : null;
  // src/app/index.tsx:1755 (Global como undefined al guardar)
  const resultado = await guardarCaptura(db, captura, en === 'global' ? undefined : en, posicion, …
  ```
  Formas de Global: `null` (`[id].tsx:55`), `'global'` (`index.tsx:419`, `:426`, `:1676`), `{ tipo: 'global' }` (`:274`), `ResumenSpot | 'global'` (`:2312`) y `undefined` (`:1755`). Comandos en la sección 11.
- **Por qué importa:** un comportamiento nuevo por tipo (evento frente a lugar, publicar una ruta frente a un spot) exige recorrer 15 ficheros; las dos formas nuevas de Global las tiene que traducir quien llama.
- **Arreglo propuesto:** con la unión de COD-004, funciones del dominio `zonaDe`, `encuadreDe`, `chinchetaDe` y `nombreDelTipo`; una sola `Seleccion = { tipo: 'global' } | { tipo: 'spot'; id }` en `index.tsx`, `[id].tsx`, `parametrosMapa.ts` y `guardarCaptura`.
- **Superficie del cambio:** 1 fichero del dominio, `diario.ts`, `index.tsx`, `Inicio.tsx`, `[id].tsx`, `Visor.tsx` y `FueraDeUbicacion.tsx`. Riesgo medio.

### COD-006 · Los spots se leen y se guardan en dos sitios, y ya hacen falta tres mecanismos para sincronizarlos

- **Gravedad:** Alto
- **Principio:** React (KISS, DRY)
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-002`, `COD-026`
- **Dónde:** `src/app/index.tsx:401` (`spots`) y `:614` (`listarSpots` en `cargar`); `src/componentes/Inicio.tsx:43` y `:51`. Lecturas sueltas: `index.tsx:1161` y `:1630`. Mecanismos: `lecturaMapa` (`:552`, `:612`, `:621`), `releidas` (`:683-696`), `relecturasSinChinchetas` (`:838-862`) y `refrescar` (`:659-662`, 12 llamadas).
- **Qué falla:** el panel (`useInicio`) y el mapa (`PantallaMapa`) guardan cada uno su copia. Para que no se desfasen, `refrescar` lee las dos a la vez, y el rango añadió dos reintentos con temporizador (P35, P36): si la lectura no trae las chinchetas, se vuelve a leer hasta `RELECTURAS_MAXIMAS = 3` veces (`:185`).
- **Evidencia:**
  ```ts
  // src/app/index.tsx:659-662
  const refrescar = useCallback(() => {
    setRefrescoPaseo((r) => r + 1);
    return Promise.all([cargar(), recargarInicio()]);
  }, [cargar, recargarInicio]);
  // :1628 «También las cifras de su tarjeta en el panel (P36)»
  ```
  `grep -c "refrescar()" src/app/index.tsx` da 12. ADR-0143 nace de P35 («no se encontró la causa»).
- **Por qué importa:** cada acción nueva que cambie spots (publicar, retirar) tiene que acordarse de `refrescar`; los fallos P28, P29, P35 y P36 son de esta sincronía, y el vigilante con reintentos tapa el síntoma sin quitar la causa.
- **Arreglo propuesto:** una sola fuente (`ProveedorSpots` con `useSyncExternalStore`, como `Localizadores.tsx`) que lea una vez y exponga `recargar()`; que `useInicio` y `PantallaMapa` lean de ahí; quitar `lecturaMapa`, `releidas`, `relecturasSinChinchetas` y las lecturas de `:1161` y `:1630`.
- **Superficie del cambio:** `Inicio.tsx`, `index.tsx`, `gestion.tsx` y `_layout.tsx`. Riesgo medio.

### COD-007 · Ningún caso de uso ni adaptador tiene pruebas

- **Gravedad:** Alto
- **Principio:** Pruebas y testabilidad
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-001`, `ARQ-001`
- **Dónde:** `tests/`: 20 ficheros de módulos del dominio más `prd.test.ts` (que comprueba el PRD, no código). Sin prueba: `diario.ts`, `importar.ts`, `alrededor.ts`, `rutaEnPdf.ts` (nuevo), `db.ts`, `galeria.ts`, `externos.ts`, `traccar.ts`, `seguimiento.ts`, `notificaciones.ts` y `pdf.ts` (nuevo).
- **Qué falla:** las reglas que más cambian siguen sin prueba: `guardarCaptura` (`diario.ts:126`, reescrita con la SpotCam), `recibirPosiciones` (`:486`), `reasignarPorGps` (`:561`), `situarConLoGrabado` (`:512`), el cálculo diferido de los tramos sin señal (`:447`), la migración a la versión 13 (`db.ts:280`) y `crearPdfDeSpot` (`rutaEnPdf.ts:156`).
- **Evidencia:** `grep -hoE "from '\.\./src/[^']+'" tests/*.ts | sort -u` da 20 módulos, todos del dominio. Las 143 pruebas nuevas del rango son de `chinchetas`, `pdfRuta`, `tutorial`, `visor` y las que ya existían.
- **Por qué importa:** la migración 13 y el cálculo de los tramos sin señal tocan datos del usuario y solo se comprueban a mano; el PRD (`docs/prd.md:250`) promete pruebas con adaptadores falsos y no hay ninguno.
- **Arreglo propuesto:** tras COD-001, `tests/diario.test.ts` con repositorio, galería y ubicación falsos; para `db.ts`, pruebas con `node:sqlite` detrás del mismo puerto, al menos `migrar`, `eliminarSpot` y `listarSpots`; para `rutaEnPdf.ts`, con `pdf` falso.
- **Superficie del cambio:** `tests/` y el puerto de COD-001. Riesgo bajo.

### COD-029 · El tutorial está tejido en las pantallas: cada botón nuevo arrastra al tutorial y a `index.tsx`

- **Gravedad:** Alto
- **Principio:** Cohesión y acoplamiento (OCP, ISP)
- **Estado:** Nuevo
- **Relacionado:** `COD-002`, `ARQ-012`
- **Dónde:** `src/tutorial.ts:17-79` (`IdObjetivo`: 54 identificadores de piezas de la interfaz en el dominio) y `:333-335` (claves de ajustes); `src/componentes/Tutorial.tsx:121-173` (API de 27 miembros), `:208-553` (`ProveedorTutorial`, 11 `useRef`), `:797-1292` (`Foco`, 8 `useState`, 10 `useEffect`); referencias al tutorial por fichero: `index.tsx` 62, `editar.tsx` 13, `Cerca.tsx` 10, `Inicio.tsx` 8, `acerca.tsx` 8, `PanelMapa.tsx` 7, `SeguimientoGps.tsx` 4, `CabeceraPantalla.tsx` 4, `TemaMapa.tsx` 3.
- **Qué falla:** el tutorial no se apoya en las pantallas, las atraviesa: cada botón que explica lleva su `ref` (`objetivo(id)`) y su `avisar(evento)` dentro del componente de la pantalla, y el dominio enumera los nombres de esos botones. ADR-0124 (`docs/adr/0124-…md:62`) lo hace regla: «un botón nuevo en la pantalla principal debería entrar en el tutorial».
- **Evidencia:** `grep -c "avisar(" src/app/index.tsx` da 20 (26 en todos los `.tsx`). Los 6 commits del rango que tocan el tutorial tocan también `index.tsx`, y 6 de los 16 commits de `index.tsx` son del tutorial (`git log d7dfa9f..HEAD --no-merges --format=%h -- src/tutorial.ts src/componentes/Tutorial.tsx` cruzado con `-- src/app/index.tsx`).
  ```ts
  // src/componentes/Tutorial.tsx:121-125
  type Api = {
    objetivo: (id: IdObjetivo) => (nodo: HostInstance | null) => void;
    nodoDe: (id: IdObjetivo) => HostInstance | undefined;
    avisar: (evento: Evento) => void;
  ```
- **Por qué importa:** cambiar, mover o quitar un botón del mapa obliga a tocar el componente, `tutorial.ts` (su `IdObjetivo` y su paso), los 7 diccionarios y, si se mueve de pantalla, `Tutorial.tsx`; un botón olvidado no rompe nada visible y deja un paso que no avanza. Es lo que más arrastra `index.tsx` después de los datos.
- **Arreglo propuesto:**
  1. Un componente envoltorio `<Iluminable id="…">` que ponga la `ref` y llame a `avisar` en `onPress`, para que la pantalla no conozca la API del tutorial.
  2. Partir la API en `useObjetivoTutorial(id)` (lo que necesita un botón) y `useControlTutorial()` (lo que necesita la capa), en vez de un objeto de 27 miembros.
  3. Sacar de `tutorial.ts` las claves de ajustes (a `src/ajustes.ts`, COD-016) y dejar en el dominio solo los pasos y su avance.
- **Superficie del cambio:** `Tutorial.tsx`, `tutorial.ts` y los 9 ficheros que lo usan. Riesgo medio (los pasos tienen pruebas en `tests/tutorial.test.ts`).

### COD-008 · Errores tragados y mensajes de error crudos ante el usuario

- **Gravedad:** Medio
- **Principio:** Errores
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-015`
- **Dónde:** bloques `catch {}` vacíos en `cerca.ts:234`, `Aspecto.tsx:27` y `:48`, `avisosSigueme.ts:49`, `Idioma.tsx:44`, `diario.ts:680`, `externos.ts:186`, `notificaciones.ts:107` y `pdf.ts:92` (nuevo). `.catch(() => {})` en `avisosSigueme.ts:53`, `ControlMarcha.tsx:46`, `:147`, `:150`, `:153`, `EnMarcha.tsx:197`, `diario.ts:551`, `notificaciones.ts:62` y `:168`. `mostrar(mensaje(e), true)` en 45 sitios (`index.tsx` 18, `Inicio.tsx` 5, `[id].tsx` 5, `editar.tsx` 4, `SelectorGaleria.tsx` 3, `SpotCam.tsx` 2, `PermisoGaleria.tsx` 2, `Localizadores.tsx` 2, `Cerca.tsx` 2, `ImportacionGaleria.tsx` 1, `ControlMarcha.tsx` 1).
- **Qué falla:** de 168 tratamientos de error, 87 se tragan el error (9 bloques vacíos, 9 `.catch(() => {})`, 13 que solo registran y 56 que devuelven un valor por defecto sin avisar); `mensaje(e)` (`errores.ts:1-3`) enseña `e.message` de SQLite, MapLibre, `fetch` o CameraX sin `textos()`.
- **Evidencia:**
  ```ts
  // src/errores.ts:1-3
  export function mensaje(e: unknown) {
    return e instanceof Error ? e.message : String(e);
  }
  // src/componentes/SpotCam.tsx:332 (el ajuste se pierde sin aviso)
  guardarAjuste(db, AJUSTE_SILENCIO, nuevo ? '1' : '0').catch(() => undefined);
  ```
  `grep -rn "mensaje(" src | grep -v "^src/errores.ts" | wc -l` da 45 (antes 41). Script `ast.js catch`: 56 `.catch(() => valor)` (antes 35).
- **Por qué importa:** un fallo de la cámara o del PDF sale en inglés en cualquiera de los 7 idiomas, contra ADR-0081 y «textos sin jerga»; si falla guardar el silencio, la bienvenida vista (`PermisoGaleria.tsx:89`) o un ajuste, el usuario no se entera y lo vuelve a ver.
- **Arreglo propuesto:** `ErrorDeDaSpot` con la clave de su texto; `mensaje(e)` devuelve `textos().errores.inesperado` para lo demás y lo registra; revisar los 9 `.catch(() => {})` y los guardados de ajustes (el texto nuevo es diseño: preguntar, H1).
- **Superficie del cambio:** `errores.ts`, `textos/*.ts` y unos 15 sitios. Riesgo bajo.

### COD-009 · 87 colores fijos en 16 ficheros de pantallas y componentes

- **Gravedad:** Medio
- **Principio:** Convenciones del proyecto
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-008`
- **Dónde:** `SpotCam.tsx` 20 (nuevo; `FONDO_CONTROL = 'rgba(0,0,0,0.55)'`), `Visor.tsx` 14, `index.tsx` 12, `SelectorGaleria.tsx` 8, `[id].tsx` 7, `LineaTemporal.tsx` 5, `Inicio.tsx` 5, `Cerca.tsx` 3, `editar.tsx` 3, `PanelMapa.tsx` 2, `Localizadores.tsx` 2, `CreditoFoto.tsx` 2, `PistaMapa.tsx` 1, `AvisoOsm.tsx` 1, `Aviso.tsx` 1 y `gestion.tsx` 1.
- **Qué falla:** ADR-0093 y `CLAUDE.md` piden que cada color salga de `Colores`; el componente más nuevo, la SpotCam, es el que más fijos tiene.
- **Evidencia:** `grep -rnE "['\"\`]#[0-9a-fA-F]{3,8}['\"\`]|rgba?\(" src/app src/componentes | wc -l` da 87 (antes 69); `grep -rcE … | grep -v ":0$"` da los 16 ficheros.
- **Por qué importa:** retocar el modo oscuro o un tema nuevo deja estos 87 sitios sin cambiar; la SpotCam, que va sobre la imagen de la cámara, repite a mano el fondo semitransparente que ADR-0028 pide para los iconos sobre una imagen.
- **Arreglo propuesto:** claves nuevas en `Colores` (`textoSobreFoto`, `fondoSobreFoto`, `fondoControlCamara`, `sombra`); para el mapa, `COLORES_CLARO.blanco`. Unificar variantes es diseño: preguntar antes (H1).
- **Superficie del cambio:** `aspecto.ts` y 16 ficheros. Riesgo bajo.

### COD-010 · Cálculos y reglas repetidos

- **Gravedad:** Medio
- **Principio:** DRY
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-011`, `COD-028`
- **Dónde:** `METROS_POR_GRADO = 111_320` en `asignacion.ts:55`, `cerca.ts:79`, `index.tsx:175` y `Cerca.tsx:45`; la foto de fuera como `externa: {…}` en `index.tsx:339`, `db.ts:812` y `db.ts:867`; dos formateadores de distancia (`cerca.ts:926` `textoDistancia` y `sigueme.ts:478` `textoKm`, este último usado ahora también por el PDF, `rutaEnPdf.ts:25`); dos temporizadores de plazo (`pdf.ts:25` `conPlazo` y `diario.ts:758` `conLimite`); la unidad «m» escrita a mano en `editar.tsx:583` y `:597`; visitas y portada en SQL y en la UI (`db.ts` frente a `[id].tsx`); conversiones `{latitude, longitude}` en `diario.ts` (6) e `importar.ts:36-37`.
- **Qué falla:** cada regla está en dos sitios; el rango añadió un segundo temporizador de plazo en vez de mover el que había.
- **Evidencia:** `grep -rnE "111[_]?320" src | wc -l` da 4; `grep -rn "externa: { fuente" src | wc -l` da 3; `grep -n "function conPlazo\|function conLimite" src/pdf.ts src/diario.ts`.
- **Por qué importa:** cambiar el formato de las distancias o la espera máxima de un servicio obliga a cambiar dos funciones sin una prueba que las una.
- **Arreglo propuesto:** constante y `cajaDe(puntos)` en `asignacion.ts`; `fotoExternaComoMedio` en el dominio; un formateador de distancia; un `conPlazo` en un módulo compartido (sin Expo); la unidad en `textos`.
- **Superficie del cambio:** 10 ficheros. Riesgo bajo.

### COD-011 · Lógica pura atrapada en ficheros `.tsx` que no se pueden probar con Node

- **Gravedad:** Medio
- **Principio:** Pruebas y testabilidad (SRP)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-002`, `COD-010`
- **Dónde:** `index.tsx:257-354` (`lineaEnMapa` y `propiedadesSinSenal`, nuevas; `margenesDeSpot`, `esquinasDeTrazado`, `zonaDeOrigen`, `comoMedios`, `limites`, `mismosPuntos`); `Cerca.tsx:344-545` (`rectanguloDeZona`, `visiblesCerca`, `anclaDeElegido`, `zonaDelToque`); `Localizadores.tsx:271-307`; `Inicio.tsx:675-720` (`cifras`, `nombreDelTipo`, `cifrasGrabadas`, `portadaDelTrazado`); `tema.ts:72` (`zoomParaRadio`).
- **Qué falla:** son funciones puras en ficheros que importan React Native, MapLibre o `require` de PNG. El rango hizo bien lo contrario dos veces (`chinchetas.ts` y `visor.ts` al dominio, con pruebas), pero añadió dos más a `index.tsx`.
- **Evidencia:** `grep -rn "zonaDelToque\|zonaDeOrigen\|zoomParaRadio\|mismosPuntos\|propiedadesSinSenal" tests` no da nada.
- **Por qué importa:** el encuadre, el filtro de ADR-0102 y los tramos sin señal cambian a menudo y solo se prueban a mano.
- **Arreglo propuesto:** moverlas a `encuadre.ts`, `cerca.ts`, `sigueme.ts` o `localizadores.ts` (con `.ts` en sus imports) y probarlas.
- **Superficie del cambio:** 5 ficheros de UI, 4 del dominio y 4 de pruebas. Riesgo bajo.

### COD-012 · Cuatro mecanismos distintos de estado global, y más estado de módulo

- **Gravedad:** Medio
- **Principio:** Funciones puras e inmutabilidad (KISS)
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-015`
- **Dónde:** Context (`Aspecto.tsx`, `Idioma.tsx`, `EnMarcha.tsx`, `ImportacionGaleria.tsx` y, nuevo, `Tutorial.tsx` con 2 contextos); `useSyncExternalStore` con `let` de módulo (`Localizadores.tsx:57-77`, `SeguimientoGps.tsx:17`); `let` de caché o de paso (`TemaMapa.tsx:15`, `alrededor.ts:74` y `:271`, `notificaciones.ts:27` y `:29`, `navegacionMapa.ts:4` y, nuevos, `navegacionMapa.ts:8` e `index.tsx:245`); colas de módulo (`diario.ts:96` y `:98`, `crearCola()`); `globalThis` (`textos/index.ts:24`).
- **Qué falla:** cada función nueva elige su patrón. `index.tsx:245` (`let capturasPorGuardar = 0`) es estado de módulo dentro de una pantalla; `navegacionMapa.ts:8` (`recienCreado`) pasa un dato entre pantallas por una variable global.
- **Evidencia:** `grep -rnE "^let |^var " src | wc -l` da 13 (antes 11).
- **Por qué importa:** saber quién se entera de un cambio (P28, P29, P35) exige conocer 4 modelos; el estado de módulo no se vacía entre pruebas ni al desmontar la pantalla.
- **Arreglo propuesto:** un único `crearAlmacen<T>()` con `useSyncExternalStore`; Context solo para lo que dependa del árbol; `recienCreado` como parámetro de la navegación; un ADR que lo decida (ARQ-015).
- **Superficie del cambio:** 9 ficheros. Riesgo bajo.

### COD-013 · `cerca.ts` mezcla la geometría general con el formato de cuatro proveedores, y cada vez más módulos lo importan por la geometría

- **Gravedad:** Medio
- **Principio:** Cohesión y acoplamiento (SRP)
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-010`
- **Dónde:** `src/cerca.ts` (933 líneas): geometría (`Linea`, `simplificar` `:420`, `longitudDe` `:448`, `distanciaASegmento` `:468`, `cajaAlrededor` `:760`) junto a Overpass, Commons, Wikidata (`:537-666`) y Mapillary (`:769-815`). Lo importan por la geometría 7 ficheros (antes 4): `sigueme.ts:9`, `recorrido.ts`, `localizadores.ts`, `db.ts` y, nuevos, `chinchetas.ts:5`, `pdfRuta.ts:8` y `rutaEnPdf.ts:8`.
- **Qué falla:** los módulos nuevos del rango dependen del fichero que cambia con la API de Overpass o Mapillary para usar `type Linea`.
- **Evidencia:**
  ```ts
  // src/pdfRuta.ts:8 · src/chinchetas.ts:5
  import type { Linea } from './cerca.ts';
  import { type Linea } from './cerca.ts';
  ```
  Fan-in de `cerca.ts`: 15 (`grafo.js fan`).
- **Por qué importa:** cambiar de proveedor en Cerca toca el fichero del que dependen la línea de «Sígueme», las chinchetas y el PDF.
- **Arreglo propuesto:** `src/geometria.ts` (`Linea`, `simplificar`, `longitudDe`, `distanciaASegmento`, `puntoMasCercano`, `cajaAlrededor`) y el formato de cada proveedor fuera del dominio (ARQ-010).
- **Superficie del cambio:** 9 imports y 2 ficheros de pruebas. Riesgo bajo.

### COD-014 · `tema.ts` es un cajón de sastre del que dependen 35 ficheros, también un caso de uso

- **Gravedad:** Medio
- **Principio:** Cohesión y acoplamiento (SRP)
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-006`, `ARQ-007`, `COD-023`
- **Dónde:** `src/tema.ts:1-124`: reexportaciones de `aspecto` y `paleta` (`:6`, `:8`); `bordeBotonDe` (`:11`); registro de imágenes del mapa (`:18-51`, con `...CHINCHETAS_SPOT` de `marcadoresSpot.ts`, 144 `require`, más 21 propios); `marcadorDeSpot` (`:58`); `zoomParaRadio` (`:72`); `sombra` (`:82`); URLs de teselas (`:92`, `:100`). Importadores nuevos: `rutaEnPdf.ts:26` (caso de uso, por `TEMAS_MAPA`) y `Tutorial.tsx:34`.
- **Qué falla:** cinco razones de cambio sin relación en un fichero; el caso de uso del PDF carga el registro de 165 PNG para leer una URL de teselas.
- **Evidencia:** fan-in 35 (antes 29), 13 commits (`git log --oneline -- src/tema.ts | wc -l`); `grep -c "require(" src/tema.ts src/marcadoresSpot.ts` da 21 y 144.
- **Por qué importa:** pasar a MapTiler (PRD) se hace editando el fichero del borde de los botones; cada cambio de chinchetas toca un módulo del que dependen 35, entre ellos un caso de uso y la tarea sin pantalla.
- **Arreglo propuesto:** `src/componentes/estilos.ts` (`bordeBotonDe`, `sombra`); `src/marcadores.ts` (los `require` y `marcadorDeSpot`); `src/mapaBase.ts` (`TEMAS_MAPA`, `ESTILO_MAPA`); `zoomParaRadio` a `encuadre.ts`; quitar las reexportaciones.
- **Superficie del cambio:** unos 35 imports. Riesgo bajo.

### COD-015 · Editar: 18 estados de formulario y un efecto de carga sin cancelar

- **Gravedad:** Medio
- **Principio:** React
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-004`
- **Dónde:** `src/app/spot/editar.tsx:119-156` (18 `useState`, antes 17) y `:162-206` (efecto asíncrono).
- **Qué falla:** el formulario reparte un `Spot` en estados sueltos; el efecto hace `await obtenerSpot`, `await posicionActual` y `await ultimaPosicionConocida` y después `setNombre`… y `router.back()` sin comprobar si la pantalla sigue montada.
- **Evidencia:**
  ```ts
  // src/app/spot/editar.tsx:162-170
  useEffect(() => {
    (async () => {
      if (spotId !== null) {
        const spot = await obtenerSpot(db, spotId);
        if (spot?.fuente) {
          router.back();
          return;
  ```
  El efecto siguiente (`:208-224`) sí usa `vigente`.
- **Por qué importa:** si el usuario sale mientras espera al GPS (hasta un minuto, ADR-0078), `router.back()` vuelve una pantalla de más; cada campo nuevo de Spot añade un estado y dos líneas de copia (lo hizo ADR-0135 en el rango).
- **Arreglo propuesto:** `useReducer` con un `Borrador` (la unión de COD-004); bandera `vigente` en el efecto, como en `:212`.
- **Superficie del cambio:** `editar.tsx`. Riesgo bajo.

### COD-027 · El lint de React está apagado en todo `index.tsx` y esconde 15 errores

- **Gravedad:** Medio
- **Principio:** Tipos (React)
- **Estado:** Nuevo
- **Relacionado:** `COD-002`, `ARQ-011`, `ARQ-015`
- **Dónde:** `src/app/index.tsx:1-6`.
- **Qué falla:** una directiva de fichero entero apaga `react-hooks/preserve-manual-memoization` y `react-hooks/refs` en el fichero que más cambia. ADR-0021 decide «`expo lint` sin errores»; desactivar reglas para todo un fichero no lo decide ningún ADR, solo el problema resuelto P7.
- **Evidencia:**
  ```ts
  // src/app/index.tsx:1
  /* eslint-disable react-hooks/preserve-manual-memoization, react-hooks/refs --
     … estas dos reglas dan avisos de código antiguo que no cambian nada en la app (P7). */
  ```
  `npx eslint --no-inline-config src`: 23 problemas (16 errores y 7 avisos); 19 en `index.tsx` (9 de `preserve-manual-memoization`, 6 de `refs` y 4 de `exhaustive-deps`), y uno en `[id].tsx`, `Inicio.tsx`, `PanelMapa.tsx` (`refs`) y `SelectorGaleria.tsx`. La directiva entró con `ae5e0de` (2026-11-25).
- **Por qué importa:** `refs` avisa de leer una `ref` durante la pintada, el origen típico de pantallas que no se actualizan (P35 y P36 son de ese tipo); con la regla apagada, cada línea nueva de `PantallaMapa` (16 commits en el rango) entra sin esa comprobación, y `CI=1 npx expo lint` da 0 aunque haya 15 errores.
- **Arreglo propuesto:** quitar la directiva de fichero y poner `eslint-disable-next-line` con su motivo en cada uno de los 15 sitios (o arreglarlos); un ADR que amplíe ADR-0021 con cuándo se permite desactivar una regla.
- **Superficie del cambio:** `index.tsx`. Riesgo bajo.

### COD-028 · La prueba de las chinchetas prueba una función que la pantalla no usa

- **Gravedad:** Medio
- **Principio:** Pruebas y testabilidad (DRY)
- **Estado:** Nuevo
- **Relacionado:** `ARQ-016`, `COD-010`
- **Dónde:** `src/chinchetas.ts:105-115` (`chinchetasDelMapa`); `tests/chinchetas.test.ts`; `src/app/index.tsx:793-807` (`centros`) y `:2987` (`data={limpio ? SIN_DATOS : centros}`).
- **Qué falla:** ADR-0143 dice que «el mapa usa esas mismas funciones para sus capas»; la pantalla usa `spotsQueSeVen` y `fotosQueSeVen`, pero no `chinchetasDelMapa`, que es la que junta la posición de cada chincheta y la regla de un localizador elegido (`limpio`). La pantalla vuelve a escribir las dos cosas.
- **Evidencia:**
  ```ts
  // src/chinchetas.ts:105-110
  export function chinchetasDelMapa(spots: SpotDelMapa[], estado: EstadoDelMapa) {
    const chinchetas = new Map<number, Chincheta>();
    if (estado.limpio) { return chinchetas; }
  // src/app/index.tsx:798 y :2987
  geometry: { type: 'Point', coordinates: [s.longitud, s.latitud] },
  <GeoJSONSource id="centros" data={limpio ? SIN_DATOS : centros} onPress={abrirSpot}>
  ```
  `grep -rn "chinchetasDelMapa" src tests` solo da su definición y `tests/chinchetas.test.ts`. El comentario de `index.tsx:792` dice «En el dominio, con su prueba (ADR-0143)».
- **Por qué importa:** la prueba nació para P35 («verificar que se están pintando en el mapa»); si mañana la pantalla cambia `limpio` o la posición de `centros`, la prueba sigue en verde y el fallo vuelve sin aviso.
- **Arreglo propuesto:** que `centros` salga de `chinchetasDelMapa(spots, { idDespejado, idRutaEnMarcha, limpio })` (con las propiedades de color y marcador añadidas en la pantalla) y quitar `limpio ? SIN_DATOS :` de `centros`; o, si no se quiere, quitar de ADR-0143 la frase y de la prueba lo que la pantalla no usa.
- **Superficie del cambio:** `index.tsx` y `chinchetas.ts`. Riesgo bajo.

### COD-030 · La SpotCam junta cámara, permisos, ajustes, gestos, giro y vídeo en un componente

- **Gravedad:** Medio
- **Principio:** SRP (React)
- **Estado:** Nuevo
- **Relacionado:** `COD-003`, `COD-009`, `ARQ-004`
- **Dónde:** `src/componentes/SpotCam.tsx:124-642` (unas 520 líneas, 16 `useState`, 8 `useEffect`, 8 `useRef`); `:20-34` (imports de `expo-camera`, el tipo de `expo-location`, `expo-sqlite`, `db` y `diario`); `:145-148` y `:332` (ajuste `spotcam_silencio`); `:355` y `:377` (`mensaje(e)` con los errores de CameraX); 20 colores fijos.
- **Qué falla:** un componente hace a la vez de adaptador de la cámara (`CameraView`, permisos de cámara y micrófono, zoom, flash, grabación), de repositorio de su ajuste y de interfaz (gestos de pellizco, giro de los controles, temporizador). ADR-0113 la declara «pieza de interfaz» que «no toca la base de datos» (`:50`) y el PRD la dibuja como `CamaraPort` (`docs/prd.md:229`).
- **Evidencia:** `grep -c "useState[<(]" src/componentes/SpotCam.tsx` da 16 y `grep -cF "useEffect(" …`, 8; `sed -n 20,34p src/componentes/SpotCam.tsx`.
- **Por qué importa:** la fase 2 de la SpotCam (volumen y pantalla de bloqueo, `docs/prd.md:294`) y «cambiar la librería de la SpotCam» (`:250`) obligan a reescribir este componente entero, porque la librería no está detrás de nada; y nada de su lógica (zoom por pellizco, giro) se puede probar con Node.
- **Arreglo propuesto:**
  1. `useCamara()` como adaptador fino de `expo-camera` (permisos, `takePictureAsync`, `recordAsync`, zoom) con tipos propios.
  2. La lógica del pellizco y del giro de los controles a `visor.ts` o a un `spotcam.ts` del dominio (como hizo ADR-0151 con el visor).
  3. El silencio por un caso de uso de ajustes (COD-003, COD-016).
  4. Los colores a `Colores` (COD-009).
- **Superficie del cambio:** `SpotCam.tsx` y 2 o 3 ficheros nuevos. Riesgo medio (probar en el móvil).

### COD-016 · Claves de ajustes repartidas en 13 ficheros, también en el dominio, sin registro común

- **Gravedad:** Bajo
- **Principio:** DRY
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-003`
- **Dónde:** `alrededor.ts:67`, `Aspecto.tsx:18`, `Idioma.tsx:16`, `Localizadores.tsx:74`, `TemaMapa.tsx:13`, `diario.ts:338` y `:447`, `traccar.ts:41`, `avisosMarcha.ts:24-26` y, nuevas, `SpotCam.tsx:70`, `rutaEnPdf.ts:40` y `tutorial.ts:333-335` (dominio); `'importado_hasta'` a mano en `db.ts:770` e `importar.ts:25`.
- **Qué falla:** 16 claves (antes 9) en 13 ficheros; nada impide que dos coincidan ni dice cuáles hay; el dominio (`tutorial.ts`) conoce claves de la tabla `ajustes` de SQLite; y `AJUSTE_GIRO_LOGO`/`AJUSTE_GIRO_TIEMPO` (`SpotCam.tsx:64`, `:66`) usan el mismo prefijo sin ser ajustes.
- **Evidencia:** `grep -rnE "const (AJUSTE|CLAVE)[A-Z_]* = |'importado_hasta'" src` da 18 líneas (2 de ellas son los `AJUSTE_GIRO_*`), más las 2 claves de `avisosMarcha.ts:25-26`.
- **Por qué importa:** la copia de seguridad (T28) tiene que saber qué ajustes copiar; buscar «AJUSTE_» da falsos positivos.
- **Arreglo propuesto:** `src/ajustes.ts` con `const AJUSTES = {…} as const` y `leerAjuste(db, clave: keyof typeof AJUSTES)`; renombrar `AJUSTE_GIRO_*` a `DESPLAZAMIENTO_GIRO_*`.
- **Superficie del cambio:** 14 ficheros. Riesgo bajo.

### COD-017 · Efectos usados como eventos, con `exhaustive-deps` desactivado

- **Gravedad:** Bajo
- **Principio:** React
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-027`
- **Dónde:** `index.tsx:650`, `:957`, `:1537` y `:1891`; `[id].tsx:89`; `Inicio.tsx:73`; `SelectorGaleria.tsx:73`; y, de otra regla, `PanelMapa.tsx:202` (`react-hooks/refs`).
- **Qué falla:** 7 `exhaustive-deps` desactivados (antes 6) más uno de `refs`: en 4 casos `version` o `cambios` entran en las dependencias solo para disparar una recarga; en los de `index.tsx:957`, `:1537` y `:1891` el efecto reacciona a un cambio como si fuera un evento.
- **Evidencia:** `grep -rn "eslint-disable" src | wc -l` da 9 líneas (10 contando el comentario de `index.tsx:3`); los de línea llevan su motivo (en `index.tsx`, en la línea de antes).
- **Por qué importa:** el lint deja de vigilar esas listas; una dependencia real nueva no avisa.
- **Arreglo propuesto:** que el almacén de spots (COD-006) se suscriba a la importación; llamar al encuadre desde el manejador que cambia la zona o las fotos.
- **Superficie del cambio:** 5 ficheros. Riesgo bajo.

### COD-018 · `as` que esconden comprobaciones posibles

- **Gravedad:** Bajo
- **Principio:** Tipos
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-004`
- **Dónde:** siguen `IconoRuta.tsx:18` (`ICONOS_RUTA[tipo as TipoRuta]`, aunque existe `esTipoRuta`), `tema.ts:67` (clave construida con `as keyof typeof CHINCHETAS_SPOT`) y `notificaciones.ts:217`; nuevos `db.ts:358`, `:359`, `:957` y `:958` (`JSON.parse(...) as Linea[]`, también de `trazadoSinSenal`), `sigueme.ts:341` y `:342`, `alrededor.ts:126` y `:133`, `pdfRuta.ts:232` y `:238`, `Tutorial.tsx:1049`.
- **Qué falla:** 28 `as` (antes 23) y 8 `!`; al menos 9 se quitan con guardas que ya existen (`esTipoRuta`, `esCategoriaSpot`) o con una validación del JSON.
- **Evidencia:** script `ast.js tipos` (sección 11) lista los 28 `as`.
- **Por qué importa:** una chincheta sin generar o un JSON de trazado mal guardado no se ve y nada avisa; las líneas del trazado son datos del usuario.
- **Arreglo propuesto:** `esTipoRuta(tipo) ? ICONOS_RUTA[tipo] : null`; `marcadorDeSpot` con la cámara si `!(nombre in CHINCHETAS_SPOT)`; `esLineas(valor)` en el dominio para el JSON de `db.ts`.
- **Superficie del cambio:** 7 ficheros. Riesgo bajo.

### COD-019 · Nombres que no dicen su intención

- **Gravedad:** Bajo
- **Principio:** Nombres
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-004`, `COD-026`
- **Dónde:** `db.ts:28` (`actividad` guarda `TipoRuta` y `Actividad`); `comoMedios` en `index.tsx:332` y en `diario.ts:570` con significados distintos; `IconoRuta.tsx` exporta también `IconoCategoria`; nuevo: «ficha» con dos sentidos (la `ficha` antigua de `PantallaMapa`, `index.tsx:436`, y la pantalla `spot/[id].tsx`, a la que ADR-0144 llama «la ficha del spot o ruta»); `AJUSTE_GIRO_*` (`SpotCam.tsx:64`, `:66`).
- **Qué falla:** quien lee `ficha` en `index.tsx` piensa en la pantalla de ADR-0144 y es otra cosa que no se abre; quien lee `spot.actividad` tiene que saber, por ADR-0069, que en una ruta es su tipo.
- **Evidencia:** `grep -c "ficha" src/app/index.tsx` da 68; `grep -rn "esTipoRuta(.*actividad" src` da los sitios que reinterpretan `actividad`.
- **Por qué importa:** el error más probable es tratar la clase de Cerca como tipo de ruta, o tocar la `ficha` antigua creyendo que es la nueva.
- **Arreglo propuesto:** `tipoRuta` y `claseCerca` en la entidad de COD-004; `fichaAntigua` o quitarla (COD-026); `medioDeGaleria` y `medioDeFotoExterna`.
- **Superficie del cambio:** con COD-004 y COD-026. Riesgo bajo.

### COD-020 · Código sin uso y código de desarrollo en producción

- **Gravedad:** Bajo
- **Principio:** YAGNI
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-013`, `COD-028`
- **Dónde:** `alrededor.ts:317` (`precargaEnMarcha`, sin uso); 49 exportaciones solo usadas dentro de su fichero (antes 39); `chinchetasDelMapa` (solo la usa su prueba, COD-028); `Inicio.tsx:18` importa `asegurarRutaDePrueba` de `pruebas.ts`.
- **Qué falla:** la API pública crece más que su uso, y lo de desarrollo (ADR-0041) entra en producción, frenado solo por `__DEV__` (`Inicio.tsx:79`).
- **Evidencia:** script `exports.js` (sección 11): 1 sin uso y 49 solo dentro.
- **Por qué importa:** cada exportación de más es superficie que mantener al cambiar de adaptador.
- **Arreglo propuesto:** borrar `precargaEnMarcha`, quitar `export` donde solo se usa dentro y cargar `pruebas.ts` con `require` dentro de `if (__DEV__)`.
- **Superficie del cambio:** unos 12 ficheros. Riesgo bajo.

### COD-021 · Hooks que lo exponen todo

- **Gravedad:** Bajo
- **Principio:** ISP
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-002`, `COD-029`
- **Dónde:** `Cerca.tsx:321-340` (`useCerca`, 16 miembros, con `setKm`, `setFiltro` y `setElegido`); `Inicio.tsx:237-256` (`useInicio`, 13).
- **Qué falla:** `PantallaMapa` y `gestion.tsx` reciben todo y usan una parte; `useCerca` expone sus `set*`.
- **Evidencia:** `sed -n 321,340p src/componentes/Cerca.tsx`.
- **Por qué importa:** cualquier cambio interno de Cerca se ve desde `index.tsx`.
- **Arreglo propuesto:** `useCercaDatos` y `useCercaSeleccion`, sin `set*` públicos.
- **Superficie del cambio:** `Cerca.tsx` e `index.tsx`. Riesgo bajo.

### COD-022 · El adaptador de la galería deja pasar el tipo de la librería

- **Gravedad:** Bajo
- **Principio:** Ley de Demeter (DIP)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-010`, `COD-001`
- **Dónde:** `galeria.ts:69-80` (`leerUbicacion`) y `leerUbicaciones`; consumidores `diario.ts:581` e `importar.ts:36-37`.
- **Qué falla:** los casos de uso leen `latitude` y `longitude` del objeto de Expo y lo convierten ellos.
- **Evidencia:**
  ```ts
  // src/importar.ts:36-37
  latitud: ubicaciones[j]?.latitude ?? null,
  longitud: ubicaciones[j]?.longitude ?? null,
  ```
- **Por qué importa:** cambiar de librería de galería obliga a cambiar los casos de uso.
- **Arreglo propuesto:** que devuelvan `Coordenadas | null`.
- **Superficie del cambio:** 3 ficheros. Riesgo bajo.

### COD-023 · El adaptador de grabación carga el registro de marcadores para un color

- **Gravedad:** Bajo
- **Principio:** Cohesión y acoplamiento
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-005`, `COD-014`
- **Dónde:** `src/seguimiento.ts:10`.
- **Qué falla:** `seguimiento.ts`, que carga la tarea sin pantalla desde `index.ts` a través de `tareas.ts`, importa `tema.ts` (21 `require` de PNG, más `marcadoresSpot.ts` con 144) solo para `COLORES_CLARO.azul`.
- **Evidencia:**
  ```ts
  // src/seguimiento.ts:10
  import { COLORES_CLARO } from './tema';
  ```
- **Por qué importa:** la tarea de «Sígueme» con la pantalla apagada depende del registro de 165 imágenes (antes 148), y un cambio en `tema.ts` la arrastra.
- **Arreglo propuesto:** `import { COLORES_CLARO } from './aspecto'`.
- **Superficie del cambio:** 1 línea. Riesgo bajo.

### COD-024 · Dos botones sin el borde común

- **Gravedad:** Bajo
- **Principio:** Convenciones del proyecto
- **Estado:** Sigue (desde la n.º 2, 2026-11-22)
- **Relacionado:** Nada
- **Dónde:** `src/componentes/PermisoGaleria.tsx:128` (estilo `boton`, `:161`) y `src/componentes/SelectorGaleria.tsx:206` (estilo `boton`, `:306-311`).
- **Qué falla:** `CLAUDE.md` y ADR-0045 piden el borde común en todos los botones; estos dos botones azules de acción no lo llevan.
- **Evidencia:** `grep -c bordeBotonDe src/componentes/PermisoGaleria.tsx src/componentes/SelectorGaleria.tsx` da 0 y 0.
- **Por qué importa:** cambiar el borde de los botones no llega a estos dos.
- **Arreglo propuesto:** añadir `bordeBotonDe(colores)` a los dos estilos `boton`. Es un cambio visual: preguntar antes al usuario (H1).
- **Superficie del cambio:** 2 ficheros. Riesgo bajo.

### COD-025 · Restos de decisiones sustituidas

- **Gravedad:** Bajo
- **Principio:** YAGNI (Nombres)
- **Estado:** Sigue (desde la n.º 2, 2026-11-22)
- **Relacionado:** `ARQ-014`
- **Dónde:**
  - el parámetro `cerca`: `src/parametrosMapa.ts:6` y `:28`, `src/navegacionMapa.ts:32`, `src/app/mapa.tsx:10-13` y `tests/parametrosMapa.test.ts:6-7`, `:22` y `:40`; `src/app/index.tsx:379` no lo lee;
  - el comentario de `src/app/spot/editar.tsx:136`: «uno al azar de los 5» (son 7, ADR-0105).
- **Qué falla:** ADR-0071 quitó la apertura de Cerca por el enlace `cerca=1`, pero el parámetro se sigue leyendo, validando, reenviando y probando; el comentario contradice el código que tiene debajo.
- **Evidencia:**
  ```ts
  // src/app/index.tsx:379
  const { spot, lat, lon, situar, camara: camaraPedida, entrada } = leerPeticionMapa(useLocalSearchParams());
  // src/parametrosMapa.ts:28
  cerca: parametros.cerca === '1' ? '1' : undefined,
  ```
- **Por qué importa:** quien lea `parametrosMapa.ts` y su prueba cree que `daspot://mapa?cerca=1` hace algo; el rango añadió el parámetro `camara` junto a él sin quitarlo.
- **Arreglo propuesto:** quitar `cerca` de `ParametrosMapa`, `leerPeticionMapa`, `irAlMapa`, `mapa.tsx` y la prueba; corregir el comentario («de los 7»).
- **Superficie del cambio:** 5 ficheros. Riesgo bajo.

### COD-026 · La ficha antigua del mapa no se puede abrir, pero ramifica `PantallaMapa` en 68 sitios

- **Gravedad:** Bajo
- **Principio:** YAGNI (KISS)
- **Estado:** Sigue (desde la n.º 2, 2026-11-22)
- **Relacionado:** `COD-002`, `COD-006`, `COD-019`
- **Dónde:** `src/app/index.tsx:436` (estado `ficha`); `mostrarFicha` (`:1056`) y `mostrarFichaGlobal` (`:1068`), los dos únicos sitios que le dan un valor no nulo (`:1060` y `:1071`); `refrescarFicha` (`:1159-1167`, llamada en `:1258` y `:1301`); `:1629-1633`; `CabeceraFicha` y `CuerpoFicha` (`:3982-4098`), montados en `:3314-3340`.
- **Qué falla:** `mostrarFicha` solo se llama con la ficha ya abierta (`:1163`, `:1632`) y `mostrarFichaGlobal` solo desde `refrescarFicha` (`:1166`): `ficha` es siempre `null`, y sus 68 referencias son ramas que no se ejecutan.
- **Evidencia:** `grep -n "setFicha(" src/app/index.tsx | grep -vc null` da 2; `grep -n "mostrarFicha\b\|mostrarFichaGlobal\|refrescarFicha" src/app/index.tsx`; `grep -c "ficha" src/app/index.tsx` da 68 (antes 66).
- **Por qué importa:** ADR-0067 y ADR-0070 aceptan conservar el código hasta que el usuario decida, pero los cambios del rango siguen pagando ramas sobre ella (`idDespejado`, `:448`; el refresco de P36, `:1629`); y desde ADR-0144 «la ficha» es otra pantalla (COD-019).
- **Arreglo propuesto:** preguntar al usuario (H2): (a) darle una entrada o (b) llevar `CabeceraFicha` y `CuerpoFicha` a `src/componentes/FichaSpot.tsx`, sin montar, y quitar de `PantallaMapa` el estado `ficha` y sus ramas.
- **Superficie del cambio:** `index.tsx` y 1 componente nuevo. Riesgo bajo con (b).

## 6. Seguimiento de la revisión anterior

Todos los hallazgos abiertos de la [revisión n.º 2](../2026-11-22/code-review.md), sin saltarse ninguno. La tabla «Estado de la corrección» de la [síntesis n.º 2](../2026-11-22/synthesis-review.md) los tiene todos «Pendiente», sin commit; el código lo confirma. Ningún mensaje de commit del rango cita un `COD-` (`git log d7dfa9f..HEAD --format=%s%n%b | grep -c "COD-"` da 0); el único rastro es la frase de ADR-0113 (`docs/adr/0113-…md:51`) que deja la ubicación de COD-001 como «etapa 2», sin hacer.

| ID | Título | Desde | Gravedad | Estado ahora | Corregido en | Evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| COD-001 | El caso de uso central habla con el GPS y con SQLite | n.º 1 · 2026-11-20 | Crítico | Sigue (mejora en parte: la cámara salió) | — (la parte de la cámara: `ae5e0de`) | `src/diario.ts:2-3`, `:109`, `:126-131`; `src/componentes/SpotCam.tsx:27` |
| COD-002 | `PantallaMapa`: un componente de unas 3.610 líneas con 43 estados | n.º 1 · 2026-11-20 | Alto | Empeora | — | `src/app/index.tsx:369-3981`; 43 `useState` (antes 36) |
| COD-003 | Casos de uso y acceso a datos dentro de componentes | n.º 1 · 2026-11-20 | Alto | Empeora | — | `src/componentes/SpotCam.tsx:30`; UI → adaptadores 30 (antes 26) |
| COD-004 | Las entidades viven en `db.ts` y `Spot` admite estados imposibles | n.º 1 · 2026-11-20 | Alto | Empeora | — | `src/db.ts:15-49` (10 opcionales); `src/chinchetas.ts` (`SpotDelMapa`) |
| COD-005 | Spot, ruta y Global con ramas repartidas | n.º 1 · 2026-11-20 | Alto | Empeora | — | 52 en 15 ficheros (antes 13); 22 de `'global'` (antes 13) |
| COD-006 | Los spots se leen y se guardan en dos sitios | n.º 1 · 2026-11-20 | Alto | Empeora | — | `src/app/index.tsx:659-662`, `:683-696`, `:838-862` |
| COD-007 | Ningún caso de uso ni adaptador tiene pruebas | n.º 1 · 2026-11-20 | Alto | Sigue | — | casos de uso 0/5, adaptadores 0/8 |
| COD-008 | Errores tragados y mensajes de error crudos | n.º 1 · 2026-11-20 | Medio | Empeora | — | 45 `mensaje(e)` (antes 41); 56 `.catch(() => valor)` (antes 35) |
| COD-009 | Colores fijos en pantallas y componentes | n.º 1 · 2026-11-20 | Medio | Empeora | — | 87 en 16 ficheros (antes 69 en 15) |
| COD-010 | Cálculos y reglas repetidos | n.º 1 · 2026-11-20 | Medio | Empeora | — | `src/pdf.ts:25` y `src/diario.ts:758` |
| COD-011 | Lógica pura atrapada en ficheros `.tsx` | n.º 1 · 2026-11-20 | Medio | Sigue | — | `src/app/index.tsx:257-354` |
| COD-012 | Cuatro mecanismos de estado global | n.º 1 · 2026-11-20 | Medio | Empeora | — | 13 `let` de módulo (antes 11) |
| COD-013 | `cerca.ts` mezcla geometría y proveedores | n.º 1 · 2026-11-20 | Medio | Empeora | — | 7 importadores por la geometría (antes 4) |
| COD-014 | `tema.ts` es un cajón de sastre | n.º 1 · 2026-11-20 | Medio | Empeora | — | fan-in 35 (antes 29); `src/rutaEnPdf.ts:26` |
| COD-015 | Editar: estados sueltos y efecto sin cancelar | n.º 1 · 2026-11-20 | Medio | Empeora | — | 18 `useState` (antes 17); `src/app/spot/editar.tsx:162` |
| COD-016 | Claves de ajustes repartidas | n.º 1 · 2026-11-20 | Bajo | Empeora | — | 16 claves en 13 ficheros (antes 9 en 9); `src/tutorial.ts:333-335` |
| COD-017 | Efectos usados como eventos | n.º 1 · 2026-11-20 | Bajo | Empeora | — | 7 `exhaustive-deps` (antes 6) y 1 `refs` |
| COD-018 | `as` que esconden comprobaciones posibles | n.º 1 · 2026-11-20 | Bajo | Empeora | — | 28 `as` (antes 23) |
| COD-019 | Nombres que no dicen su intención | n.º 1 · 2026-11-20 | Bajo | Empeora | — | `ficha` con dos sentidos; `src/componentes/SpotCam.tsx:64` |
| COD-020 | Código sin uso y de desarrollo en producción | n.º 1 · 2026-11-20 | Bajo | Empeora | — | 49 exportaciones solo dentro (antes 39) |
| COD-021 | Hooks que lo exponen todo | n.º 1 · 2026-11-20 | Bajo | Sigue | — | `src/componentes/Cerca.tsx:321-340` |
| COD-022 | El adaptador de la galería deja pasar el tipo de la librería | n.º 1 · 2026-11-20 | Bajo | Sigue | — | `src/importar.ts:36-37`; `src/galeria.ts:69-80` |
| COD-023 | El adaptador de grabación carga el registro de marcadores | n.º 1 · 2026-11-20 | Bajo | Sigue | — | `src/seguimiento.ts:10` |
| COD-024 | Dos botones sin el borde común | n.º 2 · 2026-11-22 | Bajo | Sigue | — | `src/componentes/SelectorGaleria.tsx:306-311` |
| COD-025 | Restos de decisiones sustituidas | n.º 2 · 2026-11-22 | Bajo | Sigue | — | `src/parametrosMapa.ts:28`; `src/app/spot/editar.tsx:136` |
| COD-026 | La ficha antigua del mapa no se puede abrir | n.º 2 · 2026-11-22 | Bajo | Sigue | — | `src/app/index.tsx:1056-1071`; 68 referencias |

## 7. Deuda reconocida

Desviaciones de un principio que un ADR o el PRD aceptan a propósito. No son hallazgos mientras su justificación siga en pie; si ya no, pasan a hallazgo.

| Desviación | ADR o PRD | ¿Sigue justificada? | Por qué |
| --- | --- | --- | --- |
| Puertos implícitos (las funciones de cada módulo, sin interfaces) | ADR-0011 «Decisión» | **No** | Su condición de salida era «cuando entren la publicación (Cloudflare) o la cámara propia» (`docs/adr/0011-…md:24`). La cámara propia entró el 2026-11-25 (ADR-0113, `ae5e0de`) y no hay ni un puerto (`grep -rnE "Port\b\|interface " src --include=*.ts --include=*.tsx \| grep -v textos/`: nada). Queda en COD-001, COD-030, ARQ-001 y ARQ-004 |
| Sin pruebas automáticas de pantallas | ADR-0021 «Consecuencias» | Sí | No cubre los casos de uso, que tampoco tienen pruebas (COD-007) |
| `version` como dependencia que solo dispara la recarga | ADR-0021 «Decisión» | Sí | 4 de los 7 `exhaustive-deps`, con su motivo (COD-017) |
| Dos reglas del lint de React apagadas en todo `index.tsx` | P7 (problema resuelto), no un ADR | No | Un problema resuelto no decide una convención; esconde 15 errores (COD-027) |
| Lo del mapa con `COLORES_CLARO`, también con `StyleSheet.create` sin `crearEstilos` | ADR-0093, `CLAUDE.md` | Sí | Cubre `AvisoOsm.tsx:39` y `BocadilloCamara.tsx:60` (sobre el mapa). No cubre los `'#fff'` del mapa en `index.tsx`, que van a COD-009 |
| Idioma elegido en `globalThis` | P23 (`textos/index.ts:20-24`) | Sí, pero sin ADR | Lo decide un problema resuelto (ARQ-015) |
| Fondos oscuros semitransparentes bajo los iconos de las fotos y de la SpotCam | ADR-0028, ADR-0032 | No como color fijo | ADR-0093, posterior, pide llevarlos a `Colores` (COD-009) |
| `src/marcadoresSpot.ts` e `src/iconosPdf.ts` generados | ADR-0104, ADR-0116 | Sí | Cabecera «no se edita a mano»; los cambian sus generadores (`npm run marcadores`, `npm run iconos:pdf`) |
| La ficha antigua del mapa se conserva sin entrada | ADR-0067 y ADR-0070 | En parte | Cubre conservar `CabeceraFicha` y `CuerpoFicha`; no cubre que `PantallaMapa` siga ramificando sobre `ficha` (COD-026) |
| Formato de Overpass, Commons y Mapillary en el dominio | ADR-0054 | No | El PRD manda y dice que el dominio no conoce «ningún servicio externo» (`docs/prd.md:214`); ARQ-010 y COD-013 |
| La ubicación sigue en `diario.ts` | ADR-0113 (`:51`: «sacarla es la etapa 2… (COD-001)») | No | ADR-0113 la aplaza sin plazo ni condición; COD-001 sigue Crítico |
| Las consultas `<queries>` de la app Cámara siguen en el manifiesto | ADR-0113 (`:91`: «se deja porque también atiende los ajustes de notificaciones») | En parte | Cubre el plugin; no cubre que declare dos intenciones de cámara que nadie usa (`plugins/withConsultasAndroid.js:8-14`). Ver ARQ-014 |

## 8. Orden de mejora

1. **COD-001** — **Objetivo:** `src/ubicacion.ts` y un tipo del dominio para la posición de la captura; casos de uso con sus dependencias como parámetro. **Por qué primero:** es la regla de dependencias en el núcleo, el propio ADR-0113 lo deja como etapa 2 y la condición de ADR-0011 ya se cumplió.
2. **COD-007** — **Objetivo:** pruebas de `guardarCaptura`, `reasignarPorGps` y de la migración 13 con falsos y `node:sqlite`. **Por qué primero:** con COD-001 hecho es barato y protege lo que más cambió en el rango.
3. **COD-027** — **Objetivo:** quitar la directiva de fichero de `index.tsx` y tratar los 15 errores uno a uno. **Por qué primero:** es pequeño, y sin el lint cada cambio de los siguientes pasos entra sin red.
4. **COD-004 y COD-028** — **Objetivo:** las entidades al dominio, con `Spot` como unión; `chinchetas.ts` con `Spot`; la capa `centros` desde `chinchetasDelMapa`. **Por qué primero:** `tsc` guía el cambio; COD-005, COD-018 y COD-019 dependen de él.
5. **COD-006, COD-029 y COD-002** — **Objetivo:** una sola fuente de spots, el tutorial detrás de un envoltorio y después partir `PantallaMapa`. **Por qué primero:** son los tres que más arrastran `index.tsx`; con lo anterior hecho, el reparto es mecánico.

## 9. Fuera de alcance

Fallos de lógica, seguridad o datos vistos de paso, para el `adversarial-revisor`. Sin investigar.

- `src/componentes/avisosSigueme.ts:47`: `sendIntent` a `LOCATION_SOURCE_SETTINGS`; `plugins/withConsultasAndroid.js` no declara su `<queries>` (no se comprobó si hace falta).
- `plugins/withConsultasAndroid.js:8-14`: siguen declaradas en el manifiesto las intenciones `STILL_IMAGE_CAMERA` y `VIDEO_CAMERA`, que ya nadie usa (`grep -rn "STILL_IMAGE_CAMERA\|VIDEO_CAMERA" src` no da nada).
- `dashboard/servidor.mjs`: servidor HTTP local en `127.0.0.1:4173` con `spawnSync`; comprobar la protección contra recorrido de rutas del manejador de `/docs/`.
- `src/componentes/SpotCam.tsx:355` y `:377`: los errores de CameraX llegan crudos al usuario con `mensaje(e)` (podrían llevar rutas de ficheros).
- Siguen de la n.º 2: `IconoRuta.tsx:18` con `'toString'`; `tareas.ts` abre la base en cada lote; los `as` del JSON de `traccar.ts`; `e.message` crudo con datos del servidor Traccar; `<Images images={IMAGENES_MAPA} />` (`index.tsx:2763`) registra ahora 165 imágenes en MapLibre.
- `src/componentes/SpotCam.tsx:145-148`: lee SQLite de forma síncrona (`leerAjusteAlMomento`) en el inicializador de un `useState`, en la pintada.

## 10. Sin verificar

- **`useCallback` y `useMemo` de adorno:** sin medir. **Cómo comprobarlo:** React DevTools en una versión de producción (P17).
- **Limpieza de los 23 efectos de `Tutorial.tsx` y los 8 de `SpotCam.tsx`:** no se revisaron uno a uno. **Cómo comprobarlo:** leer cada `useEffect` y comprobar que devuelve la limpieza de sus temporizadores (`MS_MEDIR = 250`, `Tutorial.tsx:187`) y suscripciones (`Accelerometer` en `Visor.tsx`).
- **Coste de registrar 165 imágenes en el mapa y de cargarlas en la tarea sin pantalla:** sin medir. **Cómo comprobarlo:** perfil de una versión release en el móvil.
- **Textos fijos (R11):** se buscaron con el script `ast.js textos` (`JsxText`, props de texto, `Alert.alert` y `new Error` con literales); los montados con plantillas en otros sitios no se revisaron uno a uno.
- **Que `src/marcadoresSpot.ts` e `src/iconosPdf.ts` sean exactamente la salida de sus generadores:** no se ejecutaron (escriben ficheros). **Cómo comprobarlo:** ejecutarlos en una copia y hacer `git diff`.
- **Si `assets/logo.png` es el logo antiguo o el de ADR-0098:** no se miró la imagen.

## 11. Comandos ejecutados

| Comando | Resultado |
| --- | --- |
| `date +%F` · `git rev-parse --short HEAD` · `git branch --show-current` · `git status --short \| wc -l` | 2026-12-03 · `f35fec3` · `develop` · 1 (`M docs/prompts.md`) |
| `git log --oneline d7dfa9f..HEAD \| wc -l` · `… --no-merges \| wc -l` · `… --no-merges -- src \| wc -l` | 72 · 53 · 21 |
| `git diff --stat d7dfa9f..HEAD -- src tests` | 61 ficheros, +10.550/−855 |
| `git log d7dfa9f..HEAD --name-only --format= -- src \| sort \| uniq -c \| sort -rn \| head -20` | `index.tsx` 16, los 7 diccionarios 12 cada uno, `tutorial.ts` 6, `aspecto.ts` 6, `pdfRuta.ts` 5, `Tutorial.tsx` 5 |
| `npx tsc --noEmit` | Salida 0, sin errores |
| `npm test` | 360 pruebas, 92 suites; 360 pasan, 0 fallan |
| `CI=1 npx expo lint` | Salida 0, 0 errores y 0 avisos |
| `npx eslint --no-inline-config src` | 23 problemas (16 errores y 7 avisos); 19 en `index.tsx` |
| `find src -type f \( -name "*.ts" -o -name "*.tsx" \) ! -name marcadoresSpot.ts \| xargs wc -l \| sort -rn` | 30.398 líneas en 93 ficheros; 24 de más de 400 y 10 de más de 800 |
| Para cada fichero de `src/app` y `src/componentes`: `grep -c "useState[<(]"`, `grep -cF "useEffect("`, `grep -cF "useFocusEffect("`, `grep -c "useRef[<(]"`, `grep -cF "useCallback("`, `grep -cF "useMemo("` | `index.tsx` 43/16/4/18/10/10; `editar.tsx` 18/2/0/3/0/0; `SpotCam.tsx` 16/8/0/8/2/0; `Tutorial.tsx` 11/23/1/18/1/2; `Visor.tsx` 12/4/0/5/0/0; `Cerca.tsx` 12/0/1/4/9/1 |
| `grep -nE "^(export )?function \|^const [a-zA-Z]* = \(" src/app/index.tsx` · `grep -c "<Layer" …` · `grep -c "<GeoJSONSource" …` | `PantallaMapa` en `:369`, `CabeceraFicha` en `:3982`; 19 · 9 |
| `node ast.js tipos x` (sección de scripts) | 28 `as`, 8 `!`, 0 `any` |
| `node ast.js catch x` | 168 tratamientos: 9 vacíos, 9 `.catch(() => {})`, 13 solo registran, 56 devuelven un valor, 81 con más tratamiento |
| `node ast.js textos` | Nombres propios, «m» (`editar.tsx:583`, `:597`), «A» del flash (`SpotCam.tsx:439`) y dos `new Error` de desarrollo (`Tutorial.tsx:203`, `pdf.ts:45`) |
| `grep -rn "eslint-disable\|@ts-" src index.ts` | 9 directivas (más el comentario de `index.tsx:3`), 0 `@ts-` |
| `grep -rn "mensaje(" src \| grep -v "^src/errores.ts" \| wc -l` | 45 |
| `grep -hoE "from '\.\./src/[^']+'" tests/*.ts \| sort \| uniq -c` | 20 módulos, todos del dominio |
| `grep -rnE "['\"\`]#[0-9a-fA-F]{3,8}['\"\`]\|rgba?\(" src/app src/componentes \| wc -l` y `grep -rcE … \| grep -v ":0$"` | 87 en 16 ficheros |
| `grep -rnE "111[_]?320" src \| wc -l` · `grep -rn "externa: { fuente" src \| wc -l` | 4 · 3 |
| `grep -rnoE "tipo [!=]== '(ruta\|spot)'" src \| wc -l` · `grep -rloE … \| wc -l` · `grep -rnoE "[!=]== 'global'" src \| wc -l` | 52 · 15 · 22 |
| `grep -rnE "^let \|^var " src \| wc -l` | 13 |
| `grep -rnE "const (AJUSTE\|CLAVE)[A-Z_]* = \|'importado_hasta'" src` | 18 líneas (2 son `AJUSTE_GIRO_*`) |
| `grep -c "Location\." src/diario.ts` · `grep -c "db: SQLiteDatabase" src/diario.ts` · `grep -c "ImagePicker\." src/diario.ts` | 24 · 23 · 0 |
| `awk '/^export type Spot = \{/,/^\};/' src/db.ts \| grep -c "?:"` · lo mismo con `git show d7dfa9f:src/db.ts` | 10 · 9 |
| `grep -rn "chinchetasDelMapa\|spotsQueSeVen\|fotosQueSeVen" src tests` | La pantalla usa `spotsQueSeVen` y `fotosQueSeVen`; `chinchetasDelMapa`, solo la prueba |
| `grep -c "avisar(" src/app/index.tsx` · `for f in $(grep -rl "useTutorial\|useAccionesTutorial\|useAnclaTutorial\|useCondicionesTutorial\|useRequisitoTutorial\|useDesplazableTutorial\|CapaTutorial" src/app src/componentes); do echo "$(grep -cE "avisar\(\|objetivo\(\|useTutorial\|useAnclaTutorial\|useAccionesTutorial\|useCondicionesTutorial\|tutorial\." $f) $f"; done \| sort -rn` | 20 · `index.tsx` 62, `Tutorial.tsx` 18, `editar.tsx` 13, `Cerca.tsx` 10, `Inicio.tsx` 8, `acerca.tsx` 8, `PanelMapa.tsx` 7, `SeguimientoGps.tsx` 4, `CabeceraPantalla.tsx` 4, `TemaMapa.tsx` 3 |
| `git log -S"preserve-manual-memoization, react-hooks/refs" --format="%h %ad %s" -- src/app/index.tsx` | `ae5e0de 2026-11-25 feat: SpotCam…` |
| `node exports.js` | 1 sin uso (`precargaEnMarcha`) y 49 solo dentro |
| `grep -n "setFicha(\|mostrarFicha\|mostrarFichaGlobal\|refrescarFicha" src/app/index.tsx` · `grep -c "ficha" src/app/index.tsx` | Solo `:1060` y `:1071` dan valor no nulo, alcanzables solo con la ficha abierta · 68 |
| `git log --format= --name-only -- src \| sort \| uniq -c \| sort -rn \| head` · `git log --oneline \| wc -l` | `index.tsx` 31, `mapa.tsx` 19, `editar.tsx` 17, `[id].tsx` 17, `db.ts` 15, `tema.ts` 13, `diario.ts` 13 · 119 |
| `node grafo.js matriz\|fan\|ciclos` (script de la sección 12 de la [arquitectura n.º 3](architecture-review.md)) | Fan-out `index.tsx` 46, `[id].tsx` 24, `Inicio.tsx` 21; fan-in `tema.ts` 35, `Aspecto.tsx` 34, `db.ts` 27; 0 ciclos |

Scripts auxiliares (en la carpeta temporal de la sesión; se reproducen con `node <script>` desde la raíz del repositorio):

- `ast.js`: recorre `src/**/*.ts(x)` sin `marcadoresSpot.ts` con `ts.createSourceFile` y cuenta `AsExpression` (sin `as const`), `NonNullExpression`, `AnyKeyword`, `CatchClause` (vacío o solo `console.*`) y `.catch(fn)` según su cuerpo (vacío, solo `console.*`, o un literal `undefined|null|false|true|[]|0|''`). Con `textos`, lista `JsxText` con letras, props `accessibilityLabel|placeholder|title|label|accessibilityHint` con literal, `Alert.alert` con literal y `new Error` con literal o plantilla, fuera de `src/textos/`.
- `exports.js`: para cada `export (async )?(function|const|let|type|interface|class|enum) X` de `src/` (sin `app/` ni `textos/`), busca `\bX\b` en los demás ficheros de `src/`, `tests/`, `scripts/` e `index.ts`; si no aparece, lo cuenta como «sin uso» (1 aparición en su fichero) o «solo dentro».
- `grafo.js`: copiado entero en la sección 12 del informe de arquitectura.


