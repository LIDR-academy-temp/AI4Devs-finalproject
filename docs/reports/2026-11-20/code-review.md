# Revisión de código n.º 1 — 2026-11-20

<!-- Plantilla del agente adversarial-code-architecture-reviewer. Se copia a docs/reports/code-review-<AAAA-MM-DD>.md y se rellena. Una vez escrito no se reescribe: de él solo cambian después «Estado» y «Siguiente», como en los ADR. No se quita ninguna sección: si no hay nada, «Nada». -->

| Campo | Valor |
| --- | --- |
| Revisión | n.º 1 |
| Fecha | 2026-11-20 |
| Estado | Sustituida por la [n.º 2](../2026-11-22/code-review.md) |
| Commit | `6e547fb` en `feat/captura-foto-gps` (149 ficheros sin commit, revisados tal como están en disco; en `src/`, `tests/` y `scripts/`: 8 modificados y 3 nuevos) |
| Alcance | Todo el sistema |
| Anterior | Ninguna (primera revisión) |
| Siguiente | [n.º 2 · 2026-11-22](../2026-11-22/code-review.md) |
| Pareja | [Arquitectura n.º 1](architecture-review.md) |
| Síntesis | [Síntesis n.º 1](synthesis-review.md): prólogo y estado de la corrección |
| Veredicto | **RECHAZADO** (anterior: ninguno) |
| Hallazgos | 1 críticos, 6 altos, 8 medios, 8 bajos |
| Desde la anterior | 0 corregidos, 0 siguen, 0 empeoran, 23 nuevos, 0 pasan a deuda aceptada |

## 1. Resumen

El dominio (14 módulos) está limpio: no importa nada de fuera, es determinista y tiene prueba en los 14 (217 pruebas pasan; `tsc` y `lint` sin errores). Todo lo demás incumple los principios. El caso de uso central, `src/diario.ts`, habla directamente con la cámara, el GPS y el sistema (COD-001). La pantalla del mapa es un único componente de unas 2.740 líneas, con 36 `useState` (COD-002). Las pantallas guardan lógica de casos de uso y acceso a datos (COD-003), y los tipos de entidad viven en el adaptador SQLite (COD-004). Los casos de uso y los adaptadores no tienen ninguna prueba (COD-007). Al ser la primera revisión, no hay tendencia: esto es la línea base.

## 2. Cambios desde la revisión anterior

Nada.

## 3. Principios

| Principio | Estado | Evidencia (fichero:línea o métrica) | Hallazgos | Tendencia |
| --- | --- | --- | --- | --- |
| SRP | Incumple | `src/app/index.tsx:296-3038`: un componente de unas 2.740 líneas, con 47 funciones internas, 17 `<Layer>` y 10 `<GeoJSONSource>`. Lógica de casos de uso en `EnMarcha.tsx:91-104`, `Localizadores.tsx:57-266`, `Cerca.tsx:98-341` e `Inicio.tsx:40-273`. `cerca.ts` (933 líneas) y `tema.ts` mezclan razones de cambio | COD-002, COD-003, COD-013, COD-014 | nuevo |
| OCP | Parcial | Tipos de ruta, categorías, idiomas y temas en tablas (`asignacion.ts:21-36`, `iconosDeTipo.ts:7-29`, `sigueme.ts:60-66` y `:169`, `tema.ts:97`, `textos/index.ts:16`), con `tsc` comprobando los textos. Pero spot o ruta se decide en 52 `tipo === 'ruta'\|'spot'` repartidos por 13 ficheros (25 en `index.tsx`) | COD-005 | nuevo |
| LSP | Incumple | Global tiene 3 representaciones: `null` (`[id].tsx:53`), `'global'` (`index.tsx:347`) y `{ tipo: 'global' }` (`index.tsx:200-202`), con 13 comprobaciones `=== 'global'`. Spot y ruta comparten un tipo con campos que solo valen para uno (`db.ts:15-46`) | COD-005, COD-004 | nuevo |
| ISP | Parcial | Props: como mucho 11 (`LineaTemporal.tsx:48`). Hooks: `useCerca` devuelve 17 miembros (`Cerca.tsx:320-340`) y `useInicio` 14 (`Inicio.tsx:255-272`) | COD-021 | nuevo |
| DIP | Incumple | `diario.ts:2-5` importa `expo-image-picker`, `expo-location` y `react-native`. 37 firmas fuera de `db.ts` reciben `SQLiteDatabase`. Hay 0 puertos (`grep -rnE "Port\b\|interface " src` no da nada). `galeria.ts:69-80` devuelve el tipo de la librería | COD-001, COD-004, COD-022 | nuevo |
| KISS | Incumple | Para que las lecturas del mapa no se pisen hay 5 refs y un contador (`index.tsx:448-451`, `:537`, `:562`; P29 y ADR-0102). El estado global usa 4 mecanismos distintos | COD-006, COD-012 | nuevo |
| DRY | Incumple | `METROS_POR_GRADO` 4 veces; la regla de visitas y la de portada, en SQL y en TypeScript; dos formateadores de distancia con reglas distintas; 7 conversiones `{latitude, longitude}` | COD-010, COD-016 | nuevo |
| YAGNI | Parcial | `precargaEnMarcha` (`alrededor.ts:317`) no se usa. 39 exportaciones solo se usan dentro de su fichero. Código de desarrollo importado por un componente de producción (`Inicio.tsx:18`) | COD-020 | nuevo |
| Ley de Demeter | Parcial | `ultima.coords.latitude` y `u.latitude` de objetos de Expo leídos en el caso de uso (`diario.ts:504`, `:581`; `importar.ts:37-38`) | COD-022 | nuevo |
| Cohesión y acoplamiento | Incumple | Fan-out: `index.tsx` 38, `Inicio.tsx` 20. Fan-in: `tema.ts` 29 (con 11 commits) y `db.ts` 22 (con 12 commits). Ciclos de ficheros: 0 | COD-013, COD-014, COD-023 | nuevo |
| Funciones puras e inmutabilidad | Parcial | El dominio no usa `Date.now`, `Math.random` sin inyectar ni `let` de módulo. Fuera del dominio hay 11 `let` de módulo (`grep -rnE "^let \|^var " src`) y estado en `globalThis` | COD-012 | nuevo |
| Errores | Incumple | 8 `catch` vacíos, 9 `.catch(() => {})`, 11 que solo registran y 35 `.catch(() => valor)`. 41 sitios muestran `mensaje(e)` tal cual, sin pasar por `textos()` | COD-008 | nuevo |
| Tipos | Parcial | `strict`, 0 `any`, 0 `@ts-ignore`; 23 `as` y 8 `!` (AST). `Spot` admite estados imposibles: una ruta con `categoria` o un spot con `actividad: 'barco'` | COD-004, COD-018 | nuevo |
| Nombres | Parcial | 0 identificadores con «ñ» y 5 dudosos en inglés (`e`, `error`, `props`, `item`, `items`). `actividad` guarda dos conceptos (`db.ts:28`); `comoMedios` tiene dos significados | COD-019 | nuevo |
| Pruebas y testabilidad | Incumple | Módulos con prueba: dominio 14/14, casos de uso 0/4, adaptadores 0/7. 0 adaptadores falsos, aunque el PRD dice que el dominio se prueba con ellos. Lógica pura atrapada en ficheros `.tsx` | COD-007, COD-011 | nuevo |
| React | Incumple | 36 `useState`, 11 `useEffect` y 15 `useRef` en `PantallaMapa`; 17 `useState` en `EditarSpot`. Hay un efecto asíncrono sin cancelar (`editar.tsx:143-183`), 6 `exhaustive-deps` desactivados y el mismo estado de spots en dos sitios | COD-002, COD-006, COD-015, COD-017 | nuevo |
| Convenciones del proyecto | Parcial | Textos: cumple (R11). Iconos por familia: cumple (0 imports de `'@expo/vector-icons'`). `crearEstilos`/`useEstilos`: cumple salvo `AvisoOsm.tsx:39`, que va sobre el mapa con `COLORES_CLARO` y está permitido. Colores: 69 fijos en 15 ficheros. `bordeBotonDe`: falta en 10 ficheros con `Pressable` (sin verificar si son botones) | COD-009 | nuevo |

## 4. Métricas

Cada métrica lleva su comando, para repetirla y comparar. «Anterior» sale de la revisión anterior.

| Métrica | Valor | Anterior | Comando | Umbral |
| --- | --- | --- | --- | --- |
| Líneas de `src/` (sin generados) | 22.285 (78 ficheros) | — | `find src -type f \( -name "*.ts" -o -name "*.tsx" \) ! -name marcadoresSpot.ts \| xargs wc -l \| tail -1` | — |
| Ficheros de más de 400 líneas | 19 (7 son diccionarios de `src/textos/`) | — | `… \| xargs wc -l \| awk '$2!="total" && $1>400'` | 0 |
| Ficheros de más de 800 líneas | 7 | — | `… \| xargs wc -l \| awk '$2!="total" && $1>800' \| wc -l` | 0 |
| Fichero más grande | `src/app/index.tsx` (3.752 líneas) | — | `… \| xargs wc -l \| sort -rn \| head -2` | ≤ 800 |
| Componente con más `useState` | `src/app/index.tsx`, `PantallaMapa` (36) | — | `grep -c "useState[<(]" <fichero>` en cada fichero de `src/` | ≤ 10 |
| Componente con más `useEffect` | `src/app/index.tsx`, `PantallaMapa` (11, más 3 `useFocusEffect`) | — | `grep -c "useEffect(" <fichero>` | ≤ 5 |
| `any` / `as` / `!` / `@ts-ignore` / `eslint-disable` | 0 / 23 / 8 / 0 / 6 (los 6 con su motivo en un comentario) | — | `node -` con la API de `typescript` (`AsExpression` sin `as const`, `NonNullExpression`, `AnyKeyword`) sobre `src/**/*.ts(x)` sin `marcadoresSpot.ts`; `grep -rn "eslint-disable\|@ts-" src` | 0 sin justificar |
| `catch` vacíos o que solo registran | 28: 8 bloques vacíos (todos comentados), 9 `.catch(() => {})` y 11 que solo hacen `console.warn`. Además, 35 `.catch(() => undefined\|null\|false\|[])` | — | `node -` con la API de `typescript` (`CatchClause` y `.catch(fn)` según el cuerpo) | 0 |
| Módulos con prueba / módulos por capa | dominio 14/14 · casos de uso 0/4 · adaptadores 0/7 | — | `grep -hoE "from '\.\./src/[^']+'" tests/*.ts \| sort \| uniq -c` | dominio 100 % |
| Pruebas (`npm test`) | 217 pasan, 0 fallan (68 suites) | — | `npm test` | 0 fallan |
| `npx tsc --noEmit` | sin errores | — | `npx tsc --noEmit` | 0 |
| `npx expo lint` | 0 errores, 0 avisos | — | `CI=1 npx expo lint` | 0 errores |

Ficheros de más de 400 líneas, de mayor a menor:

| Fichero | Líneas | Anterior | Capa |
| --- | --- | --- | --- |
| `src/app/index.tsx` | 3.752 | — | Pantalla |
| `src/componentes/Localizadores.tsx` | 1.096 | — | Componente |
| `src/db.ts` | 1.065 | — | Adaptador |
| `src/componentes/Cerca.tsx` | 1.049 | — | Componente |
| `src/app/spot/editar.tsx` | 1.013 | — | Pantalla |
| `src/componentes/Inicio.tsx` | 957 | — | Componente |
| `src/cerca.ts` | 933 | — | Dominio |
| `src/diario.ts` | 685 | — | Caso de uso |
| `src/app/spot/[id].tsx` | 654 | — | Pantalla |
| `src/alrededor.ts` | 506 | — | Caso de uso |
| `src/textos/es.ts` | 487 | — | Sin capa (textos) |
| `src/textos/fr.ts` | 457 | — | Sin capa (textos) |
| `src/textos/pl.ts` | 455 | — | Sin capa (textos) |
| `src/textos/de.ts` | 454 | — | Sin capa (textos) |
| `src/sigueme.ts` | 454 | — | Dominio |
| `src/componentes/LineaTemporal.tsx` | 450 | — | Componente |
| `src/textos/nb.ts` | 444 | — | Sin capa (textos) |
| `src/textos/en.ts` | 444 | — | Sin capa (textos) |
| `src/textos/da.ts` | 444 | — | Sin capa (textos) |

## 5. Hallazgos

Del más grave al menos. ID `COD-NNN`, incremental entre revisiones; un hallazgo que sigue abierto conserva su ID. Aquí van los abiertos (nuevos, que siguen o que empeoran); los corregidos solo aparecen en la sección 6.

### COD-001 · El caso de uso central llama directamente a la cámara, al GPS y al sistema

- **Gravedad:** Crítico
- **Principio:** DIP (SRP)
- **Estado:** Nuevo
- **Relacionado:** `ARQ-001`, `ARQ-004`
- **Dónde:** `src/diario.ts:2-5` (imports); `:80-147` (`hacerCaptura`); `:155-159` (`abrirCamaraDelMovil`); `:274-279` (`empezarSigueme`); `:527-612` (posición); `:628-685` (geocodificador). También `src/alrededor.ts:3`, `src/importar.ts:1` y `src/pruebas.ts:4` (`SQLiteDatabase`).
- **Qué falla:** `diario.ts` es el caso de uso del que dependen 11 módulos. Importa tres librerías del móvil y cuatro adaptadores concretos (`db`, `externos`, `galeria`, `seguimiento`), y además contiene él mismo el adaptador de la cámara, el de la ubicación y el del geocodificador.
- **Evidencia:**
  ```ts
  // src/diario.ts:2-5
  import * as ImagePicker from 'expo-image-picker';
  import * as Location from 'expo-location';
  import type { SQLiteDatabase } from 'expo-sqlite';
  import { Linking } from 'react-native';
  // src/diario.ts:81 y :92
  const permisoCamara = await ImagePicker.requestCameraPermissionsAsync();
  const resultado = await ImagePicker.launchCameraAsync({ … });
  ```
  `grep -c "Location\." src/diario.ts` da 20 y `grep -c "ImagePicker\." src/diario.ts` da 2. Las 21 funciones de `diario.ts` reciben `db: SQLiteDatabase`.
- **Por qué importa:** la cámara propia de la fase 2 (VisionCamera, PRD «Arquitectura») obliga a reescribir `hacerCaptura` dentro del caso de uso y a tocar a los 4 ficheros de UI que lo llaman (`index.tsx`, `Inicio.tsx`, `editar.tsx` y `[id].tsx`, con 22 llamadas). Además, nada de `diario.ts` se puede probar con `node --test`: importar `expo-location` revienta fuera del móvil (de ahí COD-007).
- **Arreglo propuesto:**
  1. Sacar `src/camara.ts` (`expo-image-picker` y `Linking.sendIntent`) y `src/ubicacion.ts` (permiso, posición actual, última conocida y geocodificador, con `conLimite`).
  2. Que devuelvan tipos del dominio (`Coordenadas` y una captura `{ uri, duracionS }`), no `Location.LocationObject`.
  3. Definir en `diario.ts` qué necesita: `type Dependencias = { repositorio, galeria, camara, ubicacion, grabacion }`. Las funciones las reciben como parámetro en lugar de importar módulos.
  4. Montar las dependencias reales en `_layout.tsx` y en `tareas.ts`.
  5. Probar `hacerCaptura`, `reasignarPorGps` y `cerrarSigueme` con falsos.
- **Superficie del cambio:** `diario.ts`, 2 ficheros nuevos, `_layout.tsx`, `tareas.ts` y los 4 ficheros de UI que llaman a la cámara o a la ubicación. Riesgo medio.

### COD-002 · `PantallaMapa`: un componente de unas 2.740 líneas con 36 estados

- **Gravedad:** Alto
- **Principio:** SRP (React)
- **Estado:** Nuevo
- **Relacionado:** `ARQ-002`
- **Dónde:** `src/app/index.tsx:296-3038`. La lógica va de la línea 296 a la 2135 y el JSX, de la 2136 a la 3038.
- **Qué falla:** un solo componente hace todo esto:
  - lee la base de datos y los permisos;
  - lleva el panel, las fichas, el visor, Cerca, los localizadores, «Sígueme», la captura y los menús de tema, idioma y seguimiento;
  - encuadra la cámara del mapa;
  - pinta 17 capas.
- **Evidencia:** 36 `useState`, 11 `useEffect`, 3 `useFocusEffect`, 15 `useRef`, 9 `useCallback`, 9 `useMemo` y 47 funciones internas (`grep -c "useState[<(]" src/app/index.tsx`; `awk 'NR>=296 && NR<=3038 && /^  (async )?function /' …`). Importa 38 módulos de `src/` y es el 2.º fichero más cambiado (14 commits).
- **Por qué importa:** cualquier cambio del mapa (ADR-0100, ADR-0102, ADR-0104 y P29 en los últimos días) toca este fichero. Cada estado nuevo multiplica las combinaciones que hay que probar a mano, porque no hay pruebas de pantallas (ADR-0021). Añadir la publicación (PRD RF «Publicar») a la ficha suma más estado al mismo componente.
- **Arreglo propuesto:**
  1. Extraer hooks por responsabilidad: `useDatosMapa` (lectura y refresco), `usePrevia` (miniatura y visor), `useFicha`, `useEncuadre` (cámara y márgenes) y `useMenusMapa` (un solo estado `menuAbierto: 'tema' | 'idioma' | 'seguimiento' | 'localizadores' | null` en vez de 4 booleanos, `index.tsx:375-393`).
  2. Sacar las capas a componentes (`CapasSpots`, `CapasGlobal`, `CapasRecorridos`).
  3. Mover las funciones puras de `index.tsx:210-289` al dominio (COD-011).
- **Superficie del cambio:** `index.tsx` y 4 o 5 ficheros nuevos en `src/componentes/`. Riesgo alto, porque no hay pruebas de pantallas: hay que hacerlo por pasos y probar en el móvil cada uno.

### COD-003 · Casos de uso y acceso a datos dentro de componentes

- **Gravedad:** Alto
- **Principio:** SRP (Pruebas y testabilidad)
- **Estado:** Nuevo
- **Relacionado:** `ARQ-002`
- **Dónde:**
  - `src/componentes/EnMarcha.tsx:77-104`: reanudar la grabación si Android la cortó; llama a `grabando()` de `seguimiento.ts` y a `faltaNotificacionGrabacion()` de `notificaciones.ts`.
  - `src/componentes/Localizadores.tsx:57-266`: un almacén de módulo con `let estado`, refresco y desconexión, que llama directamente a `traccar.ts` (`conectarTraccar`, `listarLocalizadores`, `desconectarTraccar`). La función T26 no tiene caso de uso.
  - `src/componentes/Cerca.tsx:98-341`: `useCerca`, 243 líneas que orquestan la búsqueda, las fotos y el guardado.
  - `src/componentes/Inicio.tsx:40-273`: `useInicio` lee los spots, precarga Cerca, crea la ruta de prueba, atiende los accesos y las notificaciones, y captura.
  - `src/app/index.tsx:490-521`: `cargar()` junta 4 consultas, el permiso de ubicación y la recolocación de las fotos de fuera.
  - Ajustes leídos y escritos desde componentes: `Aspecto.tsx`, `Idioma.tsx`, `TemaMapa.tsx`, `Localizadores.tsx` y `avisosMarcha.ts`.
- **Qué falla:** reglas del PRD («Sígueme» se reanuda; los localizadores se refrescan cada 30 s; el aviso de Cerca solo una vez) viven en componentes, que no se pueden probar con Node.
- **Evidencia:**
  ```ts
  // src/componentes/EnMarcha.tsx:91-95
  async function leerMarchaYGrabacion(db: SQLiteDatabase) {
    const actual = await consultarMarcha(db);
    const abierto = actual ? await recorridoAbierto(db) : null;
    if (actual && abierto) {
      if (!(await grabando())) {
  ```
  Desde la UI se llaman 15 funciones distintas de `db.ts` (ver ARQ-002).
- **Por qué importa:** cambiar el proveedor de localizadores, añadir la copia de seguridad (T28) o publicar exige tocar componentes. Y la reanudación de «Sígueme», que es crítica para los datos, no tiene prueba.
- **Arreglo propuesto:**
  1. `reanudarSigueme(deps)` en `diario.ts`.
  2. Un caso de uso `src/localizadores` de aplicación (`refrescarLocalizadores`, `conectar`, `desconectar`) que reciba `traccar` como dependencia.
  3. Un caso de uso `src/ajustes.ts` con las claves (ver COD-016).
  4. Dejar `useCerca`, `useInicio` y `useLocalizadores` como finos adaptadores de React sobre esos casos de uso.
- **Superficie del cambio:** 6 componentes, `diario.ts` y 2 casos de uso nuevos. Riesgo medio.

### COD-004 · Las entidades viven en `db.ts` y el tipo `Spot` admite estados imposibles

- **Gravedad:** Alto
- **Principio:** Tipos (DIP, LSP)
- **Estado:** Nuevo
- **Relacionado:** `ARQ-003`
- **Dónde:** `src/db.ts:15-141` (`Spot`, `Recorrido`, `ResumenSpot`, `ResumenGlobal`, `Medio`, `PuntoMapa`, `PuntoDeSpot`, `NuevoMedio`, `EntradaGaleria`…); `src/galeria.ts:7` (`ItemGaleria`, importado por `db.ts:4`).
- **Qué falla:** el dominio no tiene una entidad Spot ni Medio: trabaja con `ZonaSpot` y `Coordenadas`, y las entidades del PRD («Modelo de datos») están en el adaptador SQLite. Además, `Spot` es un registro plano con 10 campos opcionales, sin distinguir spot de ruta.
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
  Importan `Medio` 6 ficheros, `Spot` 3 (entre ellos el caso de uso `diario.ts:41`), `ResumenSpot` 2 e `ItemGaleria` 3.
- **Por qué importa:**
  - la publicación (entidades «Publicación» y «Medio publicado» del PRD) y la copia de seguridad en R2 tendrán que importar el adaptador SQLite para conocer un Spot;
  - el tipo no impide guardar una ruta con categoría o un spot con `actividad: 'barco'`, así que la comprobación se repite en tiempo de ejecución (`editar.tsx:154`; `diario.ts:355` y `:360`).
- **Arreglo propuesto:**
  1. Crear `src/spots.ts` en el dominio con una unión discriminada: `type Spot = SpotConRadio | Ruta`, donde `SpotConRadio = { tipo: 'spot'; radioM; categoria }` y `Ruta = { tipo: 'ruta'; tipoRuta: TipoRuta | null; precisionLinea; trazado }`. Los campos comunes van aparte.
  2. Pasar allí `Medio`, `Recorrido` e `ItemGaleria`.
  3. `db.ts` traduce cada fila a la entidad (ya lo hace en `aSpot`, `db.ts:329`) e importa del dominio.
- **Superficie del cambio:** `db.ts`, `galeria.ts`, `diario.ts`, `editar.tsx`, `index.tsx`, `[id].tsx` y 6 componentes. Riesgo medio, porque `tsc` guía el cambio.

### COD-005 · Spot, ruta y Global se distinguen con ramas repartidas por 13 ficheros

- **Gravedad:** Alto
- **Principio:** LSP (OCP)
- **Estado:** Nuevo
- **Relacionado:** `COD-004`
- **Dónde:** 52 comprobaciones `tipo === 'ruta'|'spot'` en 13 ficheros: `index.tsx` 25, `Inicio.tsx` 7, `[id].tsx` 5, `diario.ts` 3 y otros. Global se comprueba 13 veces en 4 ficheros, con tres representaciones: `[id].tsx:53` (`spotId === null`), `index.tsx:347` (`'global'`) e `index.tsx:200-202` (`Ficha` con `tipo: 'global'`).
- **Qué falla:** el PRD dice que «Global es un spot más», pero el código no tiene una abstracción común. Cada pantalla pregunta qué es antes de usarlo.
- **Evidencia:** `grep -rnoE "tipo [!=]== '(ruta|spot)'" src | wc -l` da 52; `grep -rnoE "[!=]== 'global'" src | wc -l` da 13.
  ```ts
  // src/app/index.tsx:355
  const idDespejado = ficha ? (ficha.tipo === 'spot' ? ficha.spot.id : null) : typeof activo === 'number' ? activo : null;
  ```
- **Por qué importa:** cualquier comportamiento nuevo por tipo (por ejemplo, «evento» frente a lugar, que el PRD distingue: «lugares o eventos», o publicar una ruta frente a un spot) exige recorrer 13 ficheros y 25 sitios de `index.tsx`. Olvidar uno es un fallo silencioso.
- **Arreglo propuesto:**
  1. Con la unión de COD-004, poner en el dominio las funciones que hoy se ramifican en la UI: `zonaDe(spot)`, `encuadreDe(spot, puntos)`, `chinchetaDe(spot)` (ya existe `dibujoDeChincheta`) y `nombreDelTipo(spot)`.
  2. Una sola representación de Global: un `Seleccion = { tipo: 'global' } | { tipo: 'spot'; id }` que se use en `index.tsx`, `[id].tsx` y `parametrosMapa.ts`.
- **Superficie del cambio:** dominio (1 fichero), `index.tsx`, `Inicio.tsx`, `[id].tsx` y `Visor.tsx`. Riesgo medio.

### COD-006 · Los spots se leen y se guardan en dos sitios, y hay que mantenerlos sincronizados a mano

- **Gravedad:** Alto
- **Principio:** React (KISS, DRY)
- **Estado:** Nuevo
- **Relacionado:** `ARQ-002`
- **Dónde:** `src/app/index.tsx:324` (`spots`) y `:494` (`listarSpots` en `cargar`); `src/componentes/Inicio.tsx:42` (`spots`) y `:50` (`listarSpots` en `recargar`). Lecturas repetidas: `index.tsx:1036`, `:1470` y `:1604`.
- **Qué falla:** el panel (`useInicio`) y el mapa (`PantallaMapa`) leen y guardan cada uno su copia de los spots. Para que no se desfasen hay 5 refs y un contador (`index.tsx:448`, `:450`, `:451`, `:537` y `:562`), y aun así se coló P29. Después de una sola foto, `listarSpots`, que hace una subconsulta por spot, se ejecuta 3 veces.
- **Evidencia:**
  ```ts
  // src/app/index.tsx:1604-1607 (tras hacerCaptura)
  const todosLosSpots = await listarSpots(db);
  await cargar();            // vuelve a llamar a listarSpots
  await refrescarFicha();    // y otra vez, en :1036
  ```
  `docs/adr/0102-refresco-de-todo-en-el-mapa.md` existe solo para parchear esta sincronía.
- **Por qué importa:** cada pantalla o acción nueva que cambie spots (publicar o retirar una publicación) debe acordarse de avisar a las dos copias. Eso es justo lo que falló en P28 y P29.
- **Arreglo propuesto:**
  1. Una sola fuente de spots: un contexto `ProveedorSpots`, con un `useSyncExternalStore` como el de `Localizadores.tsx`, que lea una vez y exponga `recargar()`.
  2. Que `useInicio` y `PantallaMapa` lean de ahí.
  3. Quitar `releidoPara`, `lecturaMapa` y el `listarSpots` suelto de `index.tsx:1604`.
- **Superficie del cambio:** `Inicio.tsx`, `index.tsx`, `gestion.tsx` y `_layout.tsx`. Riesgo medio.

### COD-007 · Ningún caso de uso ni adaptador tiene pruebas

- **Gravedad:** Alto
- **Principio:** Pruebas y testabilidad
- **Estado:** Nuevo
- **Relacionado:** `COD-001`, `ARQ-001`
- **Dónde:** `tests/`: 14 ficheros, todos del dominio. Sin prueba: `src/diario.ts`, `src/importar.ts`, `src/alrededor.ts`, `src/db.ts`, `src/galeria.ts`, `src/externos.ts`, `src/traccar.ts`, `src/seguimiento.ts` y `src/notificaciones.ts`.
- **Qué falla:** las reglas que más cambian no tienen ninguna prueba:
  - `reasignarPorGps`, `diario.ts:484`;
  - `situarConLoGrabado`, `:435`;
  - `cerrarSigueme`, `:336`;
  - `borrarSpot`, `:471`;
  - la importación por la hora de la marcha, `importar.ts:42-58`;
  - `eliminarSpot`, `db.ts:576`, que cambia en el árbol de trabajo por ADR-0103.
- **Evidencia:** `grep -hoE "from '\.\./src/[^']+'" tests/*.ts | sort -u` da 14 módulos, todos del dominio. `diario.ts` tiene 10 commits y `db.ts`, 12.
- **Por qué importa:** cualquier cambio en estas reglas (el borrado de ADR-0103, la publicación) se comprueba solo a mano en el móvil. El PRD («Por qué hexagonal») promete que «el dominio se prueba con adaptadores falsos, sin móvil», y no hay ninguno.
- **Arreglo propuesto:**
  1. Tras COD-001, un `tests/diario.test.ts` con un repositorio falso en memoria (un `Map` que implemente las 20 funciones que usa `diario.ts`) y una cámara y una ubicación falsas.
  2. Para `db.ts`, pruebas con `node:sqlite` (Node 24 lo trae) detrás del mismo puerto, al menos de `eliminarSpot`, `listarSpots` y `migrar`.
- **Superficie del cambio:** solo `tests/`, más el puerto de COD-001. Riesgo bajo.

### COD-008 · Errores tragados y mensajes de error crudos ante el usuario

- **Gravedad:** Medio
- **Principio:** Errores
- **Estado:** Nuevo
- **Relacionado:** Nada
- **Dónde:**
  - `.catch(() => {})`: `ControlMarcha.tsx:46`, `:147`, `:150` y `:153`; `diario.ts:474`; `EnMarcha.tsx:180`; `notificaciones.ts:62` y `:168`; `avisosSigueme.ts:53`.
  - La elección del usuario se pierde en silencio: `guardarAjuste(...).catch(() => undefined)` en `TemaMapa.tsx:45` e `Idioma.tsx:56`.
  - `mostrar(mensaje(e), true)` en 41 sitios: `index.tsx` 15, `Inicio.tsx` 6, `[id].tsx` 5…
- **Qué falla:** de 138 tratamientos de error, 63 no hacen nada o solo registran. Y `mensaje(e)` (`errores.ts:1-3`) enseña `e.message` de cualquier excepción (SQLite, MapLibre, expo-media-library, `fetch`) sin pasar por `textos()`.
- **Evidencia:**
  ```ts
  // src/errores.ts:1-3
  export function mensaje(e: unknown) {
    return e instanceof Error ? e.message : String(e);
  }
  ```
  `grep -rn "mensaje(e" src | wc -l` da 42 (41 llamadas y la definición).
- **Por qué importa:** un fallo de SQLite o de MapLibre sale en inglés técnico en la app, en cualquiera de los 7 idiomas, en contra de ADR-0081 y de «textos sin jerga». Y cuando falla el guardado de un ajuste, el usuario no se entera.
- **Arreglo propuesto:**
  1. Una clase `ErrorDeDaSpot` (con la clave de su texto) para los errores propios.
  2. Que `mensaje(e)` devuelva `textos().errores.inesperado` para cualquier otro error y lo registre.
  3. Revisar los 9 `.catch(() => {})` y los 2 guardados de ajustes, y avisar con `mostrar` cuando el fallo cambie lo que el usuario eligió.
- **Superficie del cambio:** `errores.ts`, `textos/*.ts` (un texto en 7 idiomas) y unos 12 sitios. Riesgo bajo.

### COD-009 · 69 colores fijos en 15 ficheros de pantallas y componentes

- **Gravedad:** Medio
- **Principio:** Convenciones del proyecto
- **Estado:** Nuevo
- **Relacionado:** `ARQ-008`
- **Dónde:** `Visor.tsx` 14, `index.tsx` 14, `SelectorGaleria.tsx` 8, `[id].tsx` 7, `LineaTemporal.tsx` 5, `Inicio.tsx` 5 (incluida `AZUL_SOBRE_OSCURO = '#80b9ff'` en `:390`), `Cerca.tsx` 3, `editar.tsx` 3, `PanelMapa.tsx` 2 (`:167` `'#1e2023'`, `:180` `'#b9bec5'`), `Localizadores.tsx` 2, `CreditoFoto.tsx` 2, `PistaMapa.tsx` 1, `AvisoOsm.tsx` 1, `Aviso.tsx` 1 y `gestion.tsx` 1.
- **Qué falla:** ADR-0093 y `CLAUDE.md` piden que cada color salga de `Colores`. Aquí hay `'#fff'`, `'rgba(0,0,0,0.6)'` y otros escritos en el componente. Hay 6 `rgba(0,0,0,0.6)` y 5 `rgba(20,30,40,0.7…0.92)` distintos para el mismo fondo oscuro.
- **Evidencia:** `grep -rnE "['\"\`]#[0-9a-fA-F]{3,8}['\"\`]|rgba?\(" src/app src/componentes | wc -l` da 69.
  ```ts
  // src/componentes/Inicio.tsx:410
  const color = oscuro ? (activa ? AZUL_SOBRE_OSCURO : '#c3c9d0') : activa ? colores.azul : colores.texto;
  ```
- **Por qué importa:** retocar el modo oscuro, o un tema nuevo, deja estos 69 sitios sin cambiar. Y el fondo semitransparente de ADR-0028 tiene 5 variantes.
- **Arreglo propuesto:** añadir a `Colores` (`src/aspecto.ts`) `textoSobreFoto`, `fondoSobreFoto` (uno o dos niveles), `sombra` y los dos grises de `PanelMapa`, y sustituir uno a uno. Para el mapa, `COLORES_CLARO.blanco`.
- **Superficie del cambio:** `aspecto.ts` y 15 ficheros. Riesgo bajo, pero hay que preguntar antes de unificar las variantes, porque es diseño (H1).

### COD-010 · Cálculos y reglas repetidos

- **Gravedad:** Medio
- **Principio:** DRY
- **Estado:** Nuevo
- **Relacionado:** `COD-011`
- **Dónde:**
  - `METROS_POR_GRADO = 111_320`, 4 veces: `asignacion.ts:54`, `cerca.ts:79`, `index.tsx:142` y `Cerca.tsx:44`.
  - La caja que contiene unos puntos, 4 veces: `index.tsx:227` (`esquinasDeTrazado`), `index.tsx:274` (`limites`), `Cerca.tsx:343` (`rectanguloDeZona`) y `cerca.ts:760` (`cajaAlrededor`).
  - La foto de fuera como `externa: {fuente, autor, licencia, enlace}`, 3 veces: `index.tsx:269`, `db.ts:789` y `db.ts:844`.
  - Dos formateadores de distancia con reglas distintas: `cerca.ts:926` (`textoDistancia`: «850 m» o «12 km») y `sigueme.ts:397` (`textoKm`: «0,9 km»). La misma distancia se enseña distinta en Cerca y en una ruta grabada.
  - Visitas por día local, en SQL (`db.ts:149`, `DIA_LOCAL`) y en el dominio (`asignacion.ts:93`, `claveDia`, usada en `[id].tsx:120`).
  - Portada: «la foto más reciente; si no, el vídeo», en SQL (`db.ts:151`) y en la UI (`[id].tsx:124`).
  - Día local, otras tres veces: `marcha.ts:13`, `localizadores.ts:139` y `asignacion.ts:93`.
  - `{latitude, longitude}` a `Coordenadas`, 7 veces: `diario.ts:106`, `:504`, `:537`, `:581`, `:611` y `:639`, e `importar.ts:37-38`.
- **Qué falla:** cada regla del PRD (visita, portada) está en dos lenguajes y en dos capas.
- **Evidencia:** `grep -rnE "111[_]?320" src` da 4 líneas; `grep -rn "externa: { fuente" src` da 3.
- **Por qué importa:** si cambia la definición de visita o de portada (por ejemplo, para la publicación), hay que cambiar el SQL y la pantalla a la vez, sin una prueba que lo una.
- **Arreglo propuesto:**
  1. Una constante y una función `cajaDe(puntos)` en `asignacion.ts`.
  2. `fotoExternaComoMedio` en el dominio.
  3. Un solo formateador de distancia.
  4. Que `[id].tsx` use `numVisitas` y `portada` de `ResumenSpot` en vez de recalcularlos.
- **Superficie del cambio:** 8 ficheros. Riesgo bajo.

### COD-011 · Lógica pura atrapada en ficheros `.tsx` que no se pueden probar con Node

- **Gravedad:** Medio
- **Principio:** Pruebas y testabilidad (SRP)
- **Estado:** Nuevo
- **Relacionado:** `COD-002`, `COD-010`
- **Dónde:** `index.tsx:210-289` (`margenesDeSpot`, `esquinasDeTrazado`, `zonaDeOrigen`, `limites` y `mismosPuntos`); `Cerca.tsx:343-550` (`rectanguloDeZona`, `visiblesCerca`, `anclaDeElegido`, `pasoIzquierdaDe` y `zonaDelToque`); `Localizadores.tsx:271-307` (`textoHace`, `textoDia` y `textoUltima`); `Inicio.tsx:670-713` (`cifras`, `nombreDelTipo`, `cifrasGrabadas` y `portadaDelTrazado`); `tema.ts:69` (`zoomParaRadio`).
- **Qué falla:** son funciones puras, pero viven en ficheros que importan React Native, MapLibre o `require` de PNG, así que `node --test` no puede cargarlas.
- **Evidencia:** ninguna prueba las importa (`grep -rn "zonaDelToque\|zonaDeOrigen\|zoomParaRadio" tests` no da nada). `zonaDelToque` decide qué parte de la miniatura se ha tocado.
- **Por qué importa:** la geometría del encuadre (ADR-0057 y ADR-0070) cambia a menudo y solo se prueba a mano.
- **Arreglo propuesto:** moverlas a `src/encuadre.ts`, `src/cerca.ts` o `src/localizadores.ts`, con la extensión `.ts` en sus imports, y añadir sus pruebas.
- **Superficie del cambio:** 5 ficheros de UI, 3 del dominio y 3 de pruebas. Riesgo bajo.

### COD-012 · Cuatro mecanismos distintos de estado global

- **Gravedad:** Medio
- **Principio:** Funciones puras e inmutabilidad (KISS)
- **Estado:** Nuevo
- **Relacionado:** Nada
- **Dónde:**
  - Context: `Aspecto.tsx:39`, `Idioma.tsx:34`, `EnMarcha.tsx:43` e `ImportacionGaleria.tsx:15`.
  - `useSyncExternalStore` con `let` de módulo: `Localizadores.tsx:57-77` y `SeguimientoGps.tsx:16` y `:36`.
  - `let` de caché: `TemaMapa.tsx:14`, `alrededor.ts:74` y `:271`, `notificaciones.ts:27-29` y `navegacionMapa.ts:4`.
  - `globalThis`: `textos/index.ts:24`.
- **Qué falla:** cada función nueva elige su propio patrón. `TemaMapa.tsx` guarda en `temaEnMemoria` sin avisar a nadie, mientras `SeguimientoGps.tsx` sí avisa.
- **Evidencia:** `grep -rnE "^let |^var " src` da 11 líneas en 7 ficheros.
- **Por qué importa:** razonar sobre quién se entera de un cambio (P28 y P29) exige conocer 4 modelos. Las cachés de módulo no se vacían entre pruebas ni al cambiar de usuario.
- **Arreglo propuesto:** un único patrón de almacén (`crearAlmacen<T>()` con `useSyncExternalStore`, como `Localizadores.tsx`) para el estado global. Context solo para lo que dependa del árbol. Que se documente en un ADR técnico.
- **Superficie del cambio:** 6 ficheros. Riesgo bajo.

### COD-013 · `cerca.ts` mezcla la geometría general con el formato de cuatro proveedores

- **Gravedad:** Medio
- **Principio:** Cohesión y acoplamiento (SRP)
- **Estado:** Nuevo
- **Relacionado:** `ARQ-010`
- **Dónde:** en `src/cerca.ts` (933 líneas):
  - geometría que usan otros módulos: `Linea` (`:22`), `simplificar` (`:421`), `longitudDe` (`:449`) y `distanciaASegmento` (`:471`);
  - consultas y lectura de Overpass (`:178-335`), Commons y Wikidata (`:538-666`) y Mapillary (`:769-815`);
  - reglas de Cerca: filtros, distancias y teselas.
- **Qué falla:** `sigueme.ts:9`, `recorrido.ts:3`, `localizadores.ts:4` y `db.ts:3` importan `cerca.ts` por la geometría, y con ello dependen del módulo que cambia cuando cambia la API de Overpass o de Mapillary.
- **Evidencia:**
  ```ts
  // src/sigueme.ts:9
  import { longitudDe, simplificar, type Linea } from './cerca.ts';
  ```
- **Por qué importa:** cambiar de proveedor en Cerca obliga a tocar el fichero del que depende la línea de «Sígueme».
- **Arreglo propuesto:** `src/geometria.ts` (`Linea`, `simplificar`, `longitudDe`, `distanciaASegmento`, `puntoMasCercano` y `cajaAlrededor`) y el formato de cada proveedor fuera del dominio (ver ARQ-010).
- **Superficie del cambio:** 6 imports y 2 ficheros de pruebas. Riesgo bajo.

### COD-014 · `tema.ts` es un cajón de sastre del que dependen 29 ficheros

- **Gravedad:** Medio
- **Principio:** Cohesión y acoplamiento (SRP)
- **Estado:** Nuevo
- **Relacionado:** `ARQ-006`, `ARQ-007`, `COD-023`
- **Dónde:** `src/tema.ts:1-121`:
  - el borde de los botones (`:11`) y la sombra (`:79`);
  - el registro de 18 PNG de Cerca y 2 insignias, más los 128 de `marcadoresSpot.ts` (`:3`, `:18-48`);
  - las URLs de las teselas (`:89-118`, el futuro `MapaBasePort`);
  - una regla de zoom (`:69`);
  - lo que reexporta de `aspecto.ts` y `paleta.ts` (`:6` y `:8`).
- **Qué falla:** son cinco razones de cambio sin relación, y el mismo símbolo se puede importar por dos caminos (`colorDe` de `tema` o de `paleta`).
- **Evidencia:** tiene 29 importadores y 11 commits (es el 5.º más cambiado), y está modificado sin commit en este árbol.
- **Por qué importa:** pasar a MapTiler en producción (PRD «Adaptadores de salida») se hace editando el fichero de los bordes de los botones, y cada cambio de marcadores toca un módulo del que dependen 29 ficheros.
- **Arreglo propuesto:**
  1. `src/componentes/estilos.ts` (`bordeBotonDe` y `sombra`).
  2. `src/marcadores.ts` (los `require` de PNG y `marcadorDeSpot`).
  3. `src/mapaBase.ts` (`TEMAS_MAPA`, como adaptador).
  4. `zoomParaRadio` a `encuadre.ts`.
  5. Quitar las reexportaciones.
- **Superficie del cambio:** unos 29 imports. Riesgo bajo, porque es mecánico.

### COD-015 · Editar: 17 estados de formulario y un efecto de carga sin cancelar

- **Gravedad:** Medio
- **Principio:** React
- **Estado:** Nuevo
- **Relacionado:** `COD-004`
- **Dónde:** `src/app/spot/editar.tsx:102-139` (17 `useState`) y `:143-183` (efecto asíncrono).
- **Qué falla:** el formulario reparte un `Spot` en 13 estados sueltos y los vuelve a montar al guardar. El efecto de carga hace `await obtenerSpot`, `await posicionActual` y `await ultimaPosicionConocida`, y después llama a `setNombre`, `setTipo`… y a `router.back()`, sin comprobar si la pantalla sigue montada.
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
  Este efecto no tiene limpieza; el siguiente (`:189`) sí usa `vigente`.
- **Por qué importa:** si el usuario sale mientras se espera al GPS (puede tardar hasta un minuto, ADR-0078), `router.back()` hace volver una pantalla más. Y cada campo nuevo de Spot (ADR-0088, ADR-0091) añade un estado y dos líneas de copia.
- **Arreglo propuesto:**
  1. `useReducer` con un `Borrador` (la unión de COD-004) y acciones `cargar`, `cambiar` y `elegirTipo`.
  2. Una bandera `vigente` (o `AbortController`) en el efecto, como en `:189`.
- **Superficie del cambio:** `editar.tsx`. Riesgo bajo.

### COD-016 · Claves de ajustes repartidas en 7 ficheros, sin registro común

- **Gravedad:** Bajo
- **Principio:** DRY
- **Estado:** Nuevo
- **Relacionado:** `COD-003`
- **Dónde:** `alrededor.ts:67`, `Aspecto.tsx:18`, `Idioma.tsx:15`, `Localizadores.tsx:74`, `TemaMapa.tsx:12`, `diario.ts:293`, `avisosMarcha.ts:16` y `traccar.ts:41`. `'importado_hasta'` está escrito a mano en `db.ts:747` y en `importar.ts:25`.
- **Qué falla:** nada impide que dos claves coincidan, y nada dice cuáles hay.
- **Evidencia:** `grep -rnE "const (AJUSTE|CLAVE)[A-Z_]* = " src` da 7 definiciones, y la de `avisosMarcha.ts:16` tiene otro prefijo.
- **Por qué importa:** la copia de seguridad (T28) tiene que saber qué ajustes copiar. Hoy hay que buscarlos con `grep`.
- **Arreglo propuesto:** `src/ajustes.ts` con `const AJUSTES = { aspecto: 'aspecto', idioma: 'idioma', … } as const` y `leerAjuste(db, clave: keyof typeof AJUSTES)`.
- **Superficie del cambio:** 9 ficheros. Riesgo bajo.

### COD-017 · Efectos usados como eventos, con `exhaustive-deps` desactivado

- **Gravedad:** Bajo
- **Principio:** React
- **Estado:** Nuevo
- **Relacionado:** Nada
- **Dónde:** `index.tsx:530`, `:847` y `:1380`; `[id].tsx:88`; `Inicio.tsx:72`; `SelectorGaleria.tsx:73`.
- **Qué falla:** en 4 casos, `version` o `cambios` entran en las dependencias solo para disparar una recarga; en 2, el efecto reacciona a un cambio como si fuera un evento (al llegar las fotos o al abrir Cerca).
- **Evidencia:** `grep -rn "eslint-disable" src` da 6. Todos llevan su motivo (ADR-0021 acepta el de `version`).
- **Por qué importa:** el lint deja de vigilar esas listas. Si se añade una dependencia real, nadie avisa.
- **Arreglo propuesto:** que el almacén de spots de COD-006 se suscriba a la importación. Para los eventos de `:847` y `:1380`, llamar al encuadre desde el manejador que cambia `zonaCerca` o `fotos`.
- **Superficie del cambio:** 4 ficheros. Riesgo bajo.

### COD-018 · `as` que esconden comprobaciones posibles

- **Gravedad:** Bajo
- **Principio:** Tipos
- **Estado:** Nuevo
- **Relacionado:** `COD-004`
- **Dónde:** `IconoRuta.tsx:18` (`tipo in ICONOS_RUTA ? ICONOS_RUTA[tipo as TipoRuta]`, aunque existe `esTipoRuta`); `tema.ts:64` (una clave construida con `as keyof typeof CHINCHETAS_SPOT`); `notificaciones.ts:217`; `db.ts:339` y `:925` (`JSON.parse(...) as Linea[]`, sin validar).
- **Qué falla:** de 23 `as` y 8 `!`, estos 5 se pueden quitar con guardas que ya existen o con una validación.
- **Evidencia:** `node -` con la API de `typescript` lista los 23 `as`; ver la sección 11.
- **Por qué importa:** si la chincheta que pide `tema.ts:64` no está en `marcadoresSpot.ts`, `CHINCHETAS_SPOT[nombre]` da `undefined` y `tsc` no lo ve.
- **Arreglo propuesto:**
  1. `esTipoRuta(tipo) ? ICONOS_RUTA[tipo] : null`.
  2. Que `marcadorDeSpot` devuelva la imagen de la cámara si la clave no existe (`nombre in CHINCHETAS_SPOT`).
  3. Una función `esLineas(valor)` en el dominio para el JSON.
- **Superficie del cambio:** 4 ficheros. Riesgo bajo.

### COD-019 · Nombres que no dicen su intención

- **Gravedad:** Bajo
- **Principio:** Nombres
- **Estado:** Nuevo
- **Relacionado:** `COD-004`
- **Dónde:**
  - `db.ts:28`: `actividad` guarda el tipo de una ruta (`TipoRuta`) y la clase de Cerca (`Actividad`).
  - `comoMedios` hace cosas distintas en `diario.ts:493` (de la galería a `NuevoMedio`) y en `index.tsx:262` (de `FotoExterna` a `Medio`).
  - `IconoRuta.tsx` exporta también `IconoCategoria`.
- **Qué falla:** quien lee `spot.actividad` en `editar.tsx:154` tiene que saber, por ADR-0069, que es el tipo de ruta.
- **Evidencia:** `esTipoRuta(spot.actividad)` en `editar.tsx:154` y `velocidadMaximaDe(spot.actividad)` en `diario.ts:360`.
- **Por qué importa:** el error más probable con un campo así es tratar la clase de Cerca como tipo de ruta.
- **Arreglo propuesto:** en la entidad de COD-004, `tipoRuta` para las rutas y `claseCerca` para lo de fuera. `db.ts` traduce las dos desde la columna `actividad`. Renombrar los dos `comoMedios` (`medioDeGaleria` y `medioDeFotoExterna`).
- **Superficie del cambio:** con COD-004. Riesgo bajo.

### COD-020 · Código sin uso y código de desarrollo en producción

- **Gravedad:** Bajo
- **Principio:** YAGNI
- **Estado:** Nuevo
- **Relacionado:** `ARQ-013`
- **Dónde:** `alrededor.ts:317` (`precargaEnMarcha`, sin ningún uso); 39 exportaciones que solo se usan dentro de su fichero (`db.ts:60`, `:118` y `:134`; `diario.ts:212`, `:318`, `:336`, `:354` y `:386`…); `Inicio.tsx:18` importa `asegurarRutaDePrueba` de `pruebas.ts`, que trae `db` y `galeria`.
- **Qué falla:** la API pública de los módulos es mayor de lo que se usa, y lo solo de desarrollo (ADR-0041) entra en el paquete de producción. Solo lo frena `__DEV__` en tiempo de ejecución (`Inicio.tsx:76`).
- **Evidencia:** el script de exportaciones sin uso de la sección 11 da 1 «sin uso» y 39 «solo dentro».
- **Por qué importa:** cada exportación de más es superficie que hay que mantener al cambiar de adaptador.
- **Arreglo propuesto:** borrar `precargaEnMarcha`, quitar `export` donde solo se usa dentro, y cargar `pruebas.ts` con `require` dentro de `if (__DEV__)`.
- **Superficie del cambio:** unos 10 ficheros. Riesgo bajo.

### COD-021 · Hooks que lo exponen todo

- **Gravedad:** Bajo
- **Principio:** ISP
- **Estado:** Nuevo
- **Relacionado:** `COD-002`
- **Dónde:** `Cerca.tsx:320-340` (`useCerca`, 17 miembros, entre ellos `setKm`, `setFiltro` y `setElegido`); `Inicio.tsx:255-272` (`useInicio`, 14 miembros).
- **Qué falla:** `PantallaMapa` y `gestion.tsx` reciben todo y usan una parte. `useCerca` expone además sus `set*` internos.
- **Evidencia:** `return { activa, zona, km, setKm: cambiarKm, filtro, setFiltro, elementos, cargando, ocupandoMapa, recargar, siguiente, elegido, setElegido, elegir, abrir, cerrar }`.
- **Por qué importa:** cualquier cambio interno de Cerca se ve desde `index.tsx`.
- **Arreglo propuesto:** separar `useCercaDatos` (zona, elementos, cargando) de `useCercaSeleccion`, sin `set*` públicos.
- **Superficie del cambio:** `Cerca.tsx` e `index.tsx`. Riesgo bajo.

### COD-022 · El adaptador de la galería deja pasar el tipo de la librería

- **Gravedad:** Bajo
- **Principio:** Ley de Demeter (DIP)
- **Estado:** Nuevo
- **Relacionado:** `COD-010`
- **Dónde:** `galeria.ts:69-80` (`leerUbicacion` devuelve el objeto de expo-media-library) y `:100-109`; quienes lo consumen: `diario.ts:504` y `:537`, e `importar.ts:37-38`.
- **Qué falla:** los casos de uso leen `latitude` y `longitude` del objeto de Expo y los convierten ellos.
- **Evidencia:**
  ```ts
  // src/importar.ts:37-38
  latitud: ubicaciones[j]?.latitude ?? null,
  longitud: ubicaciones[j]?.longitude ?? null,
  ```
- **Por qué importa:** cambiar de librería de galería obliga a cambiar los casos de uso.
- **Arreglo propuesto:** que `leerUbicacion` y `leerUbicaciones` devuelvan `Coordenadas | null`.
- **Superficie del cambio:** 3 ficheros. Riesgo bajo.

### COD-023 · El adaptador de grabación carga el registro de marcadores para un color

- **Gravedad:** Bajo
- **Principio:** Cohesión y acoplamiento
- **Estado:** Nuevo
- **Relacionado:** `ARQ-005`, `COD-014`
- **Dónde:** `src/seguimiento.ts:10` y `:74`.
- **Qué falla:** `seguimiento.ts`, que carga la tarea sin pantalla desde `index.ts` a través de `tareas.ts`, importa `tema.ts`. `tema.ts` hace 20 `require` de PNG e importa `marcadoresSpot.ts`, con 128 más, solo para leer `COLORES_CLARO.azul`.
- **Evidencia:**
  ```ts
  // src/seguimiento.ts:10
  import { COLORES_CLARO } from './tema';
  ```
- **Por qué importa:** la tarea sin pantalla de «Sígueme» depende del registro de imágenes, y un cambio en `tema.ts` arrastra a la grabación.
- **Arreglo propuesto:** `import { COLORES_CLARO } from './aspecto'`.
- **Superficie del cambio:** 1 línea. Riesgo bajo.

## 6. Seguimiento de la revisión anterior

Nada.

## 7. Deuda reconocida

Desviaciones de un principio que un ADR o el PRD aceptan a propósito. No son hallazgos mientras su justificación siga en pie; si ya no, pasan a hallazgo.

| Desviación | ADR o PRD | ¿Sigue justificada? | Por qué |
| --- | --- | --- | --- |
| Puertos implícitos (las funciones de cada módulo, sin interfaces) | ADR-0011 «Decisión» | Sí para `db`, `galeria`, `notificaciones` y `traccar`; no para cámara y ubicación | La condición de salida (publicación o cámara propia) aún no se cumple. Pero cámara y ubicación no tienen módulo propio: el puerto implícito está dentro del caso de uso (COD-001) |
| Sin pruebas automáticas de pantallas | ADR-0021 «Consecuencias» | Sí | Es una decisión explícita, pero no cubre los casos de uso, que tampoco tienen pruebas (COD-007) |
| `version` como dependencia que solo dispara la recarga | ADR-0021 «Decisión» | Sí | 4 de los 6 `eslint-disable`. Los otros 2 llevan su motivo en el comentario de antes (COD-017) |
| Lo del mapa con `COLORES_CLARO` | ADR-0093, `CLAUDE.md` | Sí | 12 usos en `src/app` y `src/componentes`. No cubre los `'#fff'` del mapa (`index.tsx:2181`, `:2280`, `:2295`, `:2340`, `:2370` y `:2388`), que van a COD-009 |
| Idioma elegido en `globalThis` | ADR-0081, P23 (`textos/index.ts:20-23`) | Sí | Evita que la recarga en caliente de Metro deje los avisos en castellano |
| Fondos oscuros semitransparentes bajo los iconos de las fotos | ADR-0028, ADR-0032 | No como color fijo | ADR-0093, que es posterior, pide llevarlos a `Colores` (COD-009) |
| `src/marcadoresSpot.ts` generado | ADR-0104 | Sí | Lleva la cabecera «no se edita a mano» y `tests/iconosDeTipo.test.ts:33-46` comprueba que está completo |

## 8. Orden de mejora

1. **COD-001** — **Objetivo:** sacar la cámara, la ubicación y el geocodificador de `diario.ts` a adaptadores, y pasarlos como dependencias. **Por qué primero:** es la regla de dependencias en el núcleo, prepara la cámara propia de la fase 2 y es lo que impide probar los casos de uso.
2. **COD-007** — **Objetivo:** pruebas de `diario.ts` e `importar.ts` con un repositorio falso, y de `db.ts` con `node:sqlite`. **Por qué primero:** con COD-001 hecho, es barato, y protege las reglas que cambian en el árbol de trabajo (ADR-0103) antes de tocar las pantallas.
3. **COD-004** — **Objetivo:** las entidades al dominio, con `Spot` como unión discriminada. **Por qué primero:** `tsc` guía el cambio, y COD-005 y COD-019 dependen de él.
4. **COD-006 y COD-003** — **Objetivo:** una sola fuente de spots y los casos de uso fuera de los componentes. **Por qué primero:** quita la causa de P28 y P29, y deja `PantallaMapa` lista para partirla.
5. **COD-002** — **Objetivo:** partir `PantallaMapa` en hooks y capas. **Por qué primero:** con lo anterior hecho, el reparto es mecánico. Antes sería arriesgado sin pruebas.

## 9. Fuera de alcance

Fallos de lógica, seguridad o datos vistos de paso, para el `adversarial-revisor`. Sin investigar.

- `src/componentes/IconoRuta.tsx:18`: `tipo in ICONOS_RUTA` también es cierto con `'toString'` o `'constructor'`, y entonces pasaría una función como nombre de icono.
- `src/db.ts:159-161` y `:276-303`: migrar desde una versión menor que 4 hace `DROP TABLE` de `medios`, `spots` y `ajustes`.
- `src/db.ts:587` (sin commit, ADR-0103): `eliminarSpot` ya no pone `asignado_a_mano = 0`. Habría que comprobar que `reasignarPorGps` (`diario.ts:484`) hace lo que dice el comentario de `db.ts:570-574`.
- `src/diario.ts:190` y `:479`: `borrarFicheros(uris)` se llama sin `await` después de borrar en la base de datos.
- `src/tareas.ts:10`: `openDatabaseAsync(NOMBRE_BD)` en cada lote de posiciones de «Sígueme».
- `src/errores.ts:1-3` y sus 41 usos: `e.message` crudo podría enseñar detalles internos (URLs del servidor Traccar o rutas de ficheros).
- `src/traccar.ts:138`, `:156` y `:198`: casts del JSON del servidor (protegidos por `Array.isArray`; los campos se validan en `localizadores.ts`).

## 10. Sin verificar

- **`bordeBotonDe` (ADR-0045):** 10 ficheros tienen `Pressable` sin `bordeBotonDe`: `acerca.tsx`, `licencias.tsx`, `AvisoOsm.tsx`, `CabeceraPantalla.tsx`, `FiltroFechas.tsx`, `FranjaCreditos.tsx`, `LineaTemporal.tsx`, `PanelMapa.tsx`, `PermisoGaleria.tsx` y `SelectorGaleria.tsx`. No se ha comprobado si esos `Pressable` son botones o filas y miniaturas. **Cómo comprobarlo:** revisar a mano cada `<Pressable` de esa lista.
- **`useCallback` y `useMemo` de adorno:** no se ha medido si alguno sobra. **Cómo comprobarlo:** perfilarlo con React DevTools en una versión de producción (P17).
- **Coste de las 3 lecturas de `listarSpots` tras una captura** (COD-006): no se ha medido en el móvil.
- **Textos fijos (R11):** se han buscado en `JSXText`, en las props de texto (`accessibilityLabel`, `placeholder`, `title`, `label`) y en `Alert.alert` y `new Error` con literales. Los textos montados con plantillas en otros sitios no se han revisado uno a uno.
- **Clasificación «solo tipo» de los imports:** se ha hecho por la forma de la cláusula del import, sin el compilador. Se comprobó que ninguna de las 526 cláusulas era sospechosa.

## 11. Comandos ejecutados

| Comando | Resultado |
| --- | --- |
| `date +%F` · `git rev-parse --short HEAD` · `git rev-parse --abbrev-ref HEAD` · `git status --short \| wc -l` | 2026-11-20 · `6e547fb` · `feat/captura-foto-gps` · 149 |
| `git diff --stat -- src tests scripts` · `git status --short src tests scripts` | 8 ficheros modificados (+252/−86) y 3 nuevos (`src/iconosDeTipo.ts`, `src/marcadoresSpot.ts`, `tests/iconosDeTipo.test.ts`) |
| `npx tsc --noEmit` | Salida 0, sin errores |
| `npm test` | 217 pruebas, 68 suites; 217 pasan y 0 fallan |
| `CI=1 npx expo lint` | Salida 0, sin errores ni avisos |
| `find src -type f \( -name "*.ts" -o -name "*.tsx" \) ! -name marcadoresSpot.ts \| xargs wc -l \| sort -rn` | 22.285 líneas en 78 ficheros; 19 de más de 400 y 7 de más de 800 |
| Recuento de hooks por fichero: `grep -c "useState[<(]"`, `"useEffect("`, `"useRef[<(]"`, `"useCallback("` y `"useMemo("` | `index.tsx` 36/11/15/9/9; `editar.tsx` 17/2/3/0/0; `Cerca.tsx` 12/0/4/9/1 |
| `node -` con la API de `typescript`: `AsExpression`, `NonNullExpression` y `AnyKeyword` | 23 `as` (sin contar 12 `as const`), 8 `!` y 0 `any` |
| `grep -rn "eslint-disable" src index.ts` · `grep -rnE "@ts-(ignore\|expect-error\|nocheck)" src` | 6 · 0 |
| `node -` con la API de `typescript`: `CatchClause` y `.catch(fn)`, según el cuerpo | 8 bloques vacíos, 9 `.catch(() => {})`, 11 que solo registran, 35 que devuelven un valor y 75 con más tratamiento |
| `grep -rn "mensaje(e" src \| wc -l` | 42 (41 llamadas y la definición) |
| `grep -hoE "from '\.\./src/[^']+'" tests/*.ts \| sort \| uniq -c` | 14 módulos, todos del dominio |
| Cruce de exportaciones del dominio con `tests/*.ts` (`grep -qw`) | Sin prueba, entre otras: `claveDeZona`, `enCirculo`, `distanciaASegmento` y `puntoMasCercano` (`cerca.ts`), `esEstiloLinea` y `esGrosorLinea` (`paleta.ts`), `esPrecisionLinea` (`sigueme.ts`), `inicioDelDia` (`localizadores.ts`) |
| `grep -rnE "['\"\`]#[0-9a-fA-F]{3,8}['\"\`]\|rgba?\(" src/app src/componentes \| wc -l` | 69 colores fijos en 15 ficheros |
| `grep -rnE "111[_]?320" src` · `grep -rn "externa: { fuente" src` | 4 · 3 |
| `grep -rnoE "tipo [!=]== '(ruta\|spot)'" src \| wc -l` · `grep -rnoE "[!=]== 'global'" src \| wc -l` | 52 en 13 ficheros · 13 en 4 ficheros |
| `grep -rnE "^let \|^var " src` | 11 en 7 ficheros |
| `grep -r "db: SQLiteDatabase" src --include=*.ts --include=*.tsx \| grep -v "^src/db.ts" \| wc -l` · `grep -rl "useSQLiteContext()" src/app src/componentes \| wc -l` | 37 · 13 |
| `node -` con la API de `typescript`: props y parámetros por función | Máximo de props, 11 (`LineaTemporal`); `zoomParaVerAlrededor`, 7 parámetros |
| `node -`: exportaciones de `src/` sin ningún uso fuera de su fichero | 1 sin uso (`precargaEnMarcha`) y 39 que solo se usan dentro |
| `git log --format= --name-only -- src \| sort \| uniq -c \| sort -rn \| head -30` | `mapa.tsx` 18, `index.tsx` 14, `[id].tsx` 13, `db.ts` 12, `tema.ts` 11, `editar.tsx` 11, `diario.ts` 10 (45 commits en total) |
| `grep -rnE "Date\.now\|Math\.random\|new Date" <14 ficheros del dominio>` | Solo `new Date(x)` deterministas; `Math.random` va inyectado (`paleta.ts:85`) |


