# Revisión de código n.º 2 — 2026-11-22

<!-- Plantilla del agente adversarial-code-architecture-reviewer. Se copia a docs/reports/<carpeta>/code-review.md y se rellena; <carpeta> es la fecha de la revisión (AAAA-MM-DD, con -2, -3… si hay otra el mismo día). Una vez escrito no se reescribe: de él solo cambian después «Estado» y «Siguiente», como en los ADR. No se quita ninguna sección: si no hay nada, «Nada». -->

| Campo | Valor |
| --- | --- |
| Revisión | n.º 2 |
| Fecha | 2026-11-22 |
| Estado | Sustituida por la [n.º 3](../2026-12-03/code-review.md) |
| Commit | `d7dfa9f` en `feat/captura-foto-gps` (13 ficheros sin commit, ninguno en `src/`, `tests/`, `scripts/`, `plugins/`, `index.ts`, `package.json`, `app.json`, `docs/adr/` ni `docs/prd.md`: son la mudanza de `docs/reports/`, plantillas, agentes, `CLAUDE.md` (solo la línea de los informes), `AGENTS.md.symlink` e `inst_user_settings.tmp`) |
| Alcance | Todo el sistema (rango cambiado desde la anterior: `6e547fb..d7dfa9f`, 2 commits) |
| Anterior | [n.º 1 · 2026-11-20](../2026-11-20/code-review.md) |
| Siguiente | [n.º 3 · 2026-12-03](../2026-12-03/code-review.md) |
| Pareja | [Arquitectura n.º 2](architecture-review.md) |
| Síntesis | [Síntesis n.º 2](synthesis-review.md): prólogo y estado de la corrección |
| Veredicto | **RECHAZADO** (anterior: RECHAZADO) |
| Hallazgos | 1 críticos, 6 altos, 8 medios, 11 bajos |
| Desde la anterior | 0 corregidos, 23 siguen, 0 empeoran, 3 nuevos, 0 pasan a deuda aceptada |

## 1. Resumen

El código de `src/` y `tests/` es, línea por línea, el que la n.º 1 revisó en disco sin commit: el commit `285ebbc` solo lo guardó (+477/−86, igual que los +252/−86 modificados más las 225 líneas de los 3 ficheros nuevos que contó la n.º 1). No se ha corregido ninguno de los 23 hallazgos: la síntesis n.º 1 los tiene todos «Pendiente» y el código lo confirma. Sigue el crítico del núcleo (`src/diario.ts` habla con la cámara, el GPS y el sistema, COD-001) y los seis altos: `PantallaMapa` de unas 2.740 líneas con 36 `useState`, casos de uso dentro de componentes, entidades en `db.ts`, ramas spot/ruta/Global repartidas, doble copia de los spots y 0 pruebas fuera del dominio. Hay 3 hallazgos nuevos, todos bajos: dos botones sin el borde común (lo que la n.º 1 dejó «sin verificar»), restos de decisiones sustituidas (el parámetro `cerca` y un comentario de «los 5» colores) y la ficha antigua del mapa, que no se puede abrir pero sigue ramificando `PantallaMapa` en 66 sitios. No mejora ni empeora: el código está parado.

## 2. Cambios desde la revisión anterior

- **Rango revisado:** `6e547fb..d7dfa9f` (2 commits, 10 ficheros de `src/` y `tests/` cambiados: 8 de `src/` y 2 de `tests/`; además `scripts/iconos/generar-marcadores.mjs`). Es el árbol sin commit que ya revisó la n.º 1: `git diff --stat 6e547fb..HEAD -- src tests scripts plugins index.ts` da 11 ficheros, +477/−86.
- **Corregido:** nada. Ninguno de los 23 `COD` tiene commit de arreglo, y la tabla «Estado de la corrección» de la [síntesis n.º 1](../2026-11-20/synthesis-review.md) los tiene todos «Pendiente» (sección 6).
- **Principios que cambian de estado:** ninguno.
- **Métricas que cambian:** el código no cambia; solo cambian el historial y tres recuentos corregidos:
  - commits que tocan cada fichero: `index.tsx` 14 → 15, `db.ts` 12 → 13, `tema.ts` 11 → 12, `editar.tsx` 11 → 12 (es el commit `285ebbc`);
  - `useFocusEffect` en `index.tsx`: 3 → 4 (la n.º 1 contó mal: `index.tsx:386`, `:463`, `:527` y `:2131`);
  - ficheros de UI: 38 → 42 (la n.º 1 no contó los `.ts` de `src/componentes/`, como señaló su síntesis);
  - lecturas de `listarSpots` tras una foto desde Global: 3 → 2 alcanzables (ver COD-006 y COD-026).
- **Nuevo:**
  - COD-024 (botones sin `bordeBotonDe`): estaba en «Sin verificar» de la n.º 1; ahora está comprobado;
  - COD-025 (restos de decisiones sustituidas): el comentario de `editar.tsx:119` lo dejó `285ebbc` al pasar de 5 a 7 colores (cambió los de `:578` y `:894`, no este); el parámetro `cerca` viene de antes (ADR-0071, 2026-11-14);
  - COD-026 (ficha antigua inalcanzable): existe desde ADR-0067 y ADR-0070; la n.º 1 no lo vio.
- **Contraste con la síntesis n.º 1:** su recuento de colores fijos (55 frente a 69) no es una discrepancia del código: su patrón no cuenta los 14 atributos JSX con comillas dobles (`color="#fff"`). Los 69 se listan con el comando de la sección 11.

## 3. Principios

| Principio | Estado | Evidencia (fichero:línea o métrica) | Hallazgos | Tendencia |
| --- | --- | --- | --- | --- |
| SRP | Incumple | `src/app/index.tsx:296-3038`: un componente de unas 2.740 líneas, con 47 funciones internas, 17 `<Layer>` y 10 `<GeoJSONSource>`. Lógica de casos de uso en `EnMarcha.tsx:91-104`, `Localizadores.tsx:57-266`, `Cerca.tsx:98-341` e `Inicio.tsx:40-273`. `cerca.ts` (933 líneas) y `tema.ts` mezclan razones de cambio | COD-002, COD-003, COD-013, COD-014 | = |
| OCP | Parcial | Tipos de ruta, categorías, idiomas y temas en tablas (`asignacion.ts:21-36`, `iconosDeTipo.ts:7-29`, `sigueme.ts:27`, `tema.ts:97`). Pero spot o ruta se decide en 52 `tipo === 'ruta'\|'spot'` en 13 ficheros (25 en `index.tsx`), incluido uno en el dominio (`iconosDeTipo.ts:42`, de ADR-0104) | COD-005 | = |
| LSP | Incumple | Global tiene 3 representaciones: `null` (`[id].tsx:53`), `'global'` (`index.tsx:347`) y `{ tipo: 'global' }` (`index.tsx:200-202`), con 13 comprobaciones `=== 'global'`. `dibujoDeChincheta` (`iconosDeTipo.ts:37-46`) recibe `{ tipo?: string; actividad?: string \| null; categoria?: string \| null }`: el tipo no distingue spot de ruta | COD-005, COD-004 | = |
| ISP | Parcial | Props: como mucho 11 (`LineaTemporal.tsx:48`). Hooks: `useCerca` devuelve 17 miembros (`Cerca.tsx:320-340`) y `useInicio` 14 (`Inicio.tsx:255-272`) | COD-021 | = |
| DIP | Incumple | `diario.ts:2-5` importa `expo-image-picker`, `expo-location`, `expo-sqlite` y `react-native`. 37 firmas fuera de `db.ts` reciben `SQLiteDatabase`. 0 puertos. `galeria.ts:69-80` devuelve el tipo de la librería | COD-001, COD-004, COD-022 | = |
| KISS | Incumple | 5 refs y un contador para que las lecturas del mapa no se pisen (`index.tsx:448-451`, `:537`, `:562`). 4 mecanismos de estado global. 66 referencias a una `ficha` que nunca deja de ser `null` | COD-006, COD-012, COD-026 | = |
| DRY | Incumple | `METROS_POR_GRADO` 4 veces; visitas y portada en SQL y en TypeScript; dos formateadores de distancia; 7 conversiones `{latitude, longitude}` | COD-010, COD-016 | = |
| YAGNI | Parcial | `precargaEnMarcha` (`alrededor.ts:317`) sin uso; 39 exportaciones solo usadas dentro de su fichero; `pruebas.ts` en el paquete de producción; el parámetro `cerca` se lee y se reenvía pero nadie lo usa; `CabeceraFicha` y `CuerpoFicha` inalcanzables | COD-020, COD-025, COD-026 | = |
| Ley de Demeter | Parcial | `ultima.coords.latitude` y `u.latitude` de objetos de Expo leídos en los casos de uso (`diario.ts:504`, `:581`; `importar.ts:37-38`) | COD-022 | = |
| Cohesión y acoplamiento | Incumple | Fan-out: `index.tsx` 38, `[id].tsx` 22, `Inicio.tsx` 20. Fan-in: `tema.ts` 29 (12 commits) y `db.ts` 22 (13 commits). Ciclos de ficheros: 0 | COD-013, COD-014, COD-023 | = |
| Funciones puras e inmutabilidad | Parcial | El dominio no usa `Date.now` ni `Math.random` sin inyectar (`paleta.ts:85`). Fuera del dominio, 11 `let`/`var` de módulo y estado en `globalThis` (`textos/index.ts:24`) | COD-012 | = |
| Errores | Incumple | 8 `catch` vacíos, 9 `.catch(() => {})`, 11 que solo registran y 35 `.catch(() => valor)`. 41 llamadas a `mensaje(e)` enseñan `e.message` sin `textos()` | COD-008 | = |
| Tipos | Parcial | `strict`, 0 `any`, 0 `@ts-ignore`; 23 `as` y 8 `!`. `Spot` admite estados imposibles (ruta con `categoria`, spot con `actividad: 'barco'`) | COD-004, COD-018 | = |
| Nombres | Parcial | 0 identificadores con «ñ». `actividad` guarda dos conceptos (`db.ts:28`); `comoMedios` tiene dos significados; un comentario dice «de los 5» donde el código ofrece 7 (`editar.tsx:119`) | COD-019, COD-025 | = |
| Pruebas y testabilidad | Incumple | Módulos con prueba: dominio 14/14, casos de uso 0/4, adaptadores 0/7. 0 adaptadores falsos. Lógica pura en `.tsx` sin probar | COD-007, COD-011 | = |
| React | Incumple | `PantallaMapa`: 36 `useState`, 11 `useEffect`, 4 `useFocusEffect`, 15 `useRef`; `EditarSpot`: 17 `useState`. Efecto asíncrono sin cancelar (`editar.tsx:143-183`), 6 `exhaustive-deps` desactivados, spots en dos copias | COD-002, COD-006, COD-015, COD-017 | = |
| Convenciones del proyecto | Parcial | Textos (R11) y iconos por familia: cumplen. `crearEstilos`/`useEstilos`: todos salvo `AvisoOsm.tsx:39` (va sobre el mapa). Colores: 69 fijos en 15 ficheros. `bordeBotonDe`: 2 botones sin el borde (`PermisoGaleria.tsx:106`, `SelectorGaleria.tsx:204`) | COD-009, COD-024 | = |

## 4. Métricas

Cada métrica lleva su comando, para repetirla y comparar. «Anterior» sale de la revisión anterior.

| Métrica | Valor | Anterior | Comando | Umbral |
| --- | --- | --- | --- | --- |
| Líneas de `src/` (sin generados) | 22.285 (78 ficheros) | 22.285 (78) | `find src -type f \( -name "*.ts" -o -name "*.tsx" \) ! -name marcadoresSpot.ts \| xargs wc -l \| tail -1` | — |
| Ficheros de más de 400 líneas | 19 (7 son diccionarios de `src/textos/`) | 19 | `… \| xargs wc -l \| awk '$2!="total" && $1>400'` | 0 |
| Ficheros de más de 800 líneas | 7 | 7 | `… \| xargs wc -l \| awk '$2!="total" && $1>800' \| wc -l` | 0 |
| Fichero más grande | `src/app/index.tsx` (3.752 líneas) | `src/app/index.tsx` (3.752) | `… \| xargs wc -l \| sort -rn \| head -2` | ≤ 800 |
| Componente con más `useState` | `src/app/index.tsx`, `PantallaMapa` (36) | 36 | `grep -c "useState[<(]" <fichero>` en cada fichero de `src/app` y `src/componentes` | ≤ 10 |
| Componente con más `useEffect` | `src/app/index.tsx`, `PantallaMapa` (11, más 4 `useFocusEffect`) | 11, más 3 `useFocusEffect` (mal contado: son 4) | `grep -c "useEffect(" <fichero>` · `grep -n "useFocusEffect(" src/app/index.tsx` | ≤ 5 |
| `any` / `as` / `!` / `@ts-ignore` / `eslint-disable` | 0 / 23 / 8 / 0 / 6 (los 6 con su motivo en un comentario) | 0 / 23 / 8 / 0 / 6 | Script `ast.js` de la sección 11 (`AsExpression` sin `as const`, `NonNullExpression`, `AnyKeyword`); `grep -rn "eslint-disable\|@ts-" src index.ts` | 0 sin justificar |
| `catch` vacíos o que solo registran | 28: 8 bloques vacíos, 9 `.catch(() => {})` y 11 que solo hacen `console.warn`. Además, 35 `.catch(() => undefined\|null\|false\|[])` | 28 (y 35) | Script `ast.js catch` de la sección 11 | 0 |
| Módulos con prueba / módulos por capa | dominio 14/14 · casos de uso 0/4 · adaptadores 0/7 | 14/14 · 0/4 · 0/7 | `grep -hoE "from '\.\./src/[^']+'" tests/*.ts \| sort \| uniq -c` | dominio 100 % |
| Pruebas (`npm test`) | 217 pasan, 0 fallan (68 suites) | 217 pasan, 0 fallan | `npm test` | 0 fallan |
| `npx tsc --noEmit` | sin errores | sin errores | `npx tsc --noEmit` | 0 |
| `npx expo lint` | 0 errores, 0 avisos | 0 errores, 0 avisos | `CI=1 npx expo lint` | 0 errores |

Ficheros de más de 400 líneas, de mayor a menor:

| Fichero | Líneas | Anterior | Capa |
| --- | --- | --- | --- |
| `src/app/index.tsx` | 3.752 | 3.752 | Pantalla |
| `src/componentes/Localizadores.tsx` | 1.096 | 1.096 | Componente |
| `src/db.ts` | 1.065 | 1.065 | Adaptador |
| `src/componentes/Cerca.tsx` | 1.049 | 1.049 | Componente |
| `src/app/spot/editar.tsx` | 1.013 | 1.013 | Pantalla |
| `src/componentes/Inicio.tsx` | 957 | 957 | Componente |
| `src/cerca.ts` | 933 | 933 | Dominio |
| `src/diario.ts` | 685 | 685 | Caso de uso |
| `src/app/spot/[id].tsx` | 654 | 654 | Pantalla |
| `src/alrededor.ts` | 506 | 506 | Caso de uso |
| `src/textos/es.ts` | 487 | 487 | Sin capa (textos) |
| `src/textos/fr.ts` | 457 | 457 | Sin capa (textos) |
| `src/textos/pl.ts` | 455 | 455 | Sin capa (textos) |
| `src/textos/de.ts` | 454 | 454 | Sin capa (textos) |
| `src/sigueme.ts` | 454 | 454 | Dominio |
| `src/componentes/LineaTemporal.tsx` | 450 | 450 | Componente |
| `src/textos/nb.ts` | 444 | 444 | Sin capa (textos) |
| `src/textos/en.ts` | 444 | 444 | Sin capa (textos) |
| `src/textos/da.ts` | 444 | 444 | Sin capa (textos) |

## 5. Hallazgos

Del más grave al menos. ID `COD-NNN`, incremental entre revisiones; un hallazgo que sigue abierto conserva su ID. Aquí van los abiertos (nuevos, que siguen o que empeoran); los corregidos solo aparecen en la sección 6.

### COD-001 · El caso de uso central llama directamente a la cámara, al GPS y al sistema

- **Gravedad:** Crítico
- **Principio:** DIP (SRP)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-001`, `ARQ-004`
- **Dónde:** `src/diario.ts:2-5` (imports); `:80-147` (`hacerCaptura`); `:155-159` (`abrirCamaraDelMovil`); `:274-279` (`empezarSigueme`); `:527-612` (posición); `:628-685` (geocodificador). También `src/alrededor.ts:3`, `src/importar.ts:1` y `src/pruebas.ts:4` (`SQLiteDatabase`).
- **Qué falla:** `diario.ts`, del que dependen 11 módulos, importa tres librerías del móvil y cuatro adaptadores (`db`, `externos`, `galeria`, `seguimiento`), y contiene él mismo el adaptador de la cámara, el de la ubicación y el del geocodificador.
- **Evidencia:**
  ```ts
  // src/diario.ts:2-5
  import * as ImagePicker from 'expo-image-picker';
  import * as Location from 'expo-location';
  import type { SQLiteDatabase } from 'expo-sqlite';
  import { Linking } from 'react-native';
  ```
  `grep -c "Location\." src/diario.ts` da 20; `grep -c "ImagePicker\." src/diario.ts` da 2; `grep -cE "db: SQLiteDatabase" src/diario.ts` da 21. Sin cambios en el rango (`git log 6e547fb..HEAD -- src/diario.ts` no da nada).
- **Por qué importa:** la cámara propia de la fase 2 (VisionCamera, PRD «Arquitectura», `docs/prd.md:221`) obliga a reescribir `hacerCaptura` dentro del caso de uso y a tocar los 4 ficheros de UI que lo llaman. Nada de `diario.ts` se puede probar con `node --test`, porque importar `expo-location` falla fuera del móvil (COD-007). ADR-0066 y ADR-0078 siguen añadiendo lógica de `expo-location` aquí.
- **Arreglo propuesto:**
  1. Sacar `src/camara.ts` (`expo-image-picker` y `Linking.sendIntent`) y `src/ubicacion.ts` (permiso, posición, última conocida y geocodificador, con `conLimite`).
  2. Que devuelvan tipos del dominio (`Coordenadas` y una captura `{ uri, duracionS }`).
  3. En `diario.ts`, `type Dependencias = { repositorio, galeria, camara, ubicacion, grabacion }`, recibido como parámetro.
  4. Montar las dependencias reales en `_layout.tsx` y en `tareas.ts`.
  5. Probar `hacerCaptura`, `reasignarPorGps` y `cerrarSigueme` con falsos.
- **Superficie del cambio:** `diario.ts`, 2 ficheros nuevos, `_layout.tsx`, `tareas.ts` y 4 ficheros de UI. Riesgo medio.

### COD-002 · `PantallaMapa`: un componente de unas 2.740 líneas con 36 estados

- **Gravedad:** Alto
- **Principio:** SRP (React)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-002`, `COD-026`
- **Dónde:** `src/app/index.tsx:296-3038` (lógica `:296-2135`, JSX `:2136-3038`).
- **Qué falla:** un solo componente lee la base de datos y los permisos; lleva el panel, las fichas, el visor, Cerca, los localizadores, «Sígueme», la captura y los menús; encuadra la cámara; y pinta 17 capas.
- **Evidencia:** 36 `useState`, 11 `useEffect`, 4 `useFocusEffect`, 15 `useRef`, 9 `useCallback`, 9 `useMemo` (bucle `grep -c` de la sección 11). Fan-out 38 (script `grafo.js fan`). 15 commits (`git log --oneline -- src/app/index.tsx | wc -l`), uno de ellos en el rango (`285ebbc`, ADR-0104: `idRutaEnMarcha`, `index.tsx:577` y `:603`). De sus líneas, unas 120 (`:3039-3158`) y 66 referencias a `ficha` son código que no se puede alcanzar (COD-026).
- **Por qué importa:** ADR-0100, ADR-0102 y ADR-0104 (los tres últimos cambios del mapa) entraron en este fichero. Cada estado nuevo multiplica lo que hay que probar a mano (no hay pruebas de pantallas, ADR-0021). La publicación (PRD RF-12) suma más estado aquí.
- **Arreglo propuesto:**
  1. Hooks por responsabilidad: `useDatosMapa`, `usePrevia`, `useEncuadre` y `useMenusMapa` (un `menuAbierto: 'tema' | 'idioma' | 'seguimiento' | 'localizadores' | null` en vez de 4 booleanos, `index.tsx:375-393`).
  2. Capas en componentes (`CapasSpots`, `CapasGlobal`, `CapasRecorridos`).
  3. Funciones puras de `:210-289` al dominio (COD-011).
  4. Antes, que el usuario decida qué hacer con la ficha antigua (COD-026).
- **Superficie del cambio:** `index.tsx` y 4 o 5 ficheros nuevos. Riesgo alto, por pasos y probando en el móvil cada uno.

### COD-003 · Casos de uso y acceso a datos dentro de componentes

- **Gravedad:** Alto
- **Principio:** SRP (Pruebas y testabilidad)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-002`
- **Dónde:**
  - `src/componentes/EnMarcha.tsx:77-104`: reanudar la grabación (`grabando()` de `seguimiento.ts`, `faltaNotificacionGrabacion()` de `notificaciones.ts`);
  - `src/componentes/Localizadores.tsx:57-266`: almacén de módulo con `let estado`, refresco y desconexión que llaman a `traccar.ts` (T26 sin caso de uso);
  - `src/componentes/Cerca.tsx:98-341`: `useCerca`, 243 líneas de orquestación;
  - `src/componentes/Inicio.tsx:40-273`: `useInicio` lee spots, precarga Cerca, crea la ruta de prueba, atiende accesos y notificaciones, y captura;
  - `src/app/index.tsx:490-521`: `cargar()` junta 4 consultas, el permiso de ubicación y la recolocación de las fotos de fuera;
  - ajustes leídos y escritos desde `Aspecto.tsx`, `Idioma.tsx`, `TemaMapa.tsx`, `Localizadores.tsx` y `avisosMarcha.ts`.
- **Qué falla:** reglas del PRD (reanudar «Sígueme», refrescar localizadores cada 30 s, aviso de Cerca una vez) viven en componentes que Node no puede cargar.
- **Evidencia:**
  ```ts
  // src/componentes/EnMarcha.tsx:91-95
  async function leerMarchaYGrabacion(db: SQLiteDatabase) {
    const actual = await consultarMarcha(db);
    const abierto = actual ? await recorridoAbierto(db) : null;
    if (actual && abierto) {
      if (!(await grabando())) {
  ```
  La UI hace 26 imports de adaptadores y 16 de casos de uso (script `grafo.js matriz`).
- **Por qué importa:** cambiar de proveedor de localizadores, la copia de seguridad (T28) o publicar obliga a tocar componentes; la reanudación de «Sígueme», crítica para los datos, no tiene prueba.
- **Arreglo propuesto:** `reanudarSigueme(deps)` en `diario.ts`; un caso de uso de localizadores que reciba `traccar` como dependencia; `src/ajustes.ts` (COD-016); `useCerca`, `useInicio` y `useLocalizadores` como adaptadores finos de React.
- **Superficie del cambio:** 6 componentes, `diario.ts` y 2 casos de uso nuevos. Riesgo medio.

### COD-004 · Las entidades viven en `db.ts` y el tipo `Spot` admite estados imposibles

- **Gravedad:** Alto
- **Principio:** Tipos (DIP, LSP)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-003`
- **Dónde:** `src/db.ts:15-141` (`Spot`, `Recorrido`, `ResumenSpot`, `ResumenGlobal`, `Medio`, `PuntoMapa`, `PuntoDeSpot`, `NuevoMedio`, `EntradaGaleria`…); `src/galeria.ts:7` (`ItemGaleria`, importado por `db.ts:4`). Nuevo uso del mismo modelo plano: `src/iconosDeTipo.ts:37-41` y `src/tema.ts:55-61`.
- **Qué falla:** el dominio no tiene entidad Spot ni Medio; las del PRD («Modelo de datos») están en el adaptador SQLite. `Spot` es un registro plano con 10 campos opcionales que no distingue spot de ruta.
- **Evidencia:**
  ```ts
  // src/db.ts:15-46
  export type Spot = {
    tipo: TipoSpot; radioM: number;              // 0 en las rutas
    actividad?: Actividad | TipoRuta | null;     // tipo de ruta o clase de Cerca
    precisionLinea?: PrecisionLinea | null;      // solo rutas
    categoria?: CategoriaSpot | null;            // solo spots
    …
  };
  ```
  `dibujoDeChincheta` lo hereda: recibe `tipo?: string`, y `tests/iconosDeTipo.test.ts:15` tiene que probar que una ruta con `categoria: 'fiesta'` no saca el icono de la categoría.
- **Por qué importa:** la publicación (entidades «Publicación» y «Medio publicado») y la copia de seguridad tendrán que importar el adaptador SQLite para conocer un Spot; el tipo no impide una ruta con categoría ni un spot con `actividad: 'barco'`, y la comprobación se repite en tiempo de ejecución (`editar.tsx:154`; `diario.ts:355` y `:360`; `iconosDeTipo.ts:43`).
- **Arreglo propuesto:** `src/spots.ts` en el dominio con `type Spot = SpotConRadio | Ruta`; mover allí `Medio`, `Recorrido` e `ItemGaleria`; `db.ts` traduce cada fila (ya lo hace en `aSpot`, `db.ts:329`); `dibujoDeChincheta(spot: Spot)`.
- **Superficie del cambio:** `db.ts`, `galeria.ts`, `diario.ts`, `iconosDeTipo.ts`, `tema.ts`, 3 pantallas y 6 componentes. Riesgo medio (`tsc` guía).

### COD-005 · Spot, ruta y Global se distinguen con ramas repartidas por 13 ficheros

- **Gravedad:** Alto
- **Principio:** LSP (OCP)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-004`
- **Dónde:** 52 comprobaciones `tipo === 'ruta'|'spot'` en 13 ficheros (`index.tsx` 25, `Inicio.tsx` 7, `[id].tsx` 5, `diario.ts` 3…). Global: 13 comprobaciones en 4 ficheros, con tres representaciones (`[id].tsx:53`, `index.tsx:347`, `index.tsx:200-202`).
- **Qué falla:** el PRD dice que «Global es un spot más», pero no hay abstracción común; cada pantalla pregunta qué es antes de usarlo.
- **Evidencia:** `grep -rnoE "tipo [!=]== '(ruta|spot)'" src | wc -l` da 52 y `grep -rloE … | wc -l`, 13; `grep -rnoE "[!=]== 'global'" src | wc -l` da 13.
  ```ts
  // src/app/index.tsx:355
  const idDespejado = ficha ? (ficha.tipo === 'spot' ? ficha.spot.id : null) : typeof activo === 'number' ? activo : null;
  ```
- **Por qué importa:** un comportamiento nuevo por tipo (evento frente a lugar, publicar una ruta frente a un spot) exige recorrer 13 ficheros; olvidar uno es un fallo silencioso.
- **Arreglo propuesto:** con la unión de COD-004, funciones del dominio `zonaDe`, `encuadreDe`, `chinchetaDe` (ya existe `dibujoDeChincheta`) y `nombreDelTipo`; una sola `Seleccion = { tipo: 'global' } | { tipo: 'spot'; id }` en `index.tsx`, `[id].tsx` y `parametrosMapa.ts`.
- **Superficie del cambio:** 1 fichero del dominio, `index.tsx`, `Inicio.tsx`, `[id].tsx` y `Visor.tsx`. Riesgo medio.

### COD-006 · Los spots se leen y se guardan en dos sitios, y hay que mantenerlos sincronizados a mano

- **Gravedad:** Alto
- **Principio:** React (KISS, DRY)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-002`, `COD-026`
- **Dónde:** `src/app/index.tsx:324` (`spots`) y `:494` (`listarSpots` en `cargar`); `src/componentes/Inicio.tsx:42` (`spots`) y `:50` (`listarSpots` en `recargar`). Lecturas sueltas: `index.tsx:1036`, `:1470` y `:1604`.
- **Qué falla:** el panel (`useInicio`) y el mapa (`PantallaMapa`) guardan cada uno su copia. Para que no se desfasen hay 5 refs y un contador (`index.tsx:448`, `:450`, `:451`, `:537`, `:562`), y aun así entró P29.
- **Evidencia:**
  ```ts
  // src/app/index.tsx:1604-1607 (capturarDesdeFicha, tras hacerCaptura)
  const todosLosSpots = await listarSpots(db);
  await cargar();            // vuelve a llamar a listarSpots (:494)
  await refrescarFicha();    // listarSpots solo si hay ficha (:1035-1036)
  ```
  **Corrección de la n.º 1:** decía 3 lecturas tras una foto; son 2 alcanzables, porque `refrescarFicha` solo lee si `ficha?.tipo === 'spot'`, y `ficha` nunca deja de ser `null` (COD-026). `docs/adr/0102-refresco-de-todo-en-el-mapa.md` existe para parchear esta sincronía.
- **Por qué importa:** cada acción nueva que cambie spots (publicar, retirar) debe avisar a las dos copias: es lo que falló en P28 y P29.
- **Arreglo propuesto:** una sola fuente (`ProveedorSpots` con `useSyncExternalStore`, como `Localizadores.tsx`) que lea una vez y exponga `recargar()`; que `useInicio` y `PantallaMapa` lean de ahí; quitar `releidoPara`, `lecturaMapa` y el `listarSpots` de `:1604`.
- **Superficie del cambio:** `Inicio.tsx`, `index.tsx`, `gestion.tsx` y `_layout.tsx`. Riesgo medio.

### COD-007 · Ningún caso de uso ni adaptador tiene pruebas

- **Gravedad:** Alto
- **Principio:** Pruebas y testabilidad
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-001`, `ARQ-001`
- **Dónde:** `tests/`: 14 ficheros, todos del dominio. Sin prueba: `diario.ts`, `importar.ts`, `alrededor.ts`, `db.ts`, `galeria.ts`, `externos.ts`, `traccar.ts`, `seguimiento.ts` y `notificaciones.ts`.
- **Qué falla:** las reglas que más cambian no tienen prueba: `reasignarPorGps` (`diario.ts:484`), `situarConLoGrabado` (`:435`), `cerrarSigueme` (`:336`), `borrarSpot` (`:471`), la importación por la hora de la marcha (`importar.ts:42-58`) y `eliminarSpot` (`db.ts:576`).
- **Evidencia:** `grep -hoE "from '\.\./src/[^']+'" tests/*.ts | sort -u` da 14 módulos, todos del dominio. El rango metió el cambio de `eliminarSpot` de ADR-0103 (`db.ts:587`, `285ebbc`) sin prueba: `git diff 6e547fb..HEAD --stat -- tests` solo toca `iconosDeTipo.test.ts` y `paleta.test.ts`.
- **Por qué importa:** ADR-0103 cambia qué fotos se recolocan al borrar un spot y solo se puede comprobar a mano; el PRD (`docs/prd.md:236`) promete pruebas con adaptadores falsos y no hay ninguno.
- **Arreglo propuesto:** tras COD-001, `tests/diario.test.ts` con repositorio, cámara y ubicación falsos; para `db.ts`, pruebas con `node:sqlite` detrás del mismo puerto, al menos `eliminarSpot`, `listarSpots` y `migrar`.
- **Superficie del cambio:** `tests/` y el puerto de COD-001. Riesgo bajo.

### COD-008 · Errores tragados y mensajes de error crudos ante el usuario

- **Gravedad:** Medio
- **Principio:** Errores
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-015`
- **Dónde:** `.catch(() => {})` en `ControlMarcha.tsx:46`, `:147`, `:150`, `:153`; `diario.ts:474`; `EnMarcha.tsx:180`; `notificaciones.ts:62`, `:168`; `avisosSigueme.ts:53`. Ajuste perdido sin aviso: `TemaMapa.tsx:45` e `Idioma.tsx:56`. `mostrar(mensaje(e), true)` en 41 sitios (`index.tsx` 15, `Inicio.tsx` 6, `[id].tsx` 5, `editar.tsx` 4…).
- **Qué falla:** de 138 tratamientos de error, 63 se tragan el error (8 bloques vacíos, 9 `.catch(() => {})`, 11 que solo registran y 35 que devuelven un valor por defecto sin avisar); `mensaje(e)` (`errores.ts:1-3`) enseña `e.message` de SQLite, MapLibre o `fetch` sin `textos()`.
- **Evidencia:**
  ```ts
  // src/errores.ts:1-3
  export function mensaje(e: unknown) {
    return e instanceof Error ? e.message : String(e);
  }
  ```
  `grep -rn "mensaje(" src | grep -v "^src/errores.ts" | wc -l` da 41.
- **Por qué importa:** un fallo técnico sale en inglés en cualquiera de los 7 idiomas, contra ADR-0081 y «textos sin jerga»; si falla guardar un ajuste, el usuario no se entera.
- **Arreglo propuesto:** `ErrorDeDaSpot` con la clave de su texto; `mensaje(e)` devuelve `textos().errores.inesperado` para lo demás y lo registra; revisar los 9 `.catch(() => {})` y los 2 guardados de ajustes (el texto nuevo es diseño: preguntar, H1).
- **Superficie del cambio:** `errores.ts`, `textos/*.ts` y unos 12 sitios. Riesgo bajo.

### COD-009 · 69 colores fijos en 15 ficheros de pantallas y componentes

- **Gravedad:** Medio
- **Principio:** Convenciones del proyecto
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-008`
- **Dónde:** `Visor.tsx` 14, `index.tsx` 14, `SelectorGaleria.tsx` 8, `[id].tsx` 7, `LineaTemporal.tsx` 5, `Inicio.tsx` 5 (`AZUL_SOBRE_OSCURO = '#80b9ff'` en `:390`), `Cerca.tsx` 3, `editar.tsx` 3, `PanelMapa.tsx` 2, `Localizadores.tsx` 2, `CreditoFoto.tsx` 2, `PistaMapa.tsx` 1, `AvisoOsm.tsx` 1, `Aviso.tsx` 1 y `gestion.tsx` 1.
- **Qué falla:** ADR-0093 y `CLAUDE.md` piden que cada color salga de `Colores`; hay `'#fff'`, `'#000'` y 5 variantes de `rgba(20,30,40,…)` para el mismo fondo oscuro.
- **Evidencia:** `grep -rnE "['\"\`]#[0-9a-fA-F]{3,8}['\"\`]|rgba?\(" src/app src/componentes | wc -l` da 69 líneas. 14 son atributos JSX con comillas dobles (`color="#fff"`, p. ej. `Visor.tsx:93`, `[id].tsx:307`), que la síntesis n.º 1 no contó (por eso le dieron 55).
- **Por qué importa:** retocar el modo oscuro o un tema nuevo deja estos 69 sitios sin cambiar.
- **Arreglo propuesto:** claves nuevas en `Colores` (`textoSobreFoto`, `fondoSobreFoto`, `sombra` y los dos grises de `PanelMapa`); para el mapa, `COLORES_CLARO.blanco`. Unificar variantes es diseño: preguntar antes (H1).
- **Superficie del cambio:** `aspecto.ts` y 15 ficheros. Riesgo bajo.

### COD-010 · Cálculos y reglas repetidos

- **Gravedad:** Medio
- **Principio:** DRY
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-011`
- **Dónde:** `METROS_POR_GRADO = 111_320` en `asignacion.ts:54`, `cerca.ts:79`, `index.tsx:142` y `Cerca.tsx:44`; la caja de unos puntos en `index.tsx:227`, `index.tsx:274`, `Cerca.tsx:343` y `cerca.ts:760`; la foto de fuera como `externa: {…}` en `index.tsx:269`, `db.ts:789` y `db.ts:844`; dos formateadores de distancia (`cerca.ts:926` y `sigueme.ts:397`); visitas por día local en SQL (`db.ts:149`) y en el dominio (`asignacion.ts:93`, usada en `[id].tsx:120`); portada en SQL (`db.ts:151`) y en la UI (`[id].tsx:124`); 7 conversiones `{latitude, longitude}` (`diario.ts:106`, `:504`, `:537`, `:581`, `:611`, `:639`; `importar.ts:37-38`).
- **Qué falla:** cada regla del PRD (visita, portada) está en dos lenguajes y dos capas.
- **Evidencia:** `grep -rnE "111[_]?320" src | wc -l` da 4; `grep -rn "externa: { fuente" src | wc -l` da 3.
- **Por qué importa:** cambiar la definición de visita o de portada obliga a cambiar SQL y pantalla a la vez sin una prueba que los una.
- **Arreglo propuesto:** constante y `cajaDe(puntos)` en `asignacion.ts`; `fotoExternaComoMedio` en el dominio; un formateador de distancia; que `[id].tsx` use `numVisitas` y `portada` de `ResumenSpot`.
- **Superficie del cambio:** 8 ficheros. Riesgo bajo.

### COD-011 · Lógica pura atrapada en ficheros `.tsx` que no se pueden probar con Node

- **Gravedad:** Medio
- **Principio:** Pruebas y testabilidad (SRP)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-002`, `COD-010`
- **Dónde:** `index.tsx:210-289` (`margenesDeSpot`, `esquinasDeTrazado`, `zonaDeOrigen`, `limites`, `mismosPuntos`); `Cerca.tsx:343-550` (`rectanguloDeZona`, `visiblesCerca`, `anclaDeElegido`, `pasoIzquierdaDe`, `zonaDelToque`); `Localizadores.tsx:271-307`; `Inicio.tsx:670-713`; `tema.ts:69` (`zoomParaRadio`).
- **Qué falla:** son funciones puras en ficheros que importan React Native, MapLibre o `require` de PNG; `node --test` no las carga. `tema.ts` importa además `marcadoresSpot.ts` (128 `require`) desde el rango.
- **Evidencia:** `grep -rn "zonaDelToque\|zonaDeOrigen\|zoomParaRadio\|mismosPuntos" tests` no da nada. `mismosPuntos` es la pieza de ADR-0102 que decide si se vuelve a mandar toda la galería al mapa.
- **Por qué importa:** la geometría del encuadre (ADR-0057, ADR-0070) y el filtro de ADR-0102 cambian a menudo y solo se prueban a mano.
- **Arreglo propuesto:** moverlas a `encuadre.ts`, `cerca.ts` o `localizadores.ts` (con `.ts` en sus imports) y probarlas.
- **Superficie del cambio:** 5 ficheros de UI, 3 del dominio y 3 de pruebas. Riesgo bajo.

### COD-012 · Cuatro mecanismos distintos de estado global

- **Gravedad:** Medio
- **Principio:** Funciones puras e inmutabilidad (KISS)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-015`
- **Dónde:** Context (`Aspecto.tsx:39`, `Idioma.tsx:34`, `EnMarcha.tsx:43`, `ImportacionGaleria.tsx:15`); `useSyncExternalStore` con `let` de módulo (`Localizadores.tsx:57-77`, `SeguimientoGps.tsx:16` y `:36`); `let` de caché (`TemaMapa.tsx:14`, `alrededor.ts:74` y `:271`, `notificaciones.ts:27-29`, `navegacionMapa.ts:4`); `globalThis` (`textos/index.ts:24`).
- **Qué falla:** cada función nueva elige su patrón; `TemaMapa.tsx` guarda en `temaEnMemoria` sin avisar a nadie, `SeguimientoGps.tsx` sí avisa. Ningún ADR decide el patrón (ARQ-015).
- **Evidencia:** `grep -rnE "^let |^var " src | wc -l` da 11.
- **Por qué importa:** saber quién se entera de un cambio (P28, P29) exige conocer 4 modelos; las cachés de módulo no se vacían entre pruebas.
- **Arreglo propuesto:** un único `crearAlmacen<T>()` con `useSyncExternalStore` para el estado global; Context solo para lo que dependa del árbol; un ADR que lo decida.
- **Superficie del cambio:** 6 ficheros. Riesgo bajo.

### COD-013 · `cerca.ts` mezcla la geometría general con el formato de cuatro proveedores

- **Gravedad:** Medio
- **Principio:** Cohesión y acoplamiento (SRP)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-010`
- **Dónde:** `src/cerca.ts` (933 líneas): geometría (`Linea` `:22`, `simplificar` `:421`, `longitudDe` `:449`, `distanciaASegmento` `:471`); Overpass (`:178-335`), Commons y Wikidata (`:538-666`) y Mapillary (`:769-815`).
- **Qué falla:** `sigueme.ts:9`, `recorrido.ts:3`, `localizadores.ts:4` y `db.ts:3` importan `cerca.ts` por la geometría y dependen del módulo que cambia con la API de Overpass o Mapillary.
- **Evidencia:**
  ```ts
  // src/sigueme.ts:9
  import { longitudDe, simplificar, type Linea } from './cerca.ts';
  ```
- **Por qué importa:** cambiar de proveedor en Cerca toca el fichero del que depende la línea de «Sígueme».
- **Arreglo propuesto:** `src/geometria.ts` (`Linea`, `simplificar`, `longitudDe`, `distanciaASegmento`, `puntoMasCercano`, `cajaAlrededor`) y el formato de cada proveedor fuera del dominio (ARQ-010).
- **Superficie del cambio:** 6 imports y 2 ficheros de pruebas. Riesgo bajo.

### COD-014 · `tema.ts` es un cajón de sastre del que dependen 29 ficheros

- **Gravedad:** Medio
- **Principio:** Cohesión y acoplamiento (SRP)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-006`, `ARQ-007`, `COD-023`
- **Dónde:** `src/tema.ts:1-121`: borde de botones (`:11`) y sombra; registro de imágenes del mapa (`:18-48`, con `...CHINCHETAS_SPOT` de `marcadoresSpot.ts`: 128 chinchetas más 20 PNG propios); `marcadorDeSpot` (`:55-66`), que ahora decide el dibujo con `dibujoDeChincheta`; URLs de teselas (`:89-118`); `zoomParaRadio` (`:69`); reexportaciones de `aspecto.ts` y `paleta.ts`.
- **Qué falla:** cinco razones de cambio sin relación; el mismo símbolo se importa por dos caminos (`colorDe` de `tema` o de `paleta`).
- **Evidencia:** fan-in 29, 12 commits (uno en el rango, `285ebbc`); `grep -c "require(" src/tema.ts` da 20 y `grep -c "require(" src/marcadoresSpot.ts`, 128.
- **Por qué importa:** pasar a MapTiler (PRD) se hace editando el fichero del borde de los botones, y cada cambio de chinchetas toca un módulo del que dependen 29.
- **Arreglo propuesto:** `src/componentes/estilos.ts` (`bordeBotonDe`, `sombra`); `src/marcadores.ts` (los `require` y `marcadorDeSpot`); `src/mapaBase.ts` (`TEMAS_MAPA`); `zoomParaRadio` a `encuadre.ts`; quitar las reexportaciones.
- **Superficie del cambio:** unos 29 imports. Riesgo bajo.

### COD-015 · Editar: 17 estados de formulario y un efecto de carga sin cancelar

- **Gravedad:** Medio
- **Principio:** React
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-004`
- **Dónde:** `src/app/spot/editar.tsx:102-139` (17 `useState`) y `:143-183` (efecto asíncrono).
- **Qué falla:** el formulario reparte un `Spot` en 13 estados sueltos y los vuelve a montar al guardar; el efecto hace `await obtenerSpot`, `await posicionActual` y `await ultimaPosicionConocida` y después `setNombre`… y `router.back()` sin comprobar si la pantalla sigue montada.
- **Evidencia:**
  ```ts
  // src/app/spot/editar.tsx:143-150
  useEffect(() => {
    (async () => {
      if (spotId !== null) {
        const spot = await obtenerSpot(db, spotId);
        if (spot?.fuente) {
          router.back();
  ```
  El efecto siguiente (`:189`) sí usa `vigente`.
- **Por qué importa:** si el usuario sale mientras espera al GPS (hasta un minuto, ADR-0078), `router.back()` vuelve una pantalla de más; cada campo nuevo de Spot añade un estado y dos líneas de copia.
- **Arreglo propuesto:** `useReducer` con un `Borrador` (la unión de COD-004); bandera `vigente` en el efecto, como en `:189`.
- **Superficie del cambio:** `editar.tsx`. Riesgo bajo.

### COD-016 · Claves de ajustes repartidas en 7 ficheros, sin registro común

- **Gravedad:** Bajo
- **Principio:** DRY
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-003`
- **Dónde:** `alrededor.ts:67`, `Aspecto.tsx:18`, `Idioma.tsx:15`, `Localizadores.tsx:74`, `TemaMapa.tsx:12`, `diario.ts:293`, `avisosMarcha.ts:16` y `traccar.ts:41`; `'importado_hasta'` a mano en `db.ts:747` e `importar.ts:25`.
- **Qué falla:** nada impide que dos claves coincidan ni dice cuáles hay.
- **Evidencia:** `grep -rnE "const (AJUSTE|CLAVE)[A-Z_]* = " src | wc -l` da 7.
- **Por qué importa:** la copia de seguridad (T28) tiene que saber qué ajustes copiar.
- **Arreglo propuesto:** `src/ajustes.ts` con `const AJUSTES = {…} as const` y `leerAjuste(db, clave: keyof typeof AJUSTES)`.
- **Superficie del cambio:** 9 ficheros. Riesgo bajo.

### COD-017 · Efectos usados como eventos, con `exhaustive-deps` desactivado

- **Gravedad:** Bajo
- **Principio:** React
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** Nada
- **Dónde:** `index.tsx:530`, `:847` y `:1380`; `[id].tsx:88`; `Inicio.tsx:72`; `SelectorGaleria.tsx:73`.
- **Qué falla:** en 4 casos `version` o `cambios` entran en las dependencias solo para disparar una recarga; en 2 (`index.tsx:847` y `:1380`) el efecto reacciona a un cambio como si fuera un evento.
- **Evidencia:** `grep -rn "eslint-disable" src | wc -l` da 6; los 6 llevan su motivo (en `:847` y `:1380`, en la línea de antes).
- **Por qué importa:** el lint deja de vigilar esas listas; una dependencia real nueva no avisa.
- **Arreglo propuesto:** que el almacén de spots (COD-006) se suscriba a la importación; llamar al encuadre desde el manejador que cambia `zonaCerca` o `fotos`.
- **Superficie del cambio:** 4 ficheros. Riesgo bajo.

### COD-018 · `as` que esconden comprobaciones posibles

- **Gravedad:** Bajo
- **Principio:** Tipos
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-004`
- **Dónde:** `IconoRuta.tsx:18` (`tipo in ICONOS_RUTA ? ICONOS_RUTA[tipo as TipoRuta]`, aunque existe `esTipoRuta`); `tema.ts:64` (clave construida con `as keyof typeof CHINCHETAS_SPOT`); `notificaciones.ts:217`; `db.ts:339` y `:925` (`JSON.parse(...) as Linea[]`).
- **Qué falla:** de 23 `as` y 8 `!`, estos 5 se quitan con guardas que ya existen o con una validación.
- **Evidencia:** script `ast.js tipos` (sección 11) lista los 23 `as`. En el rango, `tema.ts:64` pasó de 8 claves posibles a 128 (`marcador-${color}-${dibujo}`); si `npm run marcadores` no generó una, `CHINCHETAS_SPOT[nombre]` es `undefined` y `tsc` no lo ve. Lo cubre en parte la prueba `tests/iconosDeTipo.test.ts:33-46`, que no prueba `marcadorDeSpot`.
- **Por qué importa:** una chincheta sin generar no se ve y nada avisa.
- **Arreglo propuesto:** `esTipoRuta(tipo) ? ICONOS_RUTA[tipo] : null`; `marcadorDeSpot` con la cámara si `!(nombre in CHINCHETAS_SPOT)`; `esLineas(valor)` en el dominio para el JSON.
- **Superficie del cambio:** 4 ficheros. Riesgo bajo.

### COD-019 · Nombres que no dicen su intención

- **Gravedad:** Bajo
- **Principio:** Nombres
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-004`
- **Dónde:** `db.ts:28` (`actividad` guarda `TipoRuta` y `Actividad`); `comoMedios` en `diario.ts:493` y en `index.tsx:262` con significados distintos; `IconoRuta.tsx` exporta también `IconoCategoria`.
- **Qué falla:** quien lee `spot.actividad` tiene que saber, por ADR-0069, que en una ruta es su tipo.
- **Evidencia:** `esTipoRuta(spot.actividad)` en `editar.tsx:154`, `velocidadMaximaDe(spot.actividad)` en `diario.ts:360` y `esTipoRuta(spot.actividad)` en `iconosDeTipo.ts:43` (nuevo en el rango).
- **Por qué importa:** el error más probable es tratar la clase de Cerca como tipo de ruta.
- **Arreglo propuesto:** `tipoRuta` y `claseCerca` en la entidad de COD-004; `medioDeGaleria` y `medioDeFotoExterna`.
- **Superficie del cambio:** con COD-004. Riesgo bajo.

### COD-020 · Código sin uso y código de desarrollo en producción

- **Gravedad:** Bajo
- **Principio:** YAGNI
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-013`
- **Dónde:** `alrededor.ts:317` (`precargaEnMarcha`, sin uso); 39 exportaciones solo usadas dentro de su fichero (`diario.ts`: `empezarMarcha`, `notificacionGrabacion`, `cerrarSigueme`, `precisionLineaDelSpot`, `redibujarLoGrabado`; `tema.ts`: `ESTILO_MAPA`…); `Inicio.tsx:18` importa `asegurarRutaDePrueba` de `pruebas.ts`.
- **Qué falla:** la API pública es mayor de lo que se usa y lo de desarrollo (ADR-0041) entra en producción, frenado solo por `__DEV__` (`Inicio.tsx:76`).
- **Evidencia:** script `exports.js` (sección 11): 1 sin uso y 39 solo dentro, igual que en la n.º 1.
- **Por qué importa:** cada exportación de más es superficie que mantener al cambiar de adaptador.
- **Arreglo propuesto:** borrar `precargaEnMarcha`, quitar `export` donde solo se usa dentro y cargar `pruebas.ts` con `require` dentro de `if (__DEV__)`.
- **Superficie del cambio:** unos 10 ficheros. Riesgo bajo.

### COD-021 · Hooks que lo exponen todo

- **Gravedad:** Bajo
- **Principio:** ISP
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-002`
- **Dónde:** `Cerca.tsx:320-340` (`useCerca`, 17 miembros, con `setKm`, `setFiltro` y `setElegido`); `Inicio.tsx:255-272` (`useInicio`, 14).
- **Qué falla:** `PantallaMapa` y `gestion.tsx` reciben todo y usan una parte; `useCerca` expone sus `set*`.
- **Evidencia:** `return { activa, zona, km, setKm: cambiarKm, filtro, setFiltro, elementos, cargando, ocupandoMapa, recargar, siguiente, elegido, setElegido, elegir, abrir, cerrar }` (`Cerca.tsx:320-340`).
- **Por qué importa:** cualquier cambio interno de Cerca se ve desde `index.tsx`.
- **Arreglo propuesto:** `useCercaDatos` y `useCercaSeleccion`, sin `set*` públicos.
- **Superficie del cambio:** `Cerca.tsx` e `index.tsx`. Riesgo bajo.

### COD-022 · El adaptador de la galería deja pasar el tipo de la librería

- **Gravedad:** Bajo
- **Principio:** Ley de Demeter (DIP)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-010`
- **Dónde:** `galeria.ts:69-80` (`leerUbicacion`) y `:100-109` (`leerUbicaciones`); consumidores `diario.ts:504`, `:537` e `importar.ts:37-38`.
- **Qué falla:** los casos de uso leen `latitude` y `longitude` del objeto de Expo y lo convierten ellos.
- **Evidencia:**
  ```ts
  // src/importar.ts:37-38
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
- **Dónde:** `src/seguimiento.ts:10` y `:74`.
- **Qué falla:** `seguimiento.ts`, que carga la tarea sin pantalla desde `index.ts` a través de `tareas.ts`, importa `tema.ts` (20 `require` de PNG, más `marcadoresSpot.ts` con 128) solo para `COLORES_CLARO.azul`.
- **Evidencia:**
  ```ts
  // src/seguimiento.ts:10
  import { COLORES_CLARO } from './tema';
  ```
- **Por qué importa:** la tarea de «Sígueme» con la pantalla apagada depende del registro de 148 imágenes, y un cambio en `tema.ts` la arrastra.
- **Arreglo propuesto:** `import { COLORES_CLARO } from './aspecto'`.
- **Superficie del cambio:** 1 línea. Riesgo bajo.

### COD-024 · Dos botones sin el borde común

- **Gravedad:** Bajo
- **Principio:** Convenciones del proyecto
- **Estado:** Nuevo (en la n.º 1 estaba en «Sin verificar»)
- **Relacionado:** Nada
- **Dónde:** `src/componentes/PermisoGaleria.tsx:106` (estilo `boton`, `:139-145`) y `src/componentes/SelectorGaleria.tsx:204` (estilo `boton`, `:306-311`).
- **Qué falla:** `CLAUDE.md` («Diseño: todos los botones llevan el borde azul oscuro común, `bordeBotonDe(colores)`») y ADR-0045 («Todos los botones comparten borde desde un único sitio»); estos dos botones azules de acción («permitir» la galería y guardar la selección) no lo llevan. Los otros 8 ficheros con `Pressable` sin `bordeBotonDe` que listó la n.º 1 son filas, enlaces, el asa del panel, chips con su propio borde o la flecha de volver: no son botones.
- **Evidencia:**
  ```ts
  // src/componentes/SelectorGaleria.tsx:306-311
  boton: {
    alignItems: 'center',
    backgroundColor: colores.azul,
    paddingVertical: 16,
    borderRadius: 999,
  },
  ```
  Comando: para cada fichero de `src/app` y `src/componentes` con `<Pressable` y sin `bordeBotonDe`, `grep -n -A3 "<Pressable"` (sección 11).
- **Por qué importa:** cambiar el borde de los botones (ADR-0045 lo quería en un solo sitio) no llega a estos dos.
- **Arreglo propuesto:** añadir `bordeBotonDe(colores)` a los dos estilos `boton`. Es un cambio visual: preguntar antes al usuario (H1).
- **Superficie del cambio:** 2 ficheros. Riesgo bajo.

### COD-025 · Restos de decisiones sustituidas

- **Gravedad:** Bajo
- **Principio:** YAGNI (Nombres)
- **Estado:** Nuevo
- **Relacionado:** `ARQ-014`
- **Dónde:**
  - el parámetro `cerca`: `src/parametrosMapa.ts:4` y `:25`, `src/navegacionMapa.ts:16`, `src/app/mapa.tsx:7-10` y `tests/parametrosMapa.test.ts:6-7`, `:12` y `:30`; `src/app/index.tsx:302` no lo lee;
  - el comentario de `src/app/spot/editar.tsx:119`: «uno al azar de los 5».
- **Qué falla:** ADR-0071 («Cerca solo a petición del usuario») quitó la apertura de Cerca por el enlace `cerca=1` «y sus estados auxiliares», pero el parámetro se sigue leyendo, validando, reenviando y probando, y nadie lo usa. ADR-0105 pasó de 5 a 7 colores (`paleta.ts:36`), y el commit `285ebbc` cambió dos comentarios de `editar.tsx` (`:578` y `:894`) pero no el de `:119`.
- **Evidencia:**
  ```ts
  // src/app/index.tsx:302
  const { spot, lat, lon, situar, entrada } = leerPeticionMapa(useLocalSearchParams());
  // src/parametrosMapa.ts:25
  cerca: parametros.cerca === '1' ? '1' : undefined,
  ```
  `grep -rn "cerca=1\|cerca: '1'" src` solo da un comentario (`alrededor.ts:71`): nada produce el parámetro.
- **Por qué importa:** quien lea `parametrosMapa.ts` y su prueba cree que el enlace `daspot://mapa?cerca=1` hace algo; el comentario contradice el código que tiene debajo.
- **Arreglo propuesto:** quitar `cerca` de `ParametrosMapa`, `leerPeticionMapa`, `irAlMapa`, `mapa.tsx` y la prueba; corregir el comentario («de los 7»).
- **Superficie del cambio:** 5 ficheros. Riesgo bajo.

### COD-026 · La ficha antigua del mapa no se puede abrir, pero ramifica `PantallaMapa` en 66 sitios

- **Gravedad:** Bajo
- **Principio:** YAGNI (KISS)
- **Estado:** Nuevo
- **Relacionado:** `COD-002`, `COD-006`
- **Dónde:** `src/app/index.tsx`: el estado `ficha`; `mostrarFicha` (`:939-949`) y `mostrarFichaGlobal` (`:951-958`), los dos únicos sitios que le dan un valor no nulo (`:943` y `:954`); `refrescarFicha` (`:1034-1043`); `CabeceraFicha` (`:3039-3108`) y `CuerpoFicha` (`:3109-3158`), montados en `:2579-2616`.
- **Qué falla:** `mostrarFicha` solo se llama si la ficha ya está abierta (`:1035-1038` y `:1469-1472`), y `mostrarFichaGlobal` solo desde `refrescarFicha` (`:1041`). Nada abre la ficha, así que `ficha` es siempre `null`, y estas 66 referencias son ramas muertas: `idDespejado` (`:355`), las tres llamadas a `refrescarFicha` (`:1098`, `:1140`, `:1607`), el JSX de `:2578-2616` y los estilos.
- **Evidencia:** `grep -n "setFicha(" src/app/index.tsx` da 15 llamadas, 13 con `null`; `grep -n "mostrarFicha\b\|mostrarFichaGlobal\|refrescarFicha" src/app/index.tsx` da los llamantes citados; `grep -n "ficha" src/app/index.tsx | wc -l` da 66.
- **Por qué importa:** ADR-0067 y ADR-0070 aceptan «conservar el código hasta que el usuario decida» (sección 7), pero los cambios posteriores siguen añadiendo ramas sobre esa ficha (ADR-0100 en `idDespejado`, ADR-0102 en el refresco), y el PRD (RF-05: «tocar abre una ficha con miniaturas») y ADR-0100 la describen como si se abriera. Eso ya hizo contar mal las lecturas de COD-006 en la n.º 1. Cada cambio del mapa paga ramas que no se ejecutan nunca.
- **Arreglo propuesto:** preguntar al usuario (H2: no se quita una función de una pantalla sin su decisión): (a) darle una entrada a la ficha o (b) llevar `CabeceraFicha` y `CuerpoFicha` a `src/componentes/FichaSpot.tsx`, sin montar, y quitar de `PantallaMapa` el estado `ficha` y sus ramas. Después, actualizar RF-05 o ADR-0100.
- **Superficie del cambio:** `index.tsx` y 1 componente nuevo. Riesgo bajo con (b), porque son ramas que no se ejecutan.

## 6. Seguimiento de la revisión anterior

Todos los hallazgos abiertos de la [revisión n.º 1](../2026-11-20/code-review.md), sin saltarse ninguno. Ninguno tiene commit de arreglo: `git log 6e547fb..HEAD` solo tiene `285ebbc` (las chinchetas, los 7 colores y los agentes) y `d7dfa9f` (documentación). La tabla «Estado de la corrección» de la [síntesis n.º 1](../2026-11-20/synthesis-review.md) los tiene todos «Pendiente».

| ID | Título | Desde | Gravedad | Estado ahora | Corregido en | Evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| COD-001 | El caso de uso central llama directamente a la cámara, al GPS y al sistema | n.º 1 · 2026-11-20 | Crítico | Sigue | — | `src/diario.ts:2-5` |
| COD-002 | `PantallaMapa`: un componente de unas 2.740 líneas con 36 estados | n.º 1 · 2026-11-20 | Alto | Sigue | — | `src/app/index.tsx:296-3038`; 36 `useState` |
| COD-003 | Casos de uso y acceso a datos dentro de componentes | n.º 1 · 2026-11-20 | Alto | Sigue | — | `src/componentes/EnMarcha.tsx:91-95` |
| COD-004 | Las entidades viven en `db.ts` y el tipo `Spot` admite estados imposibles | n.º 1 · 2026-11-20 | Alto | Sigue | — | `src/db.ts:15-46` |
| COD-005 | Spot, ruta y Global se distinguen con ramas repartidas por 13 ficheros | n.º 1 · 2026-11-20 | Alto | Sigue | — | 52 en 13 ficheros; 13 de `'global'` |
| COD-006 | Los spots se leen y se guardan en dos sitios | n.º 1 · 2026-11-20 | Alto | Sigue (evidencia corregida: 2 lecturas alcanzables, no 3) | — | `src/app/index.tsx:1604-1607` |
| COD-007 | Ningún caso de uso ni adaptador tiene pruebas | n.º 1 · 2026-11-20 | Alto | Sigue | — | `tests/`: 14 módulos del dominio |
| COD-008 | Errores tragados y mensajes de error crudos ante el usuario | n.º 1 · 2026-11-20 | Medio | Sigue | — | `src/errores.ts:1-3`; 41 llamadas |
| COD-009 | 69 colores fijos en 15 ficheros | n.º 1 · 2026-11-20 | Medio | Sigue | — | `grep` de la sección 11: 69 |
| COD-010 | Cálculos y reglas repetidos | n.º 1 · 2026-11-20 | Medio | Sigue | — | `grep -rnE "111[_]?320" src`: 4 |
| COD-011 | Lógica pura atrapada en ficheros `.tsx` | n.º 1 · 2026-11-20 | Medio | Sigue | — | `src/app/index.tsx:210-289` |
| COD-012 | Cuatro mecanismos distintos de estado global | n.º 1 · 2026-11-20 | Medio | Sigue | — | 11 `let`/`var` de módulo |
| COD-013 | `cerca.ts` mezcla la geometría con cuatro proveedores | n.º 1 · 2026-11-20 | Medio | Sigue | — | `src/sigueme.ts:9` |
| COD-014 | `tema.ts` es un cajón de sastre del que dependen 29 ficheros | n.º 1 · 2026-11-20 | Medio | Sigue | — | `src/tema.ts:1-121`; fan-in 29 |
| COD-015 | Editar: 17 estados y un efecto de carga sin cancelar | n.º 1 · 2026-11-20 | Medio | Sigue | — | `src/app/spot/editar.tsx:143-150` |
| COD-016 | Claves de ajustes repartidas en 7 ficheros | n.º 1 · 2026-11-20 | Bajo | Sigue | — | 7 definiciones |
| COD-017 | Efectos usados como eventos, con `exhaustive-deps` desactivado | n.º 1 · 2026-11-20 | Bajo | Sigue | — | 6 `eslint-disable` |
| COD-018 | `as` que esconden comprobaciones posibles | n.º 1 · 2026-11-20 | Bajo | Sigue | — | `src/tema.ts:64`, `src/componentes/IconoRuta.tsx:18` |
| COD-019 | Nombres que no dicen su intención | n.º 1 · 2026-11-20 | Bajo | Sigue | — | `src/db.ts:28` |
| COD-020 | Código sin uso y código de desarrollo en producción | n.º 1 · 2026-11-20 | Bajo | Sigue | — | `src/alrededor.ts:317`; `src/componentes/Inicio.tsx:18` |
| COD-021 | Hooks que lo exponen todo | n.º 1 · 2026-11-20 | Bajo | Sigue | — | `src/componentes/Cerca.tsx:320-340` |
| COD-022 | El adaptador de la galería deja pasar el tipo de la librería | n.º 1 · 2026-11-20 | Bajo | Sigue | — | `src/importar.ts:37-38` |
| COD-023 | El adaptador de grabación carga el registro de marcadores | n.º 1 · 2026-11-20 | Bajo | Sigue | — | `src/seguimiento.ts:10` |

## 7. Deuda reconocida

Desviaciones de un principio que un ADR o el PRD aceptan a propósito. No son hallazgos mientras su justificación siga en pie; si ya no, pasan a hallazgo.

| Desviación | ADR o PRD | ¿Sigue justificada? | Por qué |
| --- | --- | --- | --- |
| Puertos implícitos (las funciones de cada módulo, sin interfaces) | ADR-0011 «Decisión» | Sí para `db`, `galeria`, `notificaciones` y `traccar`; no para cámara y ubicación | La condición de salida (publicación o cámara propia) no se cumple: `grep -rn "VisionCamera\|vision-camera\|cloudflare\|posthog" src package.json` no da nada. Cámara y ubicación no tienen módulo propio (COD-001) |
| Sin pruebas automáticas de pantallas | ADR-0021 «Consecuencias» | Sí | No cubre los casos de uso, que tampoco tienen pruebas (COD-007) |
| `version` como dependencia que solo dispara la recarga | ADR-0021 «Decisión» | Sí | 4 de los 6 `eslint-disable`; los otros 2 llevan su motivo (COD-017) |
| Lo del mapa con `COLORES_CLARO` | ADR-0093, `CLAUDE.md` | Sí | No cubre los `'#fff'` del mapa (`index.tsx:2181`, `:2280`, `:2295`, `:2340`, `:2370`, `:2388`), que van a COD-009 |
| Idioma elegido en `globalThis` | P23 (`textos/index.ts:20-24`) | Sí, pero sin ADR | Evita que la recarga en caliente deje los avisos en castellano; lo decide un problema resuelto, no un ADR (ARQ-015) |
| Fondos oscuros semitransparentes bajo los iconos de las fotos | ADR-0028, ADR-0032 | No como color fijo | ADR-0093, posterior, pide llevarlos a `Colores` (COD-009) |
| `src/marcadoresSpot.ts` generado | ADR-0104 | Sí | Cabecera «no se edita a mano» (`marcadoresSpot.ts:1`); solo lo cambió `285ebbc`, junto con su generador; `tests/iconosDeTipo.test.ts:33-46` comprueba que está completo |
| La ficha antigua del mapa se conserva sin entrada | ADR-0067 («Su código se conserva hasta que el usuario decida») y ADR-0070 («Sigue pendiente decidir su uso») | En parte | Cubre conservar `CabeceraFicha` y `CuerpoFicha`; no cubre que `PantallaMapa` siga ramificando sobre `ficha` ni que ADR-0100 y el PRD la describan como alcanzable (COD-026) |
| Formato de Overpass, Commons y Mapillary en el dominio | ADR-0054 («Dominio puro: `src/cerca.ts`: consultas, lectura de Overpass y Commons») | No | El PRD manda y dice que el dominio no conoce «ningún servicio externo» (`docs/prd.md:198`); ARQ-010 y COD-013 |

## 8. Orden de mejora

1. **COD-001** — **Objetivo:** sacar cámara, ubicación y geocodificador de `diario.ts` a adaptadores y pasarlos como dependencias. **Por qué primero:** es la regla de dependencias en el núcleo, prepara la cámara de la fase 2 y desbloquea las pruebas.
2. **COD-007** — **Objetivo:** pruebas de `diario.ts` e `importar.ts` con un repositorio falso, y de `db.ts` con `node:sqlite` (empezando por `eliminarSpot`, que cambió con ADR-0103 sin prueba). **Por qué primero:** con COD-001 hecho es barato y protege las reglas antes de tocar las pantallas.
3. **COD-004** — **Objetivo:** las entidades al dominio, con `Spot` como unión discriminada. **Por qué primero:** `tsc` guía el cambio; COD-005, COD-018 y COD-019 dependen de él.
4. **COD-026, COD-006 y COD-003** — **Objetivo:** que el usuario decida sobre la ficha antigua, una sola fuente de spots y casos de uso fuera de los componentes. **Por qué primero:** quita ramas muertas y la causa de P28 y P29, y deja `PantallaMapa` lista para partirla.
5. **COD-002** — **Objetivo:** partir `PantallaMapa` en hooks y capas. **Por qué primero:** con lo anterior hecho, el reparto es mecánico.

## 9. Fuera de alcance

Fallos de lógica, seguridad o datos vistos de paso, para el `adversarial-revisor`. Sin investigar.

- `src/componentes/IconoRuta.tsx:18`: `tipo in ICONOS_RUTA` también es cierto con `'toString'` o `'constructor'` (sigue desde la n.º 1).
- `src/db.ts:587` (ya con commit, `285ebbc`, ADR-0103): `eliminarSpot` ya no pone `asignado_a_mano = 0`; comprobar que `reasignarPorGps` (`diario.ts:484`) recoloca lo que dice el comentario de `db.ts:570-574`.
- `src/diario.ts:190` y `:479`: `borrarFicheros(uris)` sin `await` tras borrar en la base de datos.
- `src/tareas.ts:10`: `openDatabaseAsync(NOMBRE_BD)` en cada lote de posiciones de «Sígueme».
- `src/errores.ts:1-3` y sus 41 usos: `e.message` crudo podría enseñar URLs del servidor Traccar o rutas de ficheros.
- `src/traccar.ts:138`, `:156` y `:198`: casts del JSON del servidor.
- PRD RF-05 («tocar abre una ficha con miniaturas») y ADR-0100 («con su ficha»): en el código ninguna acción abre la ficha (COD-026). Es comportamiento: comprobar con el usuario qué es lo correcto.
- `src/app/index.tsx:2161`: `<Images images={IMAGENES_MAPA} />` registra en MapLibre 148 imágenes a la vez (128 chinchetas desde ADR-0104); memoria sin medir.

## 10. Sin verificar

- **`useCallback` y `useMemo` de adorno:** sin medir. **Cómo comprobarlo:** React DevTools en una versión de producción (P17).
- **Coste de las 2 lecturas de `listarSpots` tras una foto desde Global** (COD-006) y **de registrar 148 imágenes en el mapa:** sin medir. **Cómo comprobarlo:** perfil de una versión release en el móvil.
- **Textos fijos (R11):** se buscaron en `JSXText`, props de texto, `Alert.alert` y `new Error` con literales (script `textos.js`); los montados con plantillas en otros sitios no se revisaron uno a uno.
- **Que `src/marcadoresSpot.ts` sea exactamente la salida del generador:** no se ejecutó `npm run marcadores` (escribiría ficheros). **Cómo comprobarlo:** ejecutarlo en una copia y hacer `git diff`.
- **Si `assets/logo.png`, que usan las pestañas de Inicio (`Inicio.tsx:378` y `:421`), es el logo antiguo de ADR-0024 o el nuevo de ADR-0098:** no se miró la imagen. **Cómo comprobarlo:** abrirla y compararla con `assets/marca-claro.png`.

## 11. Comandos ejecutados

| Comando | Resultado |
| --- | --- |
| `date +%F` · `git rev-parse --short HEAD` · `git branch --show-current` · `git status --short \| wc -l` | 2026-11-22 · `d7dfa9f` · `feat/captura-foto-gps` · 13 (0 en `src`, `tests`, `scripts`, `plugins`, `index.ts`, `package.json`, `app.json`, `docs/adr`, `docs/prd.md`: `git status --short -- <esos> \| wc -l` da 0) |
| `git log --oneline 6e547fb..HEAD` | `d7dfa9f` (docs) y `285ebbc` (chinchetas, 7 colores, agentes) |
| `git diff --stat 6e547fb..HEAD -- src tests scripts plugins index.ts` | 11 ficheros, +477/−86 (8 de `src/`, 2 de `tests/`, 1 de `scripts/`) |
| `npx tsc --noEmit` | Salida 0, sin errores |
| `npm test` | 217 pruebas, 68 suites; 217 pasan, 0 fallan |
| `CI=1 npx expo lint` | Salida 0, sin errores ni avisos |
| `find src -type f \( -name "*.ts" -o -name "*.tsx" \) ! -name marcadoresSpot.ts \| xargs wc -l \| sort -rn` | 22.285 líneas en 78 ficheros; 19 de más de 400 y 7 de más de 800 |
| `for f in $(find src/app src/componentes -name "*.tsx"); do grep -c` de `useState[<(]`, `useEffect(`, `useFocusEffect(`, `useRef[<(]`, `useCallback(`, `useMemo(` | `index.tsx` 36/11/4/15/9/9; `editar.tsx` 17/2/0/3/0/0; `Cerca.tsx` 12/0/1/4/9/1 |
| `node ast.js tipos` (API de `typescript`: `AsExpression` sin `as const`, `NonNullExpression`, `AnyKeyword` sobre `src/**/*.ts(x)` sin `marcadoresSpot.ts`) | 23 `as`, 8 `!`, 0 `any` |
| `node ast.js catch` (`CatchClause` y `.catch(fn)` según el cuerpo) | 8 vacíos, 9 `.catch(() => {})`, 11 solo registran, 35 devuelven un valor, 75 con más tratamiento |
| `grep -rn "eslint-disable\|@ts-" src index.ts` | 6 `eslint-disable`, 0 `@ts-` |
| `grep -rn "mensaje(" src \| grep -v "^src/errores.ts" \| wc -l` | 41 |
| `grep -hoE "from '\.\./src/[^']+'" tests/*.ts \| sort \| uniq -c` | 14 módulos, todos del dominio |
| `grep -rnE "['\"\`]#[0-9a-fA-F]{3,8}['\"\`]\|rgba?\(" src/app src/componentes \| wc -l` y `grep -rcE … \| grep -v ":0$"` | 69 en 15 ficheros (14 son `color="#…"` con comillas dobles) |
| `grep -rnE "111[_]?320" src \| wc -l` · `grep -rn "externa: { fuente" src \| wc -l` | 4 · 3 |
| `grep -rnoE "tipo [!=]== '(ruta\|spot)'" src \| wc -l` · `grep -rloE … \| wc -l` · `grep -rnoE "[!=]== 'global'" src \| wc -l` | 52 · 13 · 13 |
| `grep -rnE "^let \|^var " src \| wc -l` | 11 |
| `grep -r "db: SQLiteDatabase" src --include=*.ts --include=*.tsx \| grep -v "^src/db.ts" \| wc -l` · `grep -rl "useSQLiteContext()" src/app src/componentes \| wc -l` | 37 · 13 |
| `grep -c "Location\." src/diario.ts` · `grep -c "ImagePicker\." src/diario.ts` · `grep -cE "db: SQLiteDatabase" src/diario.ts` | 20 · 2 · 21 |
| `node exports.js` (exportaciones de `src/` fuera de `app/` y `textos/`, buscadas con `\b` en `src`, `tests`, `scripts` e `index.ts`) | 1 sin uso (`precargaEnMarcha`) y 39 solo dentro |
| `for f in $(grep -rl "<Pressable" src/app src/componentes); do grep -q bordeBotonDe $f \|\| grep -n -A3 "<Pressable" $f; done` | 10 ficheros; 2 botones reales sin borde (COD-024), el resto filas, enlaces, asa, chips y volver |
| `grep -n "setFicha(\|mostrarFicha\|mostrarFichaGlobal\|refrescarFicha" src/app/index.tsx` · `grep -n "ficha" src/app/index.tsx \| wc -l` | Solo `:943` y `:954` dan valor no nulo, y solo se alcanzan con la ficha ya abierta · 66 |
| `grep -n "cerca" src/parametrosMapa.ts src/navegacionMapa.ts src/app/mapa.tsx tests/parametrosMapa.test.ts` · `sed -n 302p src/app/index.tsx` | Se lee y reenvía; `index.tsx:302` no lo usa |
| `git log --format= --name-only -- src \| sort \| uniq -c \| sort -rn \| head` · `git log --oneline \| wc -l` | `mapa.tsx` 18, `index.tsx` 15, `db.ts` 13, `[id].tsx` 13, `tema.ts` 12, `editar.tsx` 12, `diario.ts` 10 · 47 commits (29 tocan `src/`) |
| `node grafo.js matriz\|fan\|ciclos` (script de la sección 12 de la [arquitectura n.º 2](architecture-review.md)) | Fan-out `index.tsx` 38, `[id].tsx` 22, `Inicio.tsx` 20; fan-in `tema.ts` y `Aspecto.tsx` 29, `db.ts` 22; 0 ciclos |

Scripts auxiliares (en la carpeta temporal de la sesión; se reproducen con `node <script>` desde la raíz del repositorio):

- `ast.js`: recorre `src/**/*.ts(x)` con `ts.createSourceFile` y cuenta `AsExpression` (sin `as const`), `NonNullExpression`, `AnyKeyword`, `CatchClause` (vacío o solo `console.*`) y `.catch(fn)` según su cuerpo (vacío, solo `console.*`, o un literal `undefined|null|false|true|[]|0|''`).
- `exports.js`: para cada `export (async )?(function|const|let|type|interface|class|enum) X` de `src/` (sin `app/` ni `textos/`), busca `\bX\b` en los demás ficheros de `src/`, `tests/`, `scripts/*.mjs` e `index.ts`; si no aparece, lo cuenta como «sin uso» (1 aparición en su fichero) o «solo dentro».
- `textos.js`: con la API de `typescript`, `JsxText` con letras, props `accessibilityLabel|placeholder|title|label|accessibilityHint` con literal, `Alert.alert` con literal y `new Error` con literal o plantilla, fuera de `src/textos/`.


