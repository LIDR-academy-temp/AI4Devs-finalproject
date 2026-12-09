# Revisión de arquitectura n.º 2 — 2026-11-22

<!-- Plantilla del agente adversarial-code-architecture-reviewer. Se copia a docs/reports/<carpeta>/architecture-review.md y se rellena; <carpeta> es la fecha de la revisión (AAAA-MM-DD, con -2, -3… si hay otra el mismo día). Una vez escrito no se reescribe: de él solo cambian después «Estado» y «Siguiente», como en los ADR. No se quita ninguna sección: si no hay nada, «Nada». -->

| Campo | Valor |
| --- | --- |
| Revisión | n.º 2 |
| Fecha | 2026-11-22 |
| Estado | Sustituida por la [n.º 3](../2026-12-03/architecture-review.md) |
| Commit | `d7dfa9f` en `feat/captura-foto-gps` (13 ficheros sin commit, ninguno de código, pruebas, scripts, plugins, `app.json`, `package.json`, ADR ni PRD) |
| Anterior | [n.º 1 · 2026-11-20](../2026-11-20/architecture-review.md) |
| Siguiente | [n.º 3 · 2026-12-03](../2026-12-03/architecture-review.md) |
| Pareja | [Código n.º 2](code-review.md) |
| Síntesis | [Síntesis n.º 2](synthesis-review.md): prólogo y estado de la corrección |
| Veredicto | **ROTA** (anterior: ROTA) |
| Reglas | 5 de 16 cumplen (anterior: 5 de 14; R15 y R16 son nuevas); incumplen: R3, R4, R5, R6, R7, R8, R10, R12, R14, R15, R16 |
| ADR | 61 técnicos vigentes: 55 cumplen, 5 en parte, 1 no cumple; 0 consecuencias que tocan y no se han hecho; 5 decisiones sin ADR |
| Imports prohibidos | 67, de ellos 14 solo de tipo (anterior: 67, 14 de tipo) |
| Hallazgos | 1 críticos, 3 altos, 7 medios, 4 bajos |
| Desde la anterior | 0 corregidos, 13 siguen, 0 empeoran, 2 nuevos, 0 pasan a deuda aceptada |

## 1. Resumen

La arquitectura no se ha movido desde la n.º 1: el código de `src/` es el mismo (el commit `285ebbc` guardó lo que la n.º 1 revisó en disco) y la matriz de imports da exactamente los mismos números (527 imports, 67 prohibidos). El dominio sigue aislado (R1, R2 y R9 cumplen), pero los casos de uso dependen de adaptadores y de librerías del móvil (R3, 17 imports), la UI usa los adaptadores y `expo-sqlite` directamente (R4, 47 imports en 22 de 42 ficheros), las entidades viven en `db.ts` (R6) y no hay ningún puerto (R7). Esta revisión añade la comprobación de los 105 ADR: de los 61 técnicos vigentes, el código cumple 55; ADR-0011 no se cumple, y ADR-0013, 0041, 0045, 0081 y 0093 solo en parte. Las dos reglas nuevas incumplen por poco: ADR que ya no describen el código y un índice de ADR que no recoge 13 sustituciones parciales (R15), y 5 decisiones técnicas sin ADR (R16). Ningún hallazgo se ha corregido; ninguno empeora.

## 2. Cambios desde la revisión anterior

- **Rango revisado:** `6e547fb..d7dfa9f` (2 commits: `285ebbc` y `d7dfa9f`; en `src/` cambian 8 ficheros, de ellos 2 nuevos, `iconosDeTipo.ts` y `marcadoresSpot.ts`; 0 borrados). Es el árbol sin commit que ya revisó la n.º 1: `git diff --stat 6e547fb..HEAD -- src tests scripts plugins index.ts` da 11 ficheros, +477/−86.
- **Corregido:** nada (sección 7). La tabla «Estado de la corrección» de la [síntesis n.º 1](../2026-11-20/synthesis-review.md) tiene los 13 `ARQ` en «Pendiente», sin commit.
- **Lista de reglas:** pasa de 14 a 16. R15 (ADR técnicos vigentes cumplidos y nada de los sustituidos) y R16 (ninguna decisión técnica sin ADR) son nuevas y las dos incumplen. Por eso «5 de 16» no es comparable con «5 de 14»: las 5 que cumplen son las mismas (R1, R2, R9, R11 y R13).
- **Reglas que cambian de estado:** ninguna de R1–R14. Todos los recuentos coinciden con la n.º 1 (sección 5).
- **Recuentos corregidos de la n.º 1:** la UI tiene 42 ficheros, no 38 (la n.º 1 no contó los `.ts` de `src/componentes/`, como señaló su síntesis): R4 queda «22 de 42». `db.ts` pasa de 12 a 13 commits y `tema.ts` de 11 a 12 (el commit `285ebbc`).
- **Estructura:** `src/iconosDeTipo.ts` (dominio, declarado en `CLAUDE.md` por `285ebbc`) y `src/marcadoresSpot.ts` (generado, sin capa) ya tienen commit. Sin capas ni puertos nuevos. ADR nuevos: 0102, 0103, 0104 y 0105 (sección 8.6); ninguno de arquitectura.
- **Nuevo:**
  - ARQ-014 (R15): ADR-0013 sigue «Aceptada» con un arranque y una ruta `/` que ya no existen; el índice de ADR no recoge 13 sustituciones parciales; quedan restos de ADR sustituidos (el parámetro `cerca`, COD-025). Viene de antes del rango; aparece porque R15 es nueva;
  - ARQ-015 (R16): 5 decisiones técnicas sin ADR. También viene de antes; aparece porque R16 es nueva.

## 3. Arquitectura declarada

Lo que dicen `docs/prd.md` («Arquitectura», líneas 196-238, sin cambios en el rango), ADR-0011 y `CLAUDE.md` («Capas»). Las contradicciones entre ellos están en ARQ-009 (R14).

| Capa | Ficheros declarados | Puede importar | No puede importar |
| --- | --- | --- | --- |
| Dominio | Según `CLAUDE.md`, 14: `asignacion`, `paleta`, `periodos`, `marcha`, `recorrido`, `cerca`, `encuadre`, `direcciones`, `parametrosMapa`, `idioma`, `sigueme`, `localizadores`, `aspecto` e `iconosDeTipo`. ADR-0011 solo nombra `asignacion.ts` | Solo dominio (con `.ts`) | Todo lo demás |
| Casos de uso | Según `CLAUDE.md`: `diario`, `importar`, `alrededor` y `pruebas` (solo en desarrollo). ADR-0011: `diario` e `importar`. El PRD los llama «Aplicación» y dice que «definen los puertos» | Dominio y puertos. El PRD: «la aplicación solo importa el dominio» (`prd.md:237`) | `expo-*`, `react-native`, adaptadores |
| Puertos | Ninguno. ADR-0011: «de momento implícitos: las funciones de cada módulo». El PRD nombra 10 (`GaleriaPort`, `RepositorioPort`, `CamaraPort`, `UbicacionPort`, `AvisosPort`, `MapaBasePort`, `IdentidadPort`, `MetricasPort`, `PublicacionPort` y `LocalizadoresPort`) | Dominio | Adaptadores |
| Adaptadores de salida | Según `CLAUDE.md`: `db`, `galeria`, `notificaciones`, `externos`, `seguimiento`, `tareas` y `traccar`. ADR-0011: `db` y `galeria` | Dominio, puertos, su librería | Otros adaptadores, pantallas |
| Adaptadores de entrada (pantallas y componentes) | `src/app/` y `src/componentes/`: 42 ficheros. El PRD añade la tarea de «Sígueme» como adaptador de entrada (`prd.md:205` y `:232`), que `CLAUDE.md` pone entre los de salida | Casos de uso, dominio | Adaptadores de salida, `expo-sqlite`, `expo-media-library`, `expo-location` |

## 4. Arquitectura real

### 4.1 Matriz de dependencias (capa → capa)

Número de imports de cada capa (fila) a cada capa (columna), con el valor anterior entre paréntesis. «t*n*»: *n* de ellos son solo de tipo. Los prohibidos, en **negrita**. Librerías nativas: `expo*`, `react-native*`, `@maplibre/*` y `@react-native-community/*`.

| De \ A | Dominio | Casos de uso | Puertos | Adaptadores | Pantallas y componentes | Librerías nativas |
| --- | --- | --- | --- | --- | --- | --- |
| Dominio | 11 · t3 (11 · t3) | 0 (0) | 0 (0) | 0 (0) | 0 (0) | 0 (0) |
| Casos de uso | 8 · t1 (8 · t1) | 2 (2) | 0 (0) | **10** (10) | 0 (0) | **7 · t4** (7 · t4) |
| Adaptadores | 12 · t5 (12 · t5) | 1 (1) | 0 (0) | **3 · t1** (3 · t1) | 0 (0) | 12 · t1 (12 · t1) |
| Pantallas y componentes | 42 · t8 (42 · t8) | 16 · t3 (16 · t3) | 0 (0) | **26 · t6** (26 · t6) | 121 (121) | 106 · t4 (106 · t4), de ellos **21 · t3** (21 · t3) a `expo-sqlite` (17), `expo-media-library` (3) y `expo-location` (1) |
| Sin capa | 14 · t2 (14 · t2) | 0 (0) | 0 (0) | 1 (1) | 0 (0) | 2 (2) |

Fuera de las columnas de la plantilla (sin cambios):

- **Imports hacia ficheros sin capa** (`tema.ts`, `textos/`, `errores.ts` y `navegacionMapa.ts`): casos de uso 2, adaptadores 4, pantallas y componentes 61 (t15), y entre ellos 14 (t6).
- **Otras librerías** (`react`, `geojson`, iconos): pantallas y componentes 52 (t4).
- **Total:** 527 imports (527). 67 prohibidos (67), de ellos 14 solo de tipo (14).

### 4.2 Diagrama

```mermaid
flowchart LR
    UI["Pantallas y componentes<br/>42 ficheros"]
    UC["Casos de uso<br/>diario · importar · alrededor · pruebas"]
    PU["Puertos<br/>0 ficheros"]
    AD["Adaptadores<br/>db · galeria · externos · notificaciones<br/>seguimiento · tareas · traccar"]
    DOM["Dominio<br/>14 ficheros"]
    SC["Sin capa<br/>tema · textos · errores · navegacionMapa · marcadoresSpot"]
    NAT["Librerías nativas<br/>expo-* · react-native · maplibre"]
    UI -->|42| DOM
    UI -->|16| UC
    UI -->|26| AD
    UI -->|21 expo-sqlite, media-library, location| NAT
    UC -->|8| DOM
    UC -->|10| AD
    UC -->|7| NAT
    AD -->|12| DOM
    AD -->|3| AD
    AD -->|1 tareas a diario| UC
    AD -->|12| NAT
    UI -->|61| SC
    UC -->|2| SC
    AD -->|4| SC
    SC -->|14| DOM
    %% Las flechas prohibidas en rojo: linkStyle <n> stroke:#d33
    linkStyle 2,3,5,6,8 stroke:#d33,stroke-width:2px
```

### 4.3 Ficheros sin capa

| Fichero | Qué hace | Capa que le corresponde | Desde |
| --- | --- | --- | --- |
| `src/tema.ts` | El borde de los botones y la sombra; el registro de 148 PNG de marcadores (20 propios y 128 de `marcadoresSpot.ts`); `marcadorDeSpot`; las URLs de las teselas (`TEMAS_MAPA`); `zoomParaRadio`; reexporta `aspecto` y `paleta` | Repartido: estilos de componentes, adaptador `MapaBase` (teselas) y dominio (`zoomParaRadio` con `encuadre`) | 2026-11-11 (`8864455`) |
| `src/errores.ts` | `mensaje(e)`, que enseña el texto de un error | Componentes (cómo se presenta un error) | 2026-11-11 (`8864455`) |
| `src/navegacionMapa.ts` | `irAlMapa` con `expo-router` y estado de módulo | Adaptador de entrada (navegación), junto a `src/componentes/` | 2026-11-15 (`2ae1725`) |
| `src/textos/*.ts` (8) | Diccionarios de 7 idiomas y `textos()`, con estado en `globalThis` | Capa transversal de idiomas (ADR-0081), sin declarar en «Capas» | 2026-11-17 (`4d4f7cc`) |
| `src/marcadoresSpot.ts` | Registro generado de 128 chinchetas (`npm run marcadores`, ADR-0104) | Generado: va con el registro de imágenes de la presentación | 2026-11-20 (`285ebbc`; en la n.º 1, sin commit) |
| `index.ts` | Raíz de composición: carga `src/tareas` antes que `expo-router/entry` | Raíz, fuera de `src/` (no cuenta para R8) | — |

## 5. Reglas de arquitectura

| ID | Regla | Comando | Resultado | Estado | Anterior |
| --- | --- | --- | --- | --- | --- |
| R1 | El dominio no importa nada de fuera | `node grafo.js matriz` (sección 12); `npm test` | 0 imports del dominio fuera del dominio; los 14 módulos cargan con `node --test` (217 pruebas pasan) | Cumple | Cumple |
| R2 | Dominio con extensión `.ts` | `grep -nE "from '\./" src/{asignacion,paleta,periodos,marcha,recorrido,cerca,encuadre,direcciones,parametrosMapa,idioma,sigueme,localizadores,aspecto,iconosDeTipo}.ts` | Todos los imports de valor llevan `.ts`. El único sin extensión es `marcha.ts:5` (`import type { TipoSpot } from './asignacion'`), solo de tipo, que `CLAUDE.md` permite | Cumple | Cumple |
| R3 | Casos de uso solo dominio y puertos | `node grafo.js aristas UC AD` y `… UC NAT` | 17: 10 a adaptadores (`db` 4, `galeria` 3, `externos` 2, `seguimiento` 1) y 7 a librerías (`expo-sqlite` ×4 de tipo, `expo-image-picker`, `expo-location`, `react-native`) | Incumple | Incumple (17) |
| R4 | Pantallas sin adaptadores de salida | `node grafo.js matriz` (líneas `UI->AD`, `UI->NAT prohibidas` y `ficheros UI con prohibidos`) | 47 en 22 de 42 ficheros: 26 a adaptadores (t6) y 21 a `expo-sqlite`, `expo-media-library` y `expo-location` (t3) | Incumple | Incumple (47 en 22 ficheros; la n.º 1 decía «de 38») |
| R5 | Adaptadores sin importarse entre sí | `node grafo.js aristas AD AD` | 3: `db.ts:4` → `galeria` (tipo), `tareas.ts:4` → `db`, `tareas.ts:6` → `seguimiento` | Incumple | Incumple (3) |
| R6 | Entidades en el dominio | `grep -nE "^export (type\|interface\|class\|enum) " src/db.ts src/galeria.ts` | 12 tipos de entidad en `db.ts:15-141` y 2 en `galeria.ts:7` y `:31` | Incumple | Incumple |
| R7 | Puertos del PRD en el código | `grep -rnE "Port\b\|interface " src --include=*.ts --include=*.tsx \| grep -v textos/` · `grep -rlnE "from 'expo-(image-picker\|location)'" src` | 0 puertos. La condición de salida de ADR-0011 (publicación o cámara propia) no se cumple (`grep -rn "vision-camera\|VisionCamera\|cloudflare\|posthog" src package.json`: nada), pero cámara y ubicación no tienen ni módulo: las usan `diario.ts`, `app/index.tsx` y `seguimiento.ts` | Incumple | Incumple |
| R8 | Ningún fichero sin capa | `node grafo.js sc`; lista de «Capas» de `CLAUDE.md` | 11 (`tema.ts`, `errores.ts`, `navegacionMapa.ts` y 8 de `textos/`) y 1 generado (`marcadoresSpot.ts`) | Incumple | Incumple (11 + 1) |
| R9 | Sin dependencias circulares | `node grafo.js ciclos` (Tarjan con todos los imports y solo con los de valor) | 0 componentes fuertemente conexos de más de un fichero en los dos grafos | Cumple | Cumple |
| R10 | Dependencias hacia lo estable | `node grafo.js fan` · `git log --format= --name-only -- src \| sort \| uniq -c \| sort -rn` | Por capas, el dominio recibe 76 imports y no hace ninguno hacia fuera. Por ficheros, los más importados no son del dominio: `Aspecto.tsx` (29) y `tema.ts` (29, 12 commits); `db.ts` (22, I = 0,21, 13 commits) es tan estable por acoplamiento como el dominio y de lo que más cambia | Incumple | Incumple |
| R11 | Textos solo en `src/textos/` | `node textos.js` (API de `typescript`: `JsxText`, props de texto, `Alert.alert` y `new Error` con literales) | 7 literales, todos nombres propios (OpenStreetMap, MapLibre, Mapillary, DaSpot y «Global») | Cumple | Cumple |
| R12 | Colores solo de `Colores` | `grep -rnE "['\"\`]#[0-9a-fA-F]{3,8}['\"\`]\|rgba?\(" src/app src/componentes \| wc -l` | 69 en 15 ficheros | Incumple | Incumple (69) |
| R13 | `android/` sin editar a mano | `git ls-files android \| wc -l` · `grep -n android .gitignore` · `git log --oneline -- android` · `grep -n plugins app.json` | 0 ficheros versionados; `/android` en `.gitignore:41`; 0 commits; los dos plugins en `app.json:67-68`. `src/marcadoresSpot.ts` solo lo cambió `285ebbc`, junto con su generador | Cumple | Cumple |
| R14 | Documentación igual que el código | ADR-0011, `prd.md:196-238` y `CLAUDE.md` «Capas» frente al grafo | Las 7 contradicciones de ARQ-009 siguen; además, 3 ADR vigentes deciden lo que el PRD prohíbe (ADR-0054, ADR-0066 y ADR-0085) | Incumple | Incumple (7) |
| R15 | ADR técnicos vigentes cumplidos; nada de los sustituidos | Sección 8.2 y 8.4 | 61 técnicos vigentes: 55 cumplen, 5 en parte (0013, 0041, 0045, 0081, 0093) y 1 no (0011). Restos de 0060 y 0070 (sustituidos en parte por 0071) y de 0090 y 0092 (por 0105). El índice no recoge 13 sustituciones parciales | Incumple | — (regla nueva) |
| R16 | Ninguna decisión técnica sin ADR | Sección 8.5: `package.json`, `app.json`, `patches/`, patrones del código, `scripts/` | 5 decisiones sin ADR | Incumple | — (regla nueva) |

## 6. Hallazgos

Del más grave al menos. ID `ARQ-NNN`, incremental entre revisiones; un hallazgo que sigue abierto conserva su ID. Aquí van los abiertos (nuevos, que siguen o que empeoran); los corregidos solo aparecen en la sección 7.

### ARQ-001 · Los casos de uso dependen de adaptadores concretos y de librerías del móvil

- **Gravedad:** Crítico
- **Regla:** R3
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-001`, `COD-007`
- **Dónde:** 17 imports:
  - `src/diario.ts:2` (`expo-image-picker`), `:3` (`expo-location`), `:4` (`expo-sqlite`, tipo), `:5` (`react-native`), `:7-42` (`db`), `:44` (`externos`), `:45` (`galeria`) y `:47` (`seguimiento`);
  - `src/importar.ts:1`, `:2` (`db`) y `:4` (`galeria`);
  - `src/alrededor.ts:3`, `:23` (`db`) y `:36` (`externos`);
  - `src/pruebas.ts:4`, `:6` (`db`) y `:7` (`galeria`).
- **Qué falla:** la capa de aplicación, que según el PRD «solo importa el dominio» y «define los puertos», importa el adaptador SQLite (las 21 funciones de `diario.ts` que tocan datos reciben `SQLiteDatabase`) y cuatro librerías del móvil.
- **Evidencia:** matriz 4.1: `UC → AD = 10` y `UC → NAT = 7`, iguales que en la n.º 1. `git log 6e547fb..HEAD -- src/diario.ts src/importar.ts src/alrededor.ts src/pruebas.ts` no da nada.
- **Consecuencia:** el PRD («Por qué hexagonal») dice que la fase 2 «entra como adaptadores nuevos (VisionCamera, copia de seguridad en R2) sin tocar el dominio». Hoy la cámara propia se mete dentro de `diario.ts`; la copia de seguridad (T28) o cambiar de base de datos obliga a tocar los 4 casos de uso y las 37 firmas con `SQLiteDatabase` de fuera de `db.ts`; y los casos de uso no se pueden probar sin móvil (0 pruebas).
- **Arreglo propuesto:**
  1. Definir en la aplicación los puertos como tipos: `RepositorioPort` (solo las funciones que usan los casos de uso), `GaleriaPort`, `CamaraPort`, `UbicacionPort`, `GrabacionPort` y `FuentesCercaPort`.
  2. Que cada caso de uso los reciba en un objeto `deps` en lugar de `db: SQLiteDatabase`.
  3. `db.ts`, `galeria.ts`, `externos.ts` y `seguimiento.ts` los implementan; se montan en `_layout.tsx` y en `tareas.ts`.
- **Documento afectado:** ADR-0011 (un ADR nuevo que lo sustituya en parte) y `CLAUDE.md` «Capas».

### ARQ-002 · Pantallas y componentes usan los adaptadores de salida y `expo-sqlite` directamente

- **Gravedad:** Alto
- **Regla:** R4
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-002`, `COD-003`, `COD-006`
- **Dónde:** 47 imports en 22 de 42 ficheros. Los cinco primeros:
  1. `src/app/index.tsx:36` (`expo-location`), `:38` (`expo-sqlite`) y `:105-119` (8 funciones de `db`);
  2. `src/componentes/Localizadores.tsx:11` (`expo-sqlite`), `:14` (`db`) y `:33-42` (`traccar`);
  3. `src/componentes/EnMarcha.tsx:4`, `:6` (`db`), `:16` (`notificaciones`) y `:17` (`seguimiento`);
  4. `src/componentes/SelectorGaleria.tsx:14` (`expo-media-library`), `:15`, `:17` (`db`) y `:20` (`galeria`);
  5. `src/componentes/Visor.tsx:8` (`db`, tipo) y `:9` (`galeria`).

  Los demás: `_layout.tsx`, `[id].tsx`, `editar.tsx`, `Aspecto.tsx`, `Cerca.tsx`, `ControlMarcha.tsx`, `CreditoFoto.tsx`, `Idioma.tsx`, `ImportacionGaleria.tsx`, `Inicio.tsx`, `LineaTemporal.tsx`, `PermisoGaleria.tsx`, `SeguimientoGps.tsx`, `TemaMapa.tsx`, `avisoCerca.ts`, `avisosMarcha.ts` y `confirmarQuitarDelSpot.ts`.
- **Qué falla:** la UI importa más adaptadores (26) que casos de uso (16); 13 ficheros sacan la conexión con `useSQLiteContext()` y la pasan hacia abajo.
- **Evidencia:** `node grafo.js matriz`: `UI->AD 26 t 6`, `UI->NAT prohibidas 21 t 3`, `ficheros UI con prohibidos 22 de 42`. `grep -rl "useSQLiteContext()" src/app src/componentes | wc -l` da 13. El rango añadió a `index.tsx` el uso de `idRutaEnMarcha` (ADR-0104, `:577` y `:603`) sobre la misma lectura directa.
- **Consecuencia:** la copia de seguridad (T28) o un cambio de repositorio obliga a tocar 22 ficheros de UI; la publicación tendrá que leer sus datos desde las pantallas o duplicar las consultas; y la lógica de esos ficheros (COD-003) no se puede probar.
- **Arreglo propuesto:**
  1. Casos de uso de lectura (`consultas.ts`: `datosDelMapa()`, `fichaDe(spot)`, `fichaGlobal()`, `galeriaParaElegir()`).
  2. Casos de uso de ajustes y de localizadores (`ajustes.ts`, `localizadoresApp.ts`).
  3. Que la UI solo importe casos de uso y dominio; `_layout.tsx` queda como raíz de composición documentada.
  4. Que `ImportacionGaleria`, `PermisoGaleria` y `SelectorGaleria` pidan los permisos a través de `galeria.ts`.
- **Documento afectado:** PRD «Arquitectura» (la raíz de composición) y `CLAUDE.md` «Capas».

### ARQ-003 · Las entidades del modelo de datos están en el adaptador SQLite

- **Gravedad:** Alto
- **Regla:** R6
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-004`
- **Dónde:** `src/db.ts:15` (`Spot`), `:49` (`Recorrido`), `:60` (`NuevoSpotExterno`), `:68` (`FotoExternaGuardada`), `:70` (`ResumenSpot`), `:81` (`ResumenGlobal`), `:90` (`Medio`), `:100` (`PuntoMapa`), `:115` (`PuntoDeSpot`), `:118` (`OrigenMedio`), `:120` (`NuevoMedio`) y `:134` (`EntradaGaleria`); `src/galeria.ts:7` (`ItemGaleria`) y `:31` (`ItemConMarca`).
- **Qué falla:** Spot, Medio, Recorrido y la entrada de Global, entidades del PRD («Modelo de datos»), se definen en adaptadores y las importan los casos de uso, 10 ficheros de UI y otro adaptador (`db.ts:4`). El dominio nuevo del rango (`iconosDeTipo.ts:37-41`) no las puede importar y repite la forma de `Spot` con campos opcionales (`tipo?: string`).
- **Evidencia:** `grep -nE "^export (type|interface|class|enum) " src/db.ts src/galeria.ts` (R6); la sección 4.1 (`UI → AD` 26, de ellos 6 solo de tipo); `src/iconosDeTipo.ts:37-41`: `export function dibujoDeChincheta(spot: { tipo?: string; actividad?: string | null; categoria?: string | null }): string`.
- **Consecuencia:** las entidades «Publicación» y «Medio publicado» del PRD tendrán que importar `db.ts` para referirse a un Spot; cambiar el esquema cambia el tipo que usa toda la app; y cada función nueva del dominio sobre spots tiene que inventar su propio tipo estructural.
- **Arreglo propuesto:** `src/spots.ts` en el dominio, con `Spot` (unión de spot y ruta), `Medio`, `Recorrido` e `ItemGaleria`; `db.ts` y `galeria.ts` importan de ahí y traducen sus filas; `dibujoDeChincheta(spot: Spot)`. Los resúmenes (`ResumenSpot`) se quedan como tipos de lectura de la aplicación.
- **Documento afectado:** `CLAUDE.md` «Capas» (añadir `spots.ts` al dominio).

### ARQ-004 · `CamaraPort` y `UbicacionPort` no existen ni como módulo

- **Gravedad:** Alto
- **Regla:** R7
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-001`, `ARQ-001`
- **Dónde:**
  - cámara: `src/diario.ts:80-159`;
  - ubicación: `src/diario.ts:85-90`, `:274-279`, `:527-612` y `:628-685`; `src/app/index.tsx:497`; `src/seguimiento.ts:57-91`;
  - permisos de la galería en la UI: `ImportacionGaleria.tsx:3`, `PermisoGaleria.tsx:4` y `SelectorGaleria.tsx:14`.
- **Qué falla:** ADR-0011 acepta puertos implícitos como «las funciones de cada módulo», pero la cámara y la ubicación no tienen módulo: se llaman desde el caso de uso y desde una pantalla.
- **Evidencia:** `grep -rlnE "from 'expo-(image-picker|location)'" src` da `src/app/index.tsx`, `src/diario.ts` y `src/seguimiento.ts`. `grep -rnE "Port\b|interface " src --include=*.ts --include=*.tsx | grep -v textos/` no da nada.
- **Consecuencia:** el PRD prevé VisionCamera como `CamaraPort` en la fase 2 (`prd.md:221` y `:227`): hoy no hay nada que sustituir y el cambio entra en el caso de uso. Probar la captura o el centrado del mapa exige un móvil.
- **Arreglo propuesto:** `src/camara.ts` (expo-image-picker y `Linking`) y `src/ubicacion.ts` (expo-location: permiso, posición, última conocida y geocodificador), con tipos del dominio; `index.tsx:497` pide el permiso a través de un caso de uso. Las interfaces formales pueden esperar a la condición de ADR-0011; el módulo, no.
- **Documento afectado:** ADR-0011 «Consecuencias» y `CLAUDE.md` «Capas».

### ARQ-005 · Adaptadores que se importan entre sí, y `tareas.ts` mal declarado

- **Gravedad:** Medio
- **Regla:** R5
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-023`, `ARQ-003`
- **Dónde:** `src/db.ts:4` (`import type { ItemGaleria } from './galeria'`), `src/tareas.ts:4` (`db`) y `:6` (`seguimiento`). Además, `src/seguimiento.ts:10` importa `tema.ts`, que no tiene capa y desde el rango carga además `marcadoresSpot.ts` (128 `require`).
- **Qué falla:** `db.ts` depende del tipo de otro adaptador; `tareas.ts`, declarado adaptador, es la raíz de composición de la tarea sin pantalla; la grabación carga el registro de 148 PNG para leer un color.
- **Evidencia:**
  ```ts
  // src/tareas.ts:10
  definirTareaSigueme(async (posiciones) => recibirPosiciones(await openDatabaseAsync(NOMBRE_BD), posiciones));
  ```
  Por ficheros no hay ciclo (R9), pero por capas sí: casos de uso → adaptadores (`diario.ts:47`) y adaptadores → casos de uso (`tareas.ts:5`).
- **Consecuencia:** un cambio en el tipo de la galería obliga a cambiar el repositorio; un cambio en `tema.ts` o en las chinchetas llega a la tarea de «Sígueme», que corre con la pantalla apagada.
- **Arreglo propuesto:** `ItemGaleria` al dominio (ARQ-003); `seguimiento.ts` importa `COLORES_CLARO` de `aspecto.ts`; declarar `tareas.ts` (y `_layout.tsx`) como raíces de composición en `CLAUDE.md`.
- **Documento afectado:** `CLAUDE.md` «Capas».

### ARQ-006 · Once ficheros de `src/` sin capa declarada

- **Gravedad:** Medio
- **Regla:** R8
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-014`
- **Dónde:** `src/tema.ts`, `src/errores.ts`, `src/navegacionMapa.ts` y `src/textos/{index,es,en,fr,de,pl,da,nb}.ts`; además, el generado `src/marcadoresSpot.ts`.
- **Qué falla:** `CLAUDE.md` «Capas» no los nombra, así que ninguna regla dice qué pueden importar. `tema.ts` es, con `Aspecto.tsx`, el fichero más importado de `src/` (29).
- **Evidencia:** sección 4.3; `node grafo.js sc`: entran 61 imports de la UI, 4 de adaptadores y 2 de casos de uso. El commit `285ebbc` actualizó «Capas» para `iconosDeTipo.ts`, pero no para `marcadoresSpot.ts` ni para los 11 de antes.
- **Consecuencia:** pasar a MapTiler (PRD «Adaptadores de salida») toca un fichero sin capa del que dependen 29; `navegacionMapa.ts` guarda estado de módulo (`:4`) fuera de cualquier regla.
- **Arreglo propuesto:**
  1. Declarar `src/textos/` como capa transversal de idiomas, importable por todas salvo el dominio.
  2. Partir `tema.ts` (COD-014): `mapaBase.ts` como adaptador, los estilos a `src/componentes/` y `zoomParaRadio` a `encuadre.ts`.
  3. Mover `errores.ts` y `navegacionMapa.ts` a `src/componentes/`, o declararlos adaptadores de entrada.
  4. Declarar `marcadoresSpot.ts` como generado, junto al registro de imágenes.
- **Documento afectado:** `CLAUDE.md` «Capas».

### ARQ-007 · Las dependencias apuntan a módulos volátiles

- **Gravedad:** Medio
- **Regla:** R10
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-014`, `ARQ-002`
- **Dónde:** `src/tema.ts` (fan-in 29, fan-out 4, 12 commits), `src/db.ts` (fan-in 22, fan-out 6, 13 commits, 50 funciones exportadas) y `src/componentes/Aspecto.tsx` (fan-in 29).
- **Qué falla:** los dos módulos más importados no son del dominio; el adaptador concreto `db.ts` es casi tan estable por acoplamiento (I = 0,21) como `asignacion.ts` (I = 0,00), pero es el 3.º fichero que más cambia (empatado con `[id].tsx`).
- **Evidencia:** `node grafo.js fan` y `git log --format= --name-only -- src | sort | uniq -c | sort -rn`:

  | Fichero | Fan-in | Commits | Capa |
  | --- | --- | --- | --- |
  | `componentes/Aspecto.tsx` | 29 | 1 | Componente |
  | `tema.ts` | 29 | 12 | Sin capa |
  | `asignacion.ts` | 23 | 5 | Dominio |
  | `textos/index.ts` | 23 | 1 | Sin capa |
  | `componentes/Idioma.tsx` | 22 | 2 | Componente |
  | `db.ts` | 22 | 13 | Adaptador |

  (La n.º 1 dio 2 commits para `Aspecto.tsx` y `textos/index.ts`; `git log --oneline -- src/componentes/Aspecto.tsx src/textos/index.ts` da 1 cada uno.)
- **Consecuencia:** el esquema va por la versión 12 (`db.ts:143`), con `db.ts` en 13 de los 47 commits; cada migración puede romper hasta 22 importadores, de ellos 17 de UI.
- **Arreglo propuesto:** con ARQ-002, el fan-in de `db.ts` baja a los casos de uso (4) y a las raíces de composición (2); con COD-014, `tema.ts` se reparte.
- **Documento afectado:** Nada (consecuencia de ARQ-002 y ARQ-006).

### ARQ-008 · Colores fijos fuera de `Colores`

- **Gravedad:** Medio
- **Regla:** R12
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-009`
- **Dónde:** 69 en 15 ficheros: `Visor.tsx` 14, `index.tsx` 14, `SelectorGaleria.tsx` 8, `[id].tsx` 7, `LineaTemporal.tsx` 5, `Inicio.tsx` 5, `Cerca.tsx` 3, `editar.tsx` 3, `PanelMapa.tsx` 2, `Localizadores.tsx` 2, `CreditoFoto.tsx` 2, `PistaMapa.tsx` 1, `AvisoOsm.tsx` 1, `Aviso.tsx` 1 y `gestion.tsx` 1.
- **Qué falla:** ADR-0093 obliga a sacar de `Colores` todo color de las pantallas.
- **Evidencia:** `grep -rcE "['\"\`]#[0-9a-fA-F]{3,8}['\"\`]|rgba?\(" src/app src/componentes | grep -v ":0$"`. La síntesis n.º 1 contó 55 porque su patrón no cogía los 14 `color="#…"` con comillas dobles (p. ej. `Visor.tsx:93`).
- **Consecuencia:** el modo oscuro (ADR-0093) no llega a esos 69 sitios, ni ningún tema nuevo.
- **Arreglo propuesto:** ver COD-009.
- **Documento afectado:** Nada.

### ARQ-009 · La documentación de arquitectura no describe el código

- **Gravedad:** Medio
- **Regla:** R14
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-001`, `ARQ-004`, `ARQ-006`, `ARQ-010`
- **Dónde:** `docs/adr/0011-arquitectura-por-capas.md:14-19`, `docs/prd.md:196-238` y `CLAUDE.md` «Capas»; además `docs/adr/0054-…md`, `0066-…md` y `0085-…md`.
- **Qué falla:** siguen las 7 contradicciones de la n.º 1:
  1. ADR-0011 declara 1 fichero de dominio, 2 casos de uso y 2 adaptadores; hay 14, 4 y 7, y ningún ADR lo sustituye.
  2. «La aplicación solo importa el dominio» (`prd.md:237`): importa 10 adaptadores y 7 librerías.
  3. La aplicación «define los puertos» (`prd.md:231`) y el PRD dibuja 10: hay 0.
  4. «El dominio se prueba con adaptadores falsos» (`prd.md:236`): no hay ningún falso.
  5. El dominio no conoce «ningún servicio externo» (`prd.md:198`): `cerca.ts` y `localizadores.ts` contienen el formato de 5 servicios.
  6. El PRD pone la tarea de «Sígueme» como adaptador de entrada (`prd.md:205` y `:232`); `CLAUDE.md`, entre los de salida.
  7. `CLAUDE.md` no sitúa `tema.ts`, `errores.ts`, `navegacionMapa.ts`, `textos/` ni `marcadoresSpot.ts`.

  Evidencia nueva: tres ADR vigentes deciden justo lo que el PRD prohíbe, sin decir que se apartan de él: ADR-0054 («Dominio puro: `src/cerca.ts`: consultas, lectura de Overpass y Commons»), ADR-0066 (`posicionEnDosPasos` con expo-location en el caso de uso, `diario.ts:546`) y ADR-0085 (lectura de la API de Traccar en `localizadores.ts:51-66` y `:166-230`).
- **Evidencia:** secciones 3, 4.1 y 5; `CLAUDE.md` «Antes de nada»: «Si el código no lo cumple, se corrige el código; si el usuario decide algo que lo contradice, primero se actualiza el PRD».
- **Consecuencia:** quien siga el PRD o ADR-0011 para añadir la publicación diseñará contra una arquitectura que no existe; los agentes leen `CLAUDE.md` como fuente de verdad; y los ADR que contradicen al PRD sin actualizarlo rompen el orden de fuentes de `CLAUDE.md`.
- **Arreglo propuesto:**
  - un ADR nuevo que sustituya en parte a ADR-0011, con las capas reales, las raíces de composición y la decisión sobre los puertos;
  - en el PRD, la regla de dependencias como está o como se quiera llegar, con plazo;
  - en `CLAUDE.md` «Capas», los ficheros que faltan.
- **Documento afectado:** ADR-0011, ADR-0054, ADR-0066, ADR-0085, `docs/prd.md` «Arquitectura» y `CLAUDE.md` «Capas».

### ARQ-010 · El formato de cinco proveedores externos vive en el dominio

- **Gravedad:** Medio
- **Regla:** R1. Por imports se cumple; el hallazgo es de fondo, porque el PRD dice que el dominio no conoce «ningún servicio externo».
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-013`, `ARQ-009`
- **Dónde:**
  - `src/cerca.ts`: Overpass QL (`:178-193`) y su lectura (`:245-335`); Commons (`:538-666`); Wikidata (`:603-619`); Mapillary (`:769-815`);
  - `src/localizadores.ts`: la API de Traccar (`:51-66`; `:166-230`).
- **Qué falla:** el dominio construye las consultas y lee las respuestas de servicios concretos; los adaptadores (`externos.ts`, `traccar.ts`) solo hacen el `fetch`. ADR-0054 y ADR-0085 lo deciden así (ARQ-009).
- **Evidencia:**
  ```ts
  // src/cerca.ts:769
  export function consultaMapillary(punto: Coordenadas, radioM: number, limite: number) {
  ```
- **Consecuencia:** el PRD dice que «cambiar de proveedor es cambiar un adaptador»; cambiar Mapillary, Overpass o el servidor de localizadores obliga a editar el dominio y sus pruebas (`tests/cerca.test.ts`, `tests/localizadores.test.ts`).
- **Arreglo propuesto:** mover las funciones `consulta*`, `leer*`, `fotosDe*` y `*Traccar` a módulos de adaptador puros (`src/externos/overpass.ts`, `commons.ts`, `mapillary.ts`, `src/traccarFormato.ts`), sin Expo, para seguir probándolos con `node --test`. El dominio se queda con `ElementoCerca`, `FotoExterna` y la geometría.
- **Documento afectado:** `CLAUDE.md` «Capas»; ADR-0054 y ADR-0085.

### ARQ-011 · Ninguna regla de capas está automatizada

- **Gravedad:** Medio
- **Regla:** R1–R6. Sin función de idoneidad que las haga cumplir.
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** Nada
- **Dónde:** `eslint.config.js` (solo `expoConfig` e `ignores`).
- **Qué falla:** nada impide que un import prohibido nuevo entre en `lint` ni en `tsc`.
- **Evidencia:** `git log 6e547fb..HEAD -- eslint.config.js` no da nada; `cat eslint.config.js`: `defineConfig([expoConfig, { ignores: ['dist/*'] }])`.
- **Consecuencia:** la erosión es invisible entre una revisión y otra; la publicación o T28 pueden añadir imports de UI a `db.ts` sin que nadie lo note.
- **Arreglo propuesto:** bloques `files` + `no-restricted-imports` en `eslint.config.js` (regla del núcleo de ESLint, sin dependencias nuevas): en `error` para los 14 ficheros del dominio (`expo*`, `react*`, `./db`, `./diario`…); en `warn` para los casos de uso y para `src/app/**` y `src/componentes/**`.
- **Documento afectado:** ADR-0021 (un ADR nuevo que lo amplíe).

### ARQ-012 · «Dominio» quiere decir «sin Expo», no «reglas del negocio»

- **Gravedad:** Bajo
- **Regla:** R8 (y R14)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-009`
- **Dónde:** `src/aspecto.ts` (colores de pantallas), `src/paleta.ts` (hex, guiones y anchos de línea), `src/iconosDeTipo.ts` (nombres de glifos de MaterialCommunityIcons e Ionicons, `:7-29`; y desde el rango, `dibujoDeChincheta`, que nombra PNG generados), `src/parametrosMapa.ts` (parámetros de Expo Router) e `src/idioma.ts`.
- **Qué falla:** 5 de los 14 ficheros del dominio son presentación pura.
- **Evidencia:** `iconosDeTipo.ts:29`: `export const ICONO_RUTA_SIN_TIPO = 'trail-sign';`.
- **Consecuencia:** «dominio 14/14 con pruebas» exagera; cambiar de librería de iconos o de navegación toca el dominio.
- **Arreglo propuesto:** declarar en `CLAUDE.md` una capa de «presentación pura» (sin Expo, probada con Node) aparte del dominio.
- **Documento afectado:** `CLAUDE.md` «Capas».

### ARQ-013 · Un caso de uso solo de desarrollo forma parte del grafo de producción

- **Gravedad:** Bajo
- **Regla:** R3 (y R4, R15 por ADR-0041)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-020`
- **Dónde:** `src/componentes/Inicio.tsx:18` importa `asegurarRutaDePrueba` de `src/pruebas.ts`, que importa `db` (`:6`) y `galeria` (`:7`).
- **Qué falla:** ADR-0041 y `CLAUDE.md` dicen que `pruebas.ts` es «solo en desarrollo», pero entra en el paquete de producción; solo lo frena `__DEV__` en tiempo de ejecución (`Inicio.tsx:76`).
- **Evidencia:** la arista `UI → UC` `Inicio.tsx:18` → `pruebas.ts` (`node grafo.js aristas UI UC`).
- **Consecuencia:** código de desarrollo con acceso al álbum y a la base de datos va en el APK de producción.
- **Arreglo propuesto:** `if (__DEV__) { const { asegurarRutaDePrueba } = require('../pruebas'); … }`, o un módulo vacío en producción.
- **Documento afectado:** Nada.

### ARQ-014 · ADR que ya no describen el código, sustituciones sin anotar en el índice y restos de ADR sustituidos

- **Gravedad:** Bajo
- **Regla:** R15
- **Estado:** Nuevo (la regla es nueva; los hechos son anteriores al rango)
- **Relacionado:** `COD-025`
- **Dónde:**
  1. **ADR-0013** (`docs/adr/0013-expo-router.md:12-13` y `:25`), «Aceptada» y sin sustituir: dice `"main": "expo-router/entry"`, `/`: Mis spots, y que se eliminó `index.ts`. El código tiene `"main": "index.ts"` (`package.json:4`, por ADR-0082) e `index.tsx` es el mapa (ADR-0070). Ni ADR-0070 ni ADR-0082 se declaran sustitutos de ADR-0013.
  2. **Índice `docs/adr/README.md`:** 13 sustituciones parciales que están en el fichero del ADR sustituido y no en la columna «Estado» del índice: 0036 (por 0072), 0044 (por 0051), 0054 (por 0080), 0060 (por 0071), 0062 (por 0079), 0063 (por 0065), 0066 (por 0070), 0067 (por 0070, 0071, 0079 y 0080), 0070 (por 0071) y 0082 (por 0084). Además, ADR-0050 «amplía» ADR-0035 y no lo dice ni el fichero de 0035 ni el índice.
  3. **Restos de lo sustituido** (sección 8.4): el parámetro `cerca` del enlace al mapa (ADR-0060 y ADR-0070, sustituidos en esa parte por ADR-0071) y el comentario «uno al azar de los 5» (`editar.tsx:119`; ADR-0090 y ADR-0092, sustituidos en esa parte por ADR-0105). Detalle en COD-025.
  4. Los ADR técnicos que se cumplen solo en parte ya tienen su hallazgo: ADR-0011 (ARQ-001, ARQ-004, ARQ-009), ADR-0041 (ARQ-013), ADR-0045 (COD-024), ADR-0081 (COD-008) y ADR-0093 (ARQ-008).
- **Qué falla:** `docs/adr/README.md` (R15) pide que, si una decisión cambia, el antiguo pase a «Sustituida (en parte) por» y se actualice el índice. ADR-0013 no se marcó, y el índice se quedó atrás en 10 ADR.
- **Evidencia:**
  - `grep -n "main\|Mis spots" docs/adr/0013-expo-router.md` · `sed -n 4p package.json`;
  - `for n in 0036 0044 0054 0060 0062 0063 0066 0067 0070 0082; do grep -E "^\| \[$n\]" docs/adr/README.md; done` (columna «Estado»: «Aceptada», «En curso» o sin el sustituto) frente a `grep -n "Sustituida en parte\|sustituido en parte" docs/adr/<n>-*.md` (líneas 3-4 de cada fichero);
  - el índice de 0060 sigue titulándolo «el enlace `daspot://…&cerca=1` lo pide (A1)», con Estado «Aceptada».
- **Consecuencia:** `CLAUDE.md` pone el índice de ADR como tercera fuente de verdad. Quien lo lea cree vigente el enlace `cerca=1` (por eso el parámetro sigue en `parametrosMapa.ts`, su prueba y `mapa.tsx`) y que la app arranca en Mis spots. Cada agente que compruebe ADR (esta revisión incluida) tiene que abrir los 105 ficheros para saber qué parte sigue en pie.
- **Arreglo propuesto:**
  1. Marcar ADR-0013 «Sustituida en parte por ADR-0070 (la ruta `/`) y ADR-0082 (el `main`)», y en ADR-0070 y ADR-0082 añadir «Sustituye en parte a ADR-0013».
  2. Copiar al índice las 13 sustituciones parciales y la ampliación de 0035.
  3. Quitar el parámetro `cerca` y corregir el comentario (COD-025).
- **Documento afectado:** `docs/adr/0013-expo-router.md`, `docs/adr/0035-…md`, `docs/adr/0070-…md`, `docs/adr/0082-…md` y `docs/adr/README.md`.

### ARQ-015 · Decisiones técnicas sin ADR

- **Gravedad:** Bajo
- **Regla:** R16
- **Estado:** Nuevo (la regla es nueva; los hechos son anteriores al rango)
- **Relacionado:** `COD-008`, `COD-012`
- **Dónde:** las 5 de la sección 8.5:
  1. `expo-image-picker` (`package.json:15`; `src/diario.ts:2`): solo lo nombran ADR-0003, ADR-0006 y ADR-0012, los tres sustituidos. Ningún ADR vigente decide usarlo hoy (ADR-0096 decide abrir la app Cámara con `Linking.sendIntent`, pero `diario.ts` sigue llamando a `ImagePicker` 2 veces);
  2. estado global de módulo: 11 `let`/`var` de módulo, almacenes con `useSyncExternalStore` (`Localizadores.tsx:57-77`, `SeguimientoGps.tsx:16`) y el idioma en `globalThis` (`textos/index.ts:24`), que solo justifica el problema resuelto P23;
  3. presentación de errores: `src/errores.ts` (`mensaje(e)`, 41 llamadas) enseña `e.message`, sin ADR que decida cómo se muestran los errores (ADR-0081 solo dice que los textos van en `src/textos/`);
  4. `@types/geojson` (`package.json:35`): tipos que usan las capas del mapa, sin ADR;
  5. `scripts/video/montar.mjs` (642 líneas, 15 apariciones de `ffmpeg`): herramienta de montaje de vídeo que depende de un binario externo, sin ADR ni mención en `CLAUDE.md`.
- **Qué falla:** `CLAUDE.md`: «Cada decisión técnica es un ADR»: librerías de `package.json`, patrones y herramientas.
- **Evidencia:** `grep -rl "image-picker" docs/adr` (0003, 0006, 0012); `grep -rln "globalThis" docs/adr docs/problemas-resueltos` (solo P23 y su índice); `grep -rl "geojson" docs/adr` (nada); `grep -rl "montar.mjs\|scripts/video" docs/adr` (nada); `grep -rnE "^let |^var " src | wc -l` (11).
- **Consecuencia:** cambiar de librería de cámara (VisionCamera, PRD fase 2) parte sin saber por qué se eligió la actual; cada función nueva con estado global elige su patrón (COD-012); el formato de los errores al usuario no tiene dueño (COD-008).
- **Arreglo propuesto:** cinco ADR cortos (o uno por grupo): la cámara del sistema con expo-image-picker; el estado global (un patrón: `useSyncExternalStore`, y `globalThis` solo para lo de P23); cómo se muestran los errores (con `textos()`); los tipos GeoJSON; las herramientas de `scripts/video/`.
- **Documento afectado:** `docs/adr/` (nuevos) y su índice.

## 7. Seguimiento de la revisión anterior

Todos los hallazgos abiertos de la [revisión n.º 1](../2026-11-20/architecture-review.md). Ninguno tiene commit de arreglo (`git log 6e547fb..HEAD` solo tiene `285ebbc` y `d7dfa9f`), y la tabla «Estado de la corrección» de la [síntesis n.º 1](../2026-11-20/synthesis-review.md) los tiene todos «Pendiente».

| ID | Título | Desde | Gravedad | Estado ahora | Corregido en | Evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| ARQ-001 | Los casos de uso dependen de adaptadores concretos y de librerías del móvil | n.º 1 · 2026-11-20 | Crítico | Sigue | — | `UC → AD = 10`, `UC → NAT = 7` (`node grafo.js matriz`) |
| ARQ-002 | Pantallas y componentes usan los adaptadores de salida y `expo-sqlite` | n.º 1 · 2026-11-20 | Alto | Sigue | — | 47 imports en 22 de 42 ficheros |
| ARQ-003 | Las entidades del modelo de datos están en el adaptador SQLite | n.º 1 · 2026-11-20 | Alto | Sigue | — | `src/db.ts:15-141` |
| ARQ-004 | `CamaraPort` y `UbicacionPort` no existen ni como módulo | n.º 1 · 2026-11-20 | Alto | Sigue | — | `grep -rlnE "from 'expo-(image-picker\|location)'" src`: 3 ficheros |
| ARQ-005 | Adaptadores que se importan entre sí, y `tareas.ts` mal declarado | n.º 1 · 2026-11-20 | Medio | Sigue | — | `src/db.ts:4`, `src/tareas.ts:4` y `:6` |
| ARQ-006 | Once ficheros de `src/` sin capa declarada | n.º 1 · 2026-11-20 | Medio | Sigue | — | Sección 4.3 |
| ARQ-007 | Las dependencias apuntan a módulos volátiles | n.º 1 · 2026-11-20 | Medio | Sigue | — | `tema.ts` 29/12 commits; `db.ts` 22/13 commits |
| ARQ-008 | Colores fijos fuera de `Colores` | n.º 1 · 2026-11-20 | Medio | Sigue | — | 69 en 15 ficheros |
| ARQ-009 | La documentación de arquitectura no describe el código | n.º 1 · 2026-11-20 | Medio | Sigue (con evidencia nueva: ADR-0054, 0066 y 0085) | — | `docs/prd.md:198`, `:231`, `:236`, `:237` |
| ARQ-010 | El formato de cinco proveedores externos vive en el dominio | n.º 1 · 2026-11-20 | Medio | Sigue | — | `src/cerca.ts:769`; `src/localizadores.ts:51-66` |
| ARQ-011 | Ninguna regla de capas está automatizada | n.º 1 · 2026-11-20 | Medio | Sigue | — | `eslint.config.js` sin cambios en el rango |
| ARQ-012 | «Dominio» quiere decir «sin Expo» | n.º 1 · 2026-11-20 | Bajo | Sigue | — | `src/iconosDeTipo.ts:29` |
| ARQ-013 | Un caso de uso solo de desarrollo forma parte del grafo de producción | n.º 1 · 2026-11-20 | Bajo | Sigue | — | `src/componentes/Inicio.tsx:18` |

## 8. Decisiones frente a código (ADR)

Qué se decidió en los ADR y qué se ha hecho de verdad. Lo que falle va como hallazgo `ARQ-NNN` (R15 o R16), o cita el hallazgo que ya lo cubre.

### 8.1 Clasificación

La n.º 1 no clasificó los ADR (su sección 8 solo comprobaba 12): esta es la primera clasificación, y el valor anterior es «—». Estado según la cabecera de cada fichero (`grep -m1 "Estado" docs/adr/<n>-*.md` y las notas de las líneas 3-4): 66 «Aceptada», 29 «Sustituida en parte» y 10 «Sustituida».

| Tipo | Vigentes | Sustituidos u obsoletos | Total |
| --- | --- | --- | --- |
| Arquitectura | 1 (—) | 0 (—) | 1 (—) |
| Librería | 8 (—) | 2 (—) | 10 (—) |
| Datos | 2 (—) | 3 (—) | 5 (—) |
| Compilación | 4 (—) | 1 (—) | 5 (—) |
| Convención | 2 (—) | 0 (—) | 2 (—) |
| Mixto | 44 (—) | 0 (—) | 44 (—) |
| Producto | 34 (—) | 4 (—) | 38 (—) |
| **Total** | **95** | **10** | **105** |

Todos los ADR del índice. «Cambio desde la anterior»: «Nuevo» si el ADR se creó en el rango, «Modificado» si su fichero cambió en el rango (`git log 6e547fb..HEAD --name-only -- docs/adr`), «=» si no; ninguno se reclasifica, porque no había clasificación.

| ADR | Título corto | Estado | Tipo | Parte técnica (si es Mixto) | Cambio desde la anterior |
| --- | --- | --- | --- | --- | --- |
| ADR-0001 | Expo con TypeScript | Aceptada | Librería | — | = |
| ADR-0002 | Probar con Expo Go | Sustituida | Compilación | — | = |
| ADR-0003 | Cámara del sistema y GPS | Sustituida | Librería | — | = |
| ADR-0004 | Copiar fotos a documentos | Sustituida | Datos | — | = |
| ADR-0005 | react-native-maps | Sustituida | Librería | — | = |
| ADR-0006 | Leer la galería sin copiar | Sustituida | Datos | — | = |
| ADR-0007 | Agrupación automática en spots | Sustituida | Producto | — | = |
| ADR-0008 | Development build local | Aceptada | Compilación | — | = |
| ADR-0009 | Rutas largas en Windows | Aceptada | Compilación | — | = |
| ADR-0010 | MapLibre con OpenFreeMap | Aceptada | Librería | — | = |
| ADR-0011 | Capas hacia hexagonal | Aceptada | Arquitectura | — | = |
| ADR-0012 | Solo medios propios y álbum | Sustituida | Datos | — | = |
| ADR-0013 | Expo Router | Aceptada | Librería | — | = |
| ADR-0014 | Spots del usuario y asignación por GPS | Aceptada | Mixto | `spotParaPunto` en el dominio, `asignado_a_mano`, BD v4 | = |
| ADR-0015 | Global, índice de la galería | Sustituida en parte | Mixto | Tabla `galeria` (BD v5); `ImportacionGaleria` con `version` | = |
| ADR-0016 | Spots como eventos | Sustituida en parte | Producto | — | = |
| ADR-0017 | Renombrar a DaSpot | Aceptada | Compilación | — | = |
| ADR-0018 | Botón de inicio | Aceptada | Producto | — | = |
| ADR-0019 | Mapa único y marcador por spot | Sustituida en parte | Mixto | Un PNG por color registrado con `Images` | = |
| ADR-0020 | Migraciones con `user_version` | Aceptada | Datos | — | = |
| ADR-0021 | Tipos, lint y pruebas | Aceptada | Convención | — | = |
| ADR-0022 | Mantener React Native | Aceptada | Librería | — | = |
| ADR-0023 | expo-image y expo-video | Aceptada | Librería | — | = |
| ADR-0024 | Iconos generados desde SVG | Sustituida en parte | Compilación | — | = |
| ADR-0025 | Accesos directos y borrado de spots | Sustituida en parte | Producto | — | Modificado (sustituida en parte por 0103) |
| ADR-0026 | Panel desplegable de spots | Sustituida en parte | Producto | — | = |
| ADR-0027 | Captura desde un spot, directa | Aceptada | Producto | — | = |
| ADR-0028 | Visor deslizable | Sustituida en parte | Producto | — | = |
| ADR-0029 | Sin líneas al centro del spot | Aceptada | Producto | — | = |
| ADR-0030 | Global, un spot más | Sustituida en parte | Producto | — | = |
| ADR-0031 | Línea temporal virtualizada | Aceptada | Mixto | Parámetros de la `FlatList` | = |
| ADR-0032 | Quitar fotos y barra fija | Sustituida en parte | Producto | — | = |
| ADR-0033 | Parche SVG de expo-image | Aceptada | Librería | — | = |
| ADR-0034 | Ubicaciones de pocas en pocas | Aceptada | Librería | — | = |
| ADR-0035 | Ver y situar cada foto | Aceptada | Mixto | Latitud y longitud en `Medio` | = |
| ADR-0036 | Alejar el mapa | Sustituida en parte (línea 4; su `Estado` dice «Aceptada») | Producto | — | = |
| ADR-0037 | Insignias de foto en el mapa | Aceptada | Mixto | Insignias generadas con sharp | = |
| ADR-0038 | Miniatura al tocar una foto | Aceptada | Producto | — | = |
| ADR-0039 | Filtrar por año y mes | Aceptada | Mixto | `periodos.ts` en el dominio, con pruebas | = |
| ADR-0040 | Spot activo en el mapa | Aceptada | Producto | — | = |
| ADR-0041 | Rutas y ruta de prueba | Sustituida en parte | Mixto | BD v6, columna `tipo`, `listarZonas`, `pruebas.ts` solo en desarrollo | = |
| ADR-0042 | No leer archivos enteros (AVIF) | Aceptada | Librería | — | = |
| ADR-0043 | En marcha y accesos del icono | Sustituida en parte | Mixto | expo-quick-actions y tabla `en_marcha` | = |
| ADR-0044 | Inicio con pestañas | Sustituida en parte | Producto | — | = |
| ADR-0045 | Rutas aparte y botones con borde | Sustituida en parte | Mixto | El borde común `bordeBotonDe` | = |
| ADR-0046 | Anterior y siguiente en la miniatura | Aceptada | Producto | — | = |
| ADR-0047 | Las dos listas alejan igual | Sustituida | Producto | — | = |
| ADR-0048 | Notificación fija de la marcha | Sustituida en parte | Mixto | expo-notifications y su plugin | = |
| ADR-0049 | Permisos de la notificación | Aceptada | Mixto | `<queries>` en `withConsultasAndroid` | = |
| ADR-0050 | Visor: arriba qué es, abajo qué hacer | Aceptada | Producto | — | = |
| ADR-0051 | Fondo propio en la cabecera | Aceptada | Producto | — | = |
| ADR-0052 | Velo del mapa | Sustituida | Producto | — | = |
| ADR-0053 | Toque con el color de la chincheta | Sustituida | Producto | — | = |
| ADR-0054 | Cerca: fuentes abiertas | Sustituida en parte | Mixto | Caso de uso `alrededor.ts`, adaptador `externos.ts`, formato en `cerca.ts` | = |
| ADR-0055 | OWASP MASVS-L1 y privacidad | Aceptada | Convención | — | = |
| ADR-0056 | Cerca por teselas | Aceptada | Mixto | Caché `consultas_cerca` | = |
| ADR-0057 | Modo travesía | Aceptada | Mixto | `encuadre.ts` en el dominio | = |
| ADR-0058 | Foto oficial de Wikidata y Commons | Aceptada | Mixto | Caché `osm-v4` | = |
| ADR-0059 | Fotos de Mapillary | Aceptada | Mixto | Token de cliente en `.env.local` | = |
| ADR-0060 | Aviso de Cerca en cada envío | Sustituida en parte (nota de la línea 3) | Mixto | La barrera en el caso de uso | = |
| ADR-0061 | Copias por elemento guardado | Aceptada | Datos | — | = |
| ADR-0062 | Aviso de OpenStreetMap visible | Sustituida en parte | Producto | — | = |
| ADR-0063 | Logotipo de Mapillary | Sustituida en parte | Producto | — | = |
| ADR-0064 | Licencias de terceros | Aceptada | Mixto | `npm run licencias`; iconos por familia | = |
| ADR-0065 | Atribución de fotos de fuera | Aceptada | Producto | — | = |
| ADR-0066 | Centrar en mí en dos pasos | Sustituida en parte (nota de la línea 3) | Mixto | `posicionEnDosPasos` en `diario.ts` | = |
| ADR-0067 | Mapa con panel deslizante | Sustituida en parte (cabecera: «En curso») | Mixto | `Animated` y `PanResponder`, sin librerías de hojas | = |
| ADR-0068 | Temas del mapa | Aceptada | Mixto | `TEMAS_MAPA` | = |
| ADR-0069 | Tipo de ruta obligatorio | Aceptada | Mixto | Columna `actividad` y `TIPOS_RUTA` | = |
| ADR-0070 | Arranque en el mapa y retorno único | Sustituida en parte (nota de la línea 3) | Mixto | Router `anchor` e `irAlMapa` | = |
| ADR-0071 | Cerca solo a petición | Aceptada | Producto | — | = |
| ADR-0072 | Zoom arriba a la derecha | Sustituida en parte | Producto | — | = |
| ADR-0073 | Contraste del panel | Aceptada | Producto | — | = |
| ADR-0074 | Menús exclusivos | Aceptada | Producto | — | = |
| ADR-0075 | Diálogo antes de capturar | Aceptada | Producto | — | = |
| ADR-0076 | Pista de creación al interactuar | Aceptada | Producto | — | = |
| ADR-0077 | Buscar una dirección al crear | Sustituida en parte | Mixto | `geocodeAsync`; `direcciones.ts` en el dominio | = |
| ADR-0078 | Posición con reintento por GPS | Aceptada | Mixto | `posicionDelMovil` con reintento | = |
| ADR-0079 | Franja de créditos | Aceptada | Producto | — | = |
| ADR-0080 | Pestaña Guardados | Aceptada | Producto | — | = |
| ADR-0081 | La app en varios idiomas | Aceptada | Mixto | Diccionarios tipados en `src/textos/`; `textos()` fuera de React | = |
| ADR-0082 | «Sígueme» con el GPS | Sustituida en parte | Mixto | expo-task-manager; la tarea en `index.ts` | = |
| ADR-0083 | Nivel del seguimiento | Sustituida en parte | Mixto | Niveles en el dominio | = |
| ADR-0084 | Todas las posiciones y precisión de la línea | Aceptada | Mixto | Tabla `puntos_recorrido` | = |
| ADR-0085 | Localizadores con Traccar | Aceptada | Mixto | Token en expo-secure-store; formato en el dominio | = |
| ADR-0086 | Botones del mapa en fila | Aceptada | Producto | — | = |
| ADR-0087 | Línea sin temblor ni saltos | Aceptada | Mixto | `puntosDeLaLinea` en el dominio | = |
| ADR-0088 | Color, estilo y grosor de la línea | Sustituida en parte | Mixto | BD v11 | = |
| ADR-0089 | Ajustes con el diseño de Stitch | Aceptada | Mixto | expo-application (versión y compilación) | = |
| ADR-0090 | Colores en una fila | Sustituida en parte | Producto | — | Modificado (sustituida en parte por 0105) |
| ADR-0091 | Editar con dirección, radio y categorías | Aceptada | Mixto | BD v12 (`categoria`) | = |
| ADR-0092 | Diseño del spot en un desplegable | Sustituida en parte | Mixto | Azar inyectable en `colorAlAzar` | Modificado (sustituida en parte por 0105) |
| ADR-0093 | Modo claro, oscuro o automático | Aceptada | Mixto | `crearEstilos`/`useEstilos` y `Colores` | = |
| ADR-0094 | Editar en tarjetas | Aceptada | Producto | — | = |
| ADR-0095 | Pista de crear con mano | Aceptada | Producto | — | = |
| ADR-0096 | Sin botón de Vídeo | Aceptada | Producto | — | = |
| ADR-0097 | ✕ en la fila en marcha | Aceptada | Producto | — | = |
| ADR-0098 | Logo nuevo | Aceptada | Mixto | `npm run iconos` y PNG de marca generados | = |
| ADR-0099 | Reponer la notificación de «Sígueme» | Aceptada | Mixto | `getPresentedNotificationsAsync` | = |
| ADR-0100 | Mapa despejado con algo elegido | Aceptada | Mixto | Filtrar las capas sin desmontarlas | = |
| ADR-0101 | Lo guardado de Cerca no se edita | Aceptada | Mixto | La regla en el caso de uso (`diario.ts`) | = |
| ADR-0102 | Refresco de todo en el mapa | Aceptada | Mixto | `lecturaMapa`: cada lectura con su número | Nuevo |
| ADR-0103 | Fotos de un spot borrado, solo en Global | Aceptada | Mixto | `eliminarSpot` sin `asignado_a_mano = 0` | Nuevo |
| ADR-0104 | Sin nada elegido, solo chinchetas | Aceptada | Mixto | 128 PNG generados y `marcadoresSpot.ts` | Nuevo |
| ADR-0105 | Siete colores | Aceptada | Producto | — | Nuevo |

### 8.2 ADR técnicos vigentes frente a código

Los 61 que no son Producto, y de los Mixtos su parte técnica. De los sustituidos en parte, solo la parte que sigue vigente.

| ADR | Tipo | Qué decide | ¿Lo cumple el código? | Evidencia | Hallazgo |
| --- | --- | --- | --- | --- | --- |
| ADR-0001 | Librería | Expo con React Native y TypeScript | Cumple | `package.json:9` (`expo ~58.0.23`), `:30` (`react-native 0.88.1`), `:42` (`typescript ~6.0.3`) | — |
| ADR-0008 | Compilación | Development build local; `android/` generado | Cumple | `package.json:12` (`expo-dev-client`); `/android` en `.gitignore:41`; `git ls-files android \| wc -l` da 0 | — |
| ADR-0009 | Compilación | Plugin de rutas largas | Cumple | `plugins/withCmakeRutasLargas.js`; `app.json:67` | — |
| ADR-0010 | Librería | MapLibre con OpenFreeMap | Cumple | `tema.ts:89` (`ESTILO_MAPA`); `grep -rn "react-native-maps" src package.json`: nada | — |
| ADR-0011 | Arquitectura | Capas hacia hexagonal, puertos implícitos | No cumple | R3 (17), R4 (47), R5 (3) y R6 incumplen; la lista de capas del ADR está desfasada | ARQ-001, ARQ-004, ARQ-009 |
| ADR-0013 | Librería | Expo Router; `"main": "expo-router/entry"`; `/` = Mis spots | En parte | Las rutas siguen en `src/app/`, pero `package.json:4` es `"main": "index.ts"` y `/` es el mapa | ARQ-014 |
| ADR-0014 | Mixto | `spotParaPunto` en el dominio, `asignado_a_mano`, BD v4 | Cumple | `asignacion.ts:60`; `db.ts:300` y `:902` | — |
| ADR-0015 | Mixto | Tabla `galeria` e importación con `version` | Cumple | `db.ts:164`; `_layout.tsx:22` | — |
| ADR-0017 | Compilación | Nombre DaSpot, paquete y base de datos | Cumple | `app.json:3-5` y `:15` (`com.daspot.app`); `db.ts:146` (`daspot.db`) | — |
| ADR-0019 | Mixto | Un PNG por color registrado con `Images` | Cumple | `index.tsx:141` y `:2161` | — |
| ADR-0020 | Datos | Migraciones con `user_version` | Cumple | `db.ts:153-154`; `_layout.tsx:18`; migraciones `if (version < N)` en `db.ts:179`, `:251`, `:263` | — |
| ADR-0021 | Convención | `tsc` estricto, `expo lint` y pruebas del dominio con Node | Cumple | `npx tsc --noEmit` y `CI=1 npx expo lint` sin errores; 217 pruebas; dominio 14/14 | — |
| ADR-0022 | Librería | Mantener React Native | Cumple | `find . -path ./node_modules -prune -o -path ./android -prune -o \( -name "*.kt" -o -name "*.java" \) -print`: nada | — |
| ADR-0023 | Librería | expo-image (con `recyclingKey`) y expo-video | Cumple | `package.json:14` y `:27`; `grep -rn recyclingKey src \| wc -l` da 5; `galeria.ts:132` | — |
| ADR-0024 | Compilación | Iconos y marcadores generados desde SVG | Cumple | `scripts/iconos/generar-iconos.mjs`, `formas.mjs`; `package.json:50-51` | — |
| ADR-0031 | Mixto | Parámetros de la `FlatList` por filas | Cumple | `LineaTemporal.tsx:155-158` | — |
| ADR-0033 | Librería | Parche al decodificador SVG de expo-image | Cumple | `patches/expo-image+58.0.18.patch` (`looksLikeSvg` ×3) y `expo-image ~58.0.18` (`package.json:14`); `buildFromSource` en `package.json:61-63` | — |
| ADR-0034 | Librería | Ubicaciones de pocas en pocas, nunca de vídeos | Cumple | `galeria.ts:93` y `:105` | — |
| ADR-0035 | Mixto | Latitud y longitud en `Medio` | Cumple | `db.ts:90-97` | — |
| ADR-0037 | Mixto | Insignias generadas | Cumple | `assets/marcadores/foto.png` y `video.png` | — |
| ADR-0039 | Mixto | `periodos.ts` en el dominio, con pruebas | Cumple | `src/periodos.ts`; `tests/periodos.test.ts` | — |
| ADR-0041 | Mixto | Columna `tipo`, `listarZonas`, `pruebas.ts` solo en desarrollo | En parte | `asignacion.ts:14`; `db.ts:519-520`; pero `pruebas.ts` entra en producción (`Inicio.tsx:18`) | ARQ-013 |
| ADR-0042 | Librería | Sin AVIF animado ni lecturas enteras; búfer de vídeo limitado | Cumple | El parche tiene `DISABLE_ANIMATION_AVIF_DECODER` ×1; `Visor.tsx:216` | — |
| ADR-0043 | Mixto | expo-quick-actions y tabla `en_marcha` | Cumple | `db.ts:185`; `EnMarcha.tsx` e `Inicio.tsx` | — |
| ADR-0045 | Mixto | Todos los botones con el borde común | En parte | `bordeBotonDe` en 15 ficheros; 2 botones sin él (`PermisoGaleria.tsx:106`, `SelectorGaleria.tsx:204`) | COD-024 |
| ADR-0048 | Mixto | expo-notifications y su plugin | Cumple | `app.json:41`; `notificaciones.ts` | — |
| ADR-0049 | Mixto | `<queries>` para Cámara y ajustes | Cumple | `plugins/withConsultasAndroid.js:19-30`; `app.json:68` | — |
| ADR-0054 | Mixto | Caso de uso, adaptador y formato de Cerca en el dominio | Cumple (pero contradice al PRD) | `alrededor.ts`; `externos.ts`; `cerca.ts:178-815` | ARQ-009, ARQ-010 |
| ADR-0055 | Convención | MASVS-L1 y seguimiento en `docs/seguridad/owasp/` | Cumple | `ls docs/seguridad/owasp`: `masvs/`, `hallazgos/`, `mobile-top-10-2024.md`… | — |
| ADR-0056 | Mixto | Caché `consultas_cerca` | Cumple | `db.ts:216` | — |
| ADR-0057 | Mixto | `encuadre.ts` en el dominio | Cumple | `src/encuadre.ts`; `tests/encuadre.test.ts` | — |
| ADR-0058 | Mixto | Caché `osm-v4` | Cumple | `alrededor.ts:55` | — |
| ADR-0059 | Mixto | Token de cliente de Mapillary en `.env.local` | Cumple | `externos.ts:36` y `:147` | — |
| ADR-0060 | Mixto | La barrera del aviso en el caso de uso | Cumple (la parte vigente; del enlace sustituido quedan restos) | `alrededor.ts:209`, `:326`, `:378`, `:411` y `:499` | ARQ-014, COD-025 |
| ADR-0061 | Datos | Una carpeta por elemento guardado | Cumple | `externos.ts:168` (`new Directory(Paths.document, 'externos', nombreCarpeta)`) | — |
| ADR-0064 | Mixto | `npm run licencias`; iconos por familia | Cumple | `package.json:53`; `grep -rn "from '@expo/vector-icons'" src`: nada; en `src/licencias-terceros.json` solo faltan `expo-dev-client` y `react-dom`, que no van en producción | — |
| ADR-0066 | Mixto | `posicionEnDosPasos` en el caso de uso | Cumple (pero contradice al PRD) | `diario.ts:546` | ARQ-009 |
| ADR-0067 | Mixto | Panel con `Animated` y `PanResponder` | Cumple | `PanelMapa.tsx:6`; `grep -n "gorhom\|reanimated" package.json`: nada | — |
| ADR-0068 | Mixto | `TEMAS_MAPA` | Cumple | `tema.ts:97` | — |
| ADR-0069 | Mixto | Columna `actividad` y `TIPOS_RUTA` | Cumple | `asignacion.ts:23`; `db.ts:28` | — |
| ADR-0070 | Mixto | Router `anchor` e `irAlMapa` | Cumple | `_layout.tsx:13`; `navegacionMapa.ts`; `app/mapa.tsx` | — |
| ADR-0077 | Mixto | `geocodeAsync`; `direcciones.ts` en el dominio | Cumple | `diario.ts:635`; `direcciones.ts:75` | — |
| ADR-0078 | Mixto | `posicionDelMovil` con reintento por GPS | Cumple | `diario.ts:592-600` | — |
| ADR-0081 | Mixto | Textos solo en `src/textos/`, tipados; `textos()` fuera de React | En parte | R11 cumple; `idioma.ts:58`; `Idioma.tsx:42`; pero 41 `mensaje(e)` enseñan `e.message` sin `textos()` | COD-008 |
| ADR-0082 | Mixto | expo-task-manager y la tarea en `index.ts` | Cumple | `seguimiento.ts:29`, `:62` y `:71`; `index.ts:4-5` | — |
| ADR-0083 | Mixto | Niveles del seguimiento en el dominio | Cumple | `sigueme.ts:27` (`NIVELES_SEGUIMIENTO`) | — |
| ADR-0084 | Mixto | Guardar todas las posiciones (`puntos_recorrido`) | Cumple | `db.ts:236` y `:1007`; `sigueme.ts:49` y `:122` | — |
| ADR-0085 | Mixto | Token en expo-secure-store; lectura en el dominio | Cumple (pero contradice al PRD) | `traccar.ts:47`, `:62` y `:108`; `localizadores.ts:82-89`; `app.json:73` | ARQ-009, ARQ-010 |
| ADR-0087 | Mixto | `puntosDeLaLinea` en el dominio | Cumple | `sigueme.ts:288` | — |
| ADR-0088 | Mixto | BD v11 (color, estilo y grosor) | Cumple | `db.ts:251` | — |
| ADR-0089 | Mixto | expo-application para versión y compilación | Cumple | `app/acerca.tsx:28-29` | — |
| ADR-0091 | Mixto | BD v12 (`categoria`) | Cumple | `db.ts:143` (`VERSION = 12`) y `:263-266` | — |
| ADR-0092 | Mixto | Azar inyectable | Cumple | `paleta.ts:85` (`colorAlAzar(azar = Math.random)`) | — |
| ADR-0093 | Mixto | `crearEstilos`/`useEstilos`; colores de `Colores` | En parte | `crearEstilos` en todos los ficheros con estilos salvo `AvisoOsm.tsx:39`; 69 colores fijos | ARQ-008, COD-009 |
| ADR-0098 | Mixto | `npm run iconos`; PNG de marca | Cumple | `package.json:50`; `assets/marca-*.png` | — |
| ADR-0099 | Mixto | `getPresentedNotificationsAsync` | Cumple | `notificaciones.ts:183` y `:195` | — |
| ADR-0100 | Mixto | Filtrar las capas sin desmontarlas | Cumple | `index.tsx:284` y `:355` | — |
| ADR-0101 | Mixto | Regla en el caso de uso y en la UI | Cumple | `diario.ts:369-370`; `[id].tsx:268`; `editar.tsx:149`; `Inicio.tsx:579` | — |
| ADR-0102 | Mixto | Cada lectura del mapa con su número | Cumple (es un parche de COD-006) | `index.tsx:450`, `:492`, `:501`, `:539` y `:562` | — |
| ADR-0103 | Mixto | `eliminarSpot` sin `asignado_a_mano = 0` | Cumple | `db.ts:587` (solo `UPDATE medios SET spot_id = NULL`) | — |
| ADR-0104 | Mixto | Chinchetas con icono, PNG generados | Cumple | 128 `require` en `marcadoresSpot.ts`; 128 PNG `marcador-[0-7]-*` y 148 en `assets/marcadores`; `tests/iconosDeTipo.test.ts:33-46` | — |

Recuento: 55 Cumple, 5 En parte (0013, 0041, 0045, 0081, 0093) y 1 No cumple (0011).

### 8.3 Consecuencias y condiciones pendientes

| ADR | Consecuencia o condición | Estado | Evidencia |
| --- | --- | --- | --- |
| ADR-0011 | «Cuando entren la publicación (Cloudflare) o la cámara propia habrá que formalizar los puertos como interfaces» (`0011-…md:24`) | Pendiente (aún no toca) | `grep -rn "vision-camera\|VisionCamera\|cloudflare\|posthog" src package.json`: nada. No cubre la falta de módulo de cámara y ubicación (ARQ-004), que no está aplazada |
| ADR-0010 | MapTiler para producción; «cambiar de proveedor es cambiar `ESTILO_MAPA`» | Pendiente (aún no toca) | No hay versión en tienda. Ya no basta con `ESTILO_MAPA` (`tema.ts:89`): los 5 temas de `TEMAS_MAPA` (`tema.ts:97`, ADR-0068) también apuntan a OpenFreeMap |
| ADR-0020 | Hasta la beta se recrea la base de datos; después, migraciones que conservan datos | Hecha | `db.ts:179`, `:251`, `:263`: migraciones incrementales |
| ADR-0031 | Medir el rendimiento con una versión release | Pendiente (aún no toca) | No se mide en esta revisión (sección 11) |
| ADR-0034 | Leer la ubicación de los vídeos con `MediaMetadataRetriever` (módulo nativo propio) | Pendiente (aún no toca) | No hay carpeta `modules/` (`ls modules`: no existe) y `plugins/` solo tiene los 2 de ADR-0009 y ADR-0049 |
| ADR-0033 | Revisar el parche al actualizar expo-image | Hecha | El parche es `expo-image+58.0.18` y `package.json:14` pide `~58.0.18` |
| ADR-0043 | Notificación fija de la marcha | Hecha | ADR-0048; `notificaciones.ts` |
| ADR-0048 | La parte de iOS (Live Activity) | Pendiente (aún no toca) | No hay versión de iOS |
| ADR-0054 | Fotos de Mapillary | Hecha | ADR-0059; `externos.ts:36` y `:147` |
| ADR-0055 | Subir a MAS-L2 cuando haya cuentas o nube | Pendiente (aún no toca) | Ninguna pieza con cuentas ni nube en `src/` |
| ADR-0067 / ADR-0070 | Decidir el uso de la ficha antigua del mapa («su código se conserva hasta que el usuario decida») | Pendiente (decisión del usuario) | `CabeceraFicha` y `CuerpoFicha` (`index.tsx:3039-3158`) no se pueden abrir; las ramas sobre `ficha` sí cuestan (COD-026) |
| ADR-0077 | Sugerir direcciones mientras se escribe, cuando haya servidor propio (T20) | Pendiente (aún no toca) | Sin servidor propio |
| ADR-0081 | Traducir los textos de permisos de iOS de `app.json` cuando haya versión de iOS | Pendiente (aún no toca) | No hay versión de iOS |
| ADR-0083 | Que la foto hecha desde DaSpot use la posición de la línea (pendiente de decidir con el usuario) | Pendiente (decisión del usuario) | `hacerCaptura` pide su propia posición (`diario.ts:85-89`: `Location.getCurrentPositionAsync`) |
| ADR-0084 | Filtrar el garabato del GPS parado en «Súper preciso», si molesta | Pendiente (aún no toca) | Sin queja registrada |
| ADR-0089 | Subir `versionCode` en `app.json` al publicar | Pendiente (aún no toca) | Sin publicación |
| ADR-0102 | Leer la galería solo cuando cambie, si las lecturas se notan en galerías grandes | Pendiente (aún no toca) | Sin medir (sección 11) |

«Toca y no se ha hecho»: 0.

### 8.4 Restos de ADR sustituidos

| ADR antiguo | Sustituido por | ¿Queda algo en el código? | Evidencia |
| --- | --- | --- | --- |
| ADR-0060 y ADR-0070 (abrir Cerca por el enlace `cerca=1`) | ADR-0071 | Sí: el parámetro se lee, se valida, se reenvía y se prueba, pero nadie lo usa | `parametrosMapa.ts:4` y `:25`; `navegacionMapa.ts:16`; `app/mapa.tsx:7-10`; `tests/parametrosMapa.test.ts:6-7`, `:12`, `:30`; `index.tsx:302` no lo lee (COD-025) |
| ADR-0090 y ADR-0092 (5 colores para elegir) | ADR-0105 | Sí, un comentario: «uno al azar de los 5» | `editar.tsx:119`; el código usa los 7 de `paleta.ts:36` (COD-025) |
| ADR-0025 (borrar un spot pone `asignado_a_mano = 0`) | ADR-0103 | No | `db.ts:587`: solo `UPDATE medios SET spot_id = NULL` |
| ADR-0005 (react-native-maps) | ADR-0010 | No | `grep -rn "react-native-maps" src package.json app.json`: nada |
| ADR-0004 (copias en `Paths.document/fotos`) | ADR-0006 | No | `grep -rn "Paths.document" src`: solo `externos.ts:168`, la carpeta `externos/` de ADR-0061 |
| ADR-0003, ADR-0012 (`expo-image-picker` para la cámara) | ADR-0006, ADR-0014/0015 | Sí, la librería, pero sin ADR vigente que la decida | `diario.ts:2` (ARQ-015) |
| ADR-0062 (aviso de OSM en el mapa principal) | ADR-0079 | `AvisoOsm` sigue en el mapa de crear y editar, que 0079 no sustituye | `editar.tsx:33` y `:350` |
| ADR-0002 (Expo Go) | ADR-0008 | No | `package.json:12` (`expo-dev-client`) |

### 8.5 Decisiones técnicas sin ADR

| Decisión | Dónde | Tipo | ADR que debería existir |
| --- | --- | --- | --- |
| La cámara del sistema con `expo-image-picker` | `package.json:15`; `diario.ts:2` y 2 llamadas `ImagePicker.` | Librería | «Captura con expo-image-picker», que diga qué parte sigue tras ADR-0096 y qué la sustituirá (VisionCamera, PRD fase 2) |
| Estado global de módulo: `let`, `useSyncExternalStore` y `globalThis` | 11 `let`/`var` de módulo; `Localizadores.tsx:57-77`; `SeguimientoGps.tsx:16`; `textos/index.ts:24` (solo P23) | Convención | «Estado global de la app» (un patrón, COD-012) |
| Cómo se muestran los errores al usuario | `errores.ts:1-3`; 41 llamadas a `mensaje(e)` | Convención | «Errores para el usuario» (con `textos()`, COD-008) |
| Tipos GeoJSON | `package.json:35` (`@types/geojson`) | Librería | Puede ir en un ADR de las capas del mapa o ampliar ADR-0010 |
| Montaje de vídeos con ffmpeg | `scripts/video/montar.mjs` (642 líneas) | Compilación (herramienta) | «Herramientas de vídeo», con la dependencia de ffmpeg |

No cuentan: las dependencias que exige otra (las de `expo-router`) y las de la plantilla de Expo.

### 8.6 ADR nuevos desde la revisión anterior

Los cuatro estaban ya en disco, sin commit, cuando se hizo la n.º 1, que comprobó 0102 y 0104; entran en git con `285ebbc`.

| ADR | Tipo | Parte técnica | Comprobado en el código |
| --- | --- | --- | --- |
| ADR-0102 | Mixto | `lecturaMapa`: cada lectura con su número; solo vale la última | Sí: `index.tsx:450`, `:492`, `:501`, `:539`, `:562` |
| ADR-0103 | Mixto | `eliminarSpot` ya no pone `asignado_a_mano = 0` | Sí: `db.ts:587`. Sin prueba (COD-007) |
| ADR-0104 | Mixto | 128 chinchetas generadas (`npm run marcadores`), `dibujoDeChincheta` en el dominio, la ruta en marcha entera | Sí: `marcadoresSpot.ts` (128 `require`), `iconosDeTipo.ts:37-46`, `index.tsx:577` y `:603`, `tests/iconosDeTipo.test.ts:33-46` |
| ADR-0105 | Producto | Ninguna técnica nueva: la paleta de 8 no cambia; se eligen 7 | Sí: `paleta.ts:36` (7 para elegir) y `colorAlAzar` sobre los 7; queda el comentario de `editar.tsx:119` (COD-025) |

### 8.7 ADR de producto pendientes de comprobar en el móvil

No se verifican aquí (es comportamiento): se listan para que no se pierdan. Salen de la cabecera de cada ADR o de su texto («sin probar en el móvil», «sin comprobar en un móvil real»…). Son 29; varios son Mixtos, y aquí solo cuenta su parte de producto.

| ADR | Qué falta comprobar |
| --- | --- |
| ADR-0054 | La interfaz de Cerca («sin probar en el móvil» al escribirlo) |
| ADR-0057 | El modo travesía en el móvil |
| ADR-0068 | Contraste de las chinchetas grises de Cerca, la línea discontinua y el aviso de OSM en los temas oscuros |
| ADR-0070 | Comprobación visual y medición completa en el móvil |
| ADR-0077 | Buscar una dirección |
| ADR-0078 | La posición con reintento en un móvil real |
| ADR-0079 | La franja de créditos (solo comprobada en el emulador) |
| ADR-0080 | La pestaña Guardados (solo en el emulador) |
| ADR-0081 | Los 7 idiomas |
| ADR-0082 | «Sígueme» con la pantalla apagada |
| ADR-0083 | Los niveles del GPS |
| ADR-0084 | Todas las posiciones y la precisión de la línea |
| ADR-0085 | Localizadores con un servidor Traccar real |
| ADR-0086 | Botones del mapa en fila cuando no caben |
| ADR-0087 | La línea sin temblor ni saltos |
| ADR-0088 | Color, estilo y grosor de la línea |
| ADR-0089 | Ajustes con el diseño de Stitch |
| ADR-0090 | Colores en una fila |
| ADR-0091 | Dirección, radio y categorías en Editar |
| ADR-0092 | El desplegable de diseño |
| ADR-0093 | Modo claro, oscuro y automático |
| ADR-0094 | Editar en tarjetas |
| ADR-0096 | Sin botón de Vídeo |
| ADR-0098 | Logo nuevo |
| ADR-0099 | Reponer la notificación de «Sígueme» |
| ADR-0100 | Mapa despejado con algo elegido |
| ADR-0101 | Lo guardado de Cerca sin editar |
| ADR-0102 | Refresco del mapa |
| ADR-0103 | Fotos de un spot borrado, solo en Global |

## 9. Puntos sensibles y de compromiso

- **Puntos sensibles:**
  - `src/db.ts`: 50 funciones, 22 importadores, 13 commits y `SQLiteDatabase` en 37 firmas de fuera. Un cambio de esquema o de motor se propaga a casos de uso y UI; de él dependen la copia de seguridad (T28) y la publicación.
  - `src/diario.ts`: captura, marcha, «Sígueme», reasignación por GPS y ubicación; fan-in 11 y fan-out 9; único camino de la tarea sin pantalla (`tareas.ts:5`).
  - `src/app/index.tsx`: fan-out 38 y 15 commits; ADR-0100, 0102 y 0104 entraron aquí; sin pruebas.
  - `src/tema.ts`: fan-in 29, incluida la tarea sin pantalla; desde el rango, también el registro de las 128 chinchetas.
  - `docs/adr/README.md`: el índice es fuente de verdad (`CLAUDE.md`) y se ha quedado atrás en 10 ADR (ARQ-014).
- **Puntos de compromiso:**
  - **Puertos implícitos** (ADR-0011): menos código ahora, a cambio de que la cámara propia, la copia de seguridad y cualquier prueba de los casos de uso exijan un refactor previo.
  - **Formato de los proveedores en el dominio** (ADR-0054, ADR-0085, ARQ-010): se prueba con Node sin móvil, a costa de acoplar el dominio a Overpass, Mapillary y Traccar.
  - **Reglas en SQL** (visitas y portada en `db.ts:149-151`): rendimiento con galerías grandes, a costa de duplicar las reglas del dominio (COD-010).
  - **Mapa como pantalla única** (ADR-0067 y H2): una experiencia coherente, a costa de un monolito de UI (COD-002) y de conservar ramas de una ficha que no se abre (COD-026).
  - **Chinchetas generadas** (ADR-0104): 128 PNG en vez de dibujar el icono en el mapa, a costa de registrar 148 imágenes en MapLibre (`index.tsx:2161`) y de cargarlas en la tarea sin pantalla a través de `tema.ts`.

## 10. Orden de mejora

1. **ARQ-011** — **Objetivo:** `no-restricted-imports` en `eslint.config.js`, en `error` para el dominio y en `warn` para lo que ya incumple. **Por qué primero:** es barato, no cambia la app y congela la erosión: los 67 imports prohibidos solo podrán bajar.
2. **ARQ-001 y ARQ-004** — **Objetivo:** `camara.ts` y `ubicacion.ts`, y casos de uso que reciben sus dependencias. **Por qué primero:** es el núcleo (veredicto ROTA), prepara la cámara de la fase 2 y permite probar los casos de uso.
3. **ARQ-003** — **Objetivo:** las entidades al dominio (`src/spots.ts`). **Por qué primero:** `tsc` guía el cambio, y la publicación lo necesita.
4. **ARQ-002** — **Objetivo:** casos de uso de lectura y de ajustes para quitar `db`, `traccar`, `seguimiento`, `notificaciones` y `expo-sqlite` de 22 ficheros de UI. **Por qué primero:** baja el fan-in de `db.ts` (ARQ-007) y prepara T28 y la publicación.
5. **ARQ-009 y ARQ-014** — **Objetivo:** un ADR que sustituya en parte a ADR-0011; el PRD «Regla de dependencias», `CLAUDE.md` «Capas» y el índice de ADR al día (ADR-0013 y las 13 sustituciones). **Por qué primero:** sin eso, cada agente y cada revisión parten de una arquitectura y unas decisiones que no existen.

## 11. Sin verificar

- **`android/` en la copia local:** no está versionado, así que no se puede comprobar que no se haya editado a mano en disco. **Cómo comprobarlo:** en una copia aparte, `npx expo prebuild --clean` y un `diff` contra `android/` (prohibido en esta revisión).
- **Clasificación «solo tipo»:** por la forma de la cláusula del import (`import type` o todos los nombres con `type`), sin el compilador.
- **`src/marcadoresSpot.ts` igual a la salida del generador:** no se ejecutó `npm run marcadores`, que escribe ficheros. **Cómo comprobarlo:** ejecutarlo en una copia y hacer `git diff`.
- **Coste de cargar `tema.ts` (148 `require`) en la tarea sin pantalla y de registrar 148 imágenes en el mapa:** sin medir. **Cómo comprobarlo:** perfilar el arranque de la tarea y la memoria del mapa en una versión release.
- **Las consecuencias de 8.3 que dependen del móvil** (rendimiento de ADR-0031 y ADR-0102): sin medir.
- **El contenido de `docs/seguridad/owasp/`** (ADR-0055): solo se comprobó que existe la estructura, no que los hallazgos estén al día.
- **Si `navegacionMapa.ts` y `errores.ts` deberían ir a componentes o a adaptadores de entrada:** decisión de capas que queda para el usuario.

## 12. Comandos ejecutados

| Comando | Resultado |
| --- | --- |
| `date +%F` · `git rev-parse --short HEAD` · `git branch --show-current` · `git status --short \| wc -l` | 2026-11-22 · `d7dfa9f` · `feat/captura-foto-gps` · 13 (0 de código, pruebas, scripts, plugins, `app.json`, `package.json`, ADR ni PRD) |
| `git log --format="%h %ad %s" --date=short 6e547fb..HEAD` | `d7dfa9f` y `285ebbc`, los dos del 2026-11-20 |
| `git diff --stat 6e547fb..HEAD -- src tests scripts plugins index.ts` | 11 ficheros, +477/−86 |
| `git log 6e547fb..HEAD --name-only --format= -- docs/adr \| sort -u` | 0025, 0090, 0092 (modificados), 0102, 0103, 0104, 0105 (nuevos) y `README.md` |
| `node grafo.js matriz` | 527 imports; la matriz de 4.1; 67 prohibidos (14 de tipo); UI con prohibidos 22 de 42 |
| `node grafo.js ciclos` | `todos SCC>1: 0` · `solo valor SCC>1: 0` |
| `node grafo.js fan` | Fan-in: `Aspecto.tsx` 29, `tema.ts` 29, `asignacion.ts` 23, `textos/index.ts` 23, `db.ts` 22 (I = 0,21), `Idioma.tsx` 22 |
| `node grafo.js aristas UC AD` · `UC NAT` · `AD AD` · `UI UC` | Los imports de R3, R5 y ARQ-013 |
| `grep -nE "^export (type\|interface\|class\|enum) " src/db.ts src/galeria.ts` | 12 tipos de entidad en `db.ts` y 2 en `galeria.ts` |
| `grep -rnE "Port\b\|interface " src --include=*.ts --include=*.tsx \| grep -v textos/` | Nada |
| `grep -rlnE "from 'expo-(image-picker\|location)'" src` | `src/app/index.tsx`, `src/diario.ts`, `src/seguimiento.ts` |
| `node textos.js` | 7 literales, todos nombres propios |
| `grep -rnE "['\"\`]#[0-9a-fA-F]{3,8}['\"\`]\|rgba?\(" src/app src/componentes \| wc -l` | 69 |
| `git ls-files android \| wc -l` · `grep -n android .gitignore` · `git log --oneline -- android` · `grep -n plugins -A50 app.json` | 0 · `41:/android` · nada · `app.json:67-68` |
| `git log --format= --name-only -- src \| sort \| uniq -c \| sort -rn \| head` · `git log --oneline \| wc -l` | `mapa.tsx` 18, `index.tsx` 15, `db.ts` 13, `[id].tsx` 13, `tema.ts` 12 · 47 |
| `grep -E "^\| \[[0-9]{4}\]" docs/adr/README.md` · `grep -m1 "Estado" docs/adr/*.md` · `grep -liE "sustituida en parte\|sustituido en parte" docs/adr/0*.md` | 105 ADR; 10 sustituidos, 29 sustituidos en parte (en el fichero), 66 aceptados; 13 sustituciones parciales que el índice no recoge |
| `grep -n "main\|Mis spots" docs/adr/0013-expo-router.md` · `sed -n 4p package.json` | `"main": "expo-router/entry"`, `/`: Mis spots · `"main": "index.ts"` |
| `grep -rl "image-picker" docs/adr` · `grep -rl "geojson" docs/adr` · `grep -rl "montar.mjs\|scripts/video" docs/adr` · `grep -rln globalThis docs/adr docs/problemas-resueltos` | 0003, 0006, 0012 (sustituidos) · nada · nada · solo P23 |
| `grep -iE "pendiente\|cuando \|habrá" docs/adr/<n>-*.md` (0010, 0011, 0020, 0031, 0034, 0048, 0055, 0077, 0081, 0083, 0084, 0089, 0102) | Las consecuencias de 8.3 |
| `grep -m1 Estado` y `grep -iE "sin probar en el móvil\|sin comprobar"` en `docs/adr/*.md` | 29 ADR por comprobar en el móvil |
| `cat eslint.config.js` | Solo `expoConfig` e `ignores` |
| `npx tsc --noEmit` · `npm test` · `CI=1 npx expo lint` | Sin errores · 217 pasan y 0 fallan · 0 errores y 0 avisos |

Script del grafo (`grafo.js`, ejecutado con `node grafo.js <modo>` desde la raíz del repositorio). Es el de la n.º 1 con el destino resuelto guardado en cada arista y los modos `prohibidos`, `fan`, `ciclos`, `sc` y `aristas` añadidos:

```js
const fs = require('fs'), path = require('path');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]));
const files = [...walk('src').filter((f) => /\.(ts|tsx)$/.test(f)), 'index.ts'];
const DOM = ['asignacion', 'paleta', 'periodos', 'marcha', 'recorrido', 'cerca', 'encuadre', 'direcciones', 'parametrosMapa', 'idioma', 'sigueme', 'localizadores', 'aspecto', 'iconosDeTipo'].map((n) => `src/${n}.ts`);
const UC = ['diario', 'importar', 'alrededor', 'pruebas'].map((n) => `src/${n}.ts`);
const AD = ['db', 'galeria', 'notificaciones', 'externos', 'seguimiento', 'tareas', 'traccar'].map((n) => `src/${n}.ts`);
const capa = (f) => (DOM.includes(f) ? 'DOM' : UC.includes(f) ? 'UC' : AD.includes(f) ? 'AD' : /^src\/(app|componentes)\//.test(f) ? 'UI' : 'SC');
const resolver = (de, s) => { const p = path.posix.normalize(path.posix.join(path.posix.dirname(de), s)); return [p, p + '.ts', p + '.tsx', p + '/index.ts'].find((c) => fs.existsSync(c) && fs.statSync(c).isFile()) ?? p; };
const E = [];
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  const re = /^(import|export)\s([\s\S]*?)from\s+['"]([^'"]+)['"]|^import\s+['"]([^'"]+)['"]/gm;
  let m;
  while ((m = re.exec(s))) {
    const spec = m[3] || m[4];
    if (/assets\/|\.json$/.test(spec)) continue;
    const c = m[2] || '';
    let tipo = /^\s*type\s/.test(c);
    if (!tipo && /^\s*\{/.test(c)) { const i = c.replace(/^\s*\{|\}\s*$/g, '').split(',').map((x) => x.trim()).filter(Boolean); tipo = i.length > 0 && i.every((x) => /^type\s/.test(x)); }
    const destino = spec.startsWith('.') ? resolver(f, spec) : spec;
    const a = spec.startsWith('.') ? capa(destino) : /^(expo|react-native|@maplibre|@react-native-community)/.test(spec) ? 'NAT' : 'LIB';
    E.push({ f, linea: s.slice(0, m.index).split('\n').length, spec, destino, tipo, de: capa(f), a });
  }
}
const prohibido = (e) => (e.de === 'DOM' && e.a !== 'DOM') || (e.de === 'UC' && ['AD', 'NAT'].includes(e.a)) || (e.de === 'AD' && ['AD', 'UI'].includes(e.a)) || (e.de === 'UI' && (e.a === 'AD' || /^(expo-sqlite|expo-media-library|expo-location)$/.test(e.spec)));
const modo = process.argv[2] || 'matriz';
if (modo === 'matriz') {
  for (const d of ['DOM', 'UC', 'AD', 'UI', 'SC']) console.log(d, ['DOM', 'UC', 'AD', 'UI', 'SC', 'NAT', 'LIB'].map((a) => { const x = E.filter((e) => e.de === d && e.a === a); return `${a}=${x.length}(t${x.filter((e) => e.tipo).length})`; }).join(' '));
  console.log('total', E.length, 'prohibidos', E.filter(prohibido).length, 'solo tipo', E.filter((e) => prohibido(e) && e.tipo).length);
  const ui = E.filter((e) => e.de === 'UI');
  console.log('UI->AD', ui.filter((e) => e.a === 'AD').length, 'UI->NAT prohibidas', ui.filter((e) => /^(expo-sqlite|expo-media-library|expo-location)$/.test(e.spec)).length);
  console.log('ficheros UI con prohibidos', new Set(E.filter(prohibido).filter((e) => e.de === 'UI').map((e) => e.f)).size, 'de', files.filter((f) => capa(f) === 'UI').length);
}
if (modo === 'prohibidos') E.filter(prohibido).forEach((e) => console.log(`${e.de}->${e.a} ${e.f}:${e.linea}`, e.spec, e.tipo ? '(tipo)' : ''));
if (modo === 'fan') {
  const fi = {}, fo = {};
  for (const e of E) if (e.spec.startsWith('.')) { (fi[e.destino] = fi[e.destino] || new Set()).add(e.f); (fo[e.f] = fo[e.f] || new Set()).add(e.destino); }
  Object.keys({ ...fi, ...fo }).map((k) => [k, fi[k]?.size || 0, fo[k]?.size || 0, capa(k)]).sort((a, b) => b[1] - a[1]).slice(0, 25).forEach((r) => console.log(r.join('\t'), 'I=' + (r[2] / (r[1] + r[2])).toFixed(2)));
}
if (modo === 'ciclos') {
  for (const soloValor of [false, true]) {
    const adj = {};
    for (const e of E) if (e.spec.startsWith('.') && (!soloValor || !e.tipo)) (adj[e.f] = adj[e.f] || new Set()).add(e.destino);
    let idx = 0; const st = [], on = new Set(), ind = {}, low = {}, sccs = [];
    const sc = (v) => { ind[v] = low[v] = idx++; st.push(v); on.add(v);
      for (const w of adj[v] || []) { if (ind[w] === undefined) { sc(w); low[v] = Math.min(low[v], low[w]); } else if (on.has(w)) low[v] = Math.min(low[v], ind[w]); }
      if (low[v] === ind[v]) { const c = []; let w; do { w = st.pop(); on.delete(w); c.push(w); } while (w !== v); if (c.length > 1) sccs.push(c); } };
    for (const v of Object.keys(adj)) if (ind[v] === undefined) sc(v);
    console.log(soloValor ? 'solo valor' : 'todos', 'SCC>1:', sccs.length);
  }
}
if (modo === 'sc') E.filter((e) => e.a === 'SC').forEach((e) => console.log(e.de, e.f, '->', e.destino));
if (modo === 'aristas') { const [de, a] = process.argv.slice(3); E.filter((e) => e.de === de && e.a === a).forEach((e) => console.log(`${e.f}:${e.linea}`, e.spec, e.tipo ? '(tipo)' : '')); }
```


