# Revisión de arquitectura n.º 1 — 2026-11-20

<!-- Plantilla del agente adversarial-code-architecture-reviewer. Se copia a docs/reports/architecture-review-<AAAA-MM-DD>.md y se rellena. Una vez escrito no se reescribe: de él solo cambian después «Estado» y «Siguiente», como en los ADR. No se quita ninguna sección: si no hay nada, «Nada». -->

| Campo | Valor |
| --- | --- |
| Revisión | n.º 1 |
| Fecha | 2026-11-20 |
| Estado | Sustituida por la [n.º 2](../2026-11-22/architecture-review.md) |
| Commit | `6e547fb` en `feat/captura-foto-gps` (149 ficheros sin commit, revisados tal como están en disco; en `src/`, `tests/` y `scripts/`: 8 modificados y 3 nuevos) |
| Anterior | Ninguna (primera revisión) |
| Siguiente | [n.º 2 · 2026-11-22](../2026-11-22/architecture-review.md) |
| Pareja | [Código n.º 1](code-review.md) |
| Síntesis | [Síntesis n.º 1](synthesis-review.md): prólogo y estado de la corrección |
| Veredicto | **ROTA** (anterior: ninguno) |
| Reglas | 5 de 14 cumplen (anterior: —); incumplen: R3, R4, R5, R6, R7, R8, R10, R12, R14 |
| Imports prohibidos | 67, de ellos 14 solo de tipo (anterior: —) |
| Hallazgos | 1 críticos, 3 altos, 7 medios, 2 bajos |
| Desde la anterior | 0 corregidos, 0 siguen, 0 empeoran, 13 nuevos, 0 pasan a deuda aceptada |

## 1. Resumen

La arquitectura hexagonal declarada solo se conserva en el dominio, que no importa nada de fuera (R1 y R2 cumplen) y no tiene ciclos (R9). Fuera de él, la regla de dependencias del PRD no se cumple:

- los casos de uso importan adaptadores concretos y librerías del móvil (R3, 17 imports);
- las pantallas y los componentes importan más adaptadores (26) que casos de uso (16) y usan `expo-sqlite` directamente (R4, 47 imports en 22 ficheros);
- las entidades viven en el adaptador SQLite (R6), y no existe ninguno de los 10 puertos del PRD (R7).

La documentación (ADR-0011, el PRD y `CLAUDE.md`) describe una arquitectura que el código no tiene (R14). Al ser la primera revisión, esto es la línea base.

## 2. Cambios desde la revisión anterior

Nada.

## 3. Arquitectura declarada

Lo que dicen `docs/prd.md` («Arquitectura»), ADR-0011 y `CLAUDE.md` («Capas»). Si se contradicen entre sí, es un hallazgo (R14).

| Capa | Ficheros declarados | Puede importar | No puede importar |
| --- | --- | --- | --- |
| Dominio | Según `CLAUDE.md`, 14: `asignacion`, `paleta`, `periodos`, `marcha`, `recorrido`, `cerca`, `encuadre`, `direcciones`, `parametrosMapa`, `idioma`, `sigueme`, `localizadores`, `aspecto` e `iconosDeTipo` (este último, añadido en el árbol sin commit). ADR-0011 solo nombra `asignacion.ts` | Solo dominio (con `.ts`) | Todo lo demás |
| Casos de uso | Según `CLAUDE.md`: `diario`, `importar`, `alrededor` y `pruebas` (solo en desarrollo). ADR-0011: `diario` e `importar`. El PRD los llama «Aplicación» y dice que «definen los puertos» | Dominio y puertos. El PRD es más estricto: «la aplicación solo importa el dominio» | `expo-*`, `react-native`, adaptadores |
| Puertos | Ninguno. ADR-0011: «de momento implícitos: las funciones de cada módulo». El PRD nombra 10: `GaleriaPort`, `RepositorioPort`, `CamaraPort`, `UbicacionPort`, `AvisosPort`, `MapaBasePort`, `IdentidadPort`, `MetricasPort`, `PublicacionPort` y `LocalizadoresPort` | Dominio | Adaptadores |
| Adaptadores de salida | Según `CLAUDE.md`: `db`, `galeria`, `notificaciones`, `externos`, `seguimiento`, `tareas` y `traccar`. ADR-0011: `db` y `galeria` | Dominio, puertos, su librería | Otros adaptadores, pantallas |
| Adaptadores de entrada (pantallas y componentes) | `src/app/` (8 ficheros) y `src/componentes/` (30). El PRD añade la importación en segundo plano y la tarea de «Sígueme» (expo-task-manager), que `CLAUDE.md` pone entre los de salida (`seguimiento`, `tareas`) | Casos de uso, dominio | Adaptadores de salida, `expo-sqlite`… |

## 4. Arquitectura real

### 4.1 Matriz de dependencias (capa → capa)

Número de imports de cada capa (fila) a cada capa (columna). Al ser la primera revisión, el valor anterior es siempre «—». «t*n*»: *n* de ellos son solo de tipo. Los prohibidos van en **negrita**. Librerías nativas: `expo*`, `react-native*`, `@maplibre/*` y `@react-native-community/*`.

| De \ A | Dominio | Casos de uso | Puertos | Adaptadores | Pantallas y componentes | Librerías nativas |
| --- | --- | --- | --- | --- | --- | --- |
| Dominio | 11 · t3 (—) | 0 (—) | 0 (—) | 0 (—) | 0 (—) | 0 (—) |
| Casos de uso | 8 · t1 (—) | 2 (—) | 0 (—) | **10** (—) | 0 (—) | **7 · t4** (—) |
| Adaptadores | 12 · t5 (—) | 1 (—) | 0 (—) | **3 · t1** (—) | 0 (—) | 12 · t1 (—) |
| Pantallas y componentes | 42 · t8 (—) | 16 · t3 (—) | 0 (—) | **26 · t6** (—) | 121 (—) | 106 · t4 (—), de ellos **21 · t3** a `expo-sqlite` (17), `expo-media-library` (3) y `expo-location` (1) |
| Sin capa | 14 · t2 (—) | 0 (—) | 0 (—) | 1 (—) | 0 (—) | 2 (—) |

Fuera de las columnas de la plantilla:

- **Imports hacia ficheros sin capa** (`tema.ts`, `textos/`, `errores.ts` y `navegacionMapa.ts`): casos de uso 2, adaptadores 4 (3 a `textos` y 1 a `tema`), pantallas y componentes 61 (t15), y entre ellos 14.
- **Otras librerías** (`react`, `geojson`, iconos): pantallas y componentes 52.
- **Total:** 527 imports. 67 prohibidos, de ellos 14 solo de tipo.

### 4.2 Diagrama

```mermaid
flowchart LR
    UI["Pantallas y componentes<br/>38 ficheros"]
    UC["Casos de uso<br/>diario · importar · alrededor · pruebas"]
    PU["Puertos<br/>0 ficheros"]
    AD["Adaptadores<br/>db · galeria · externos · notificaciones<br/>seguimiento · tareas · traccar"]
    DOM["Dominio<br/>14 ficheros"]
    SC["Sin capa<br/>tema · textos · errores · navegacionMapa"]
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
| `src/tema.ts` | El borde de los botones y la sombra; el registro de 148 PNG de marcadores; las URLs de las teselas (`TEMAS_MAPA`); `zoomParaRadio`; reexporta `aspecto` y `paleta` | Repartido: estilos de componentes, adaptador `MapaBase` (teselas) y dominio (`zoomParaRadio` va con `encuadre`) | 2026-11-11 (`8864455`) |
| `src/errores.ts` | `mensaje(e)`, que enseña el texto de un error | Componentes (cómo se presenta un error) | 2026-11-11 (`8864455`) |
| `src/navegacionMapa.ts` | `irAlMapa` con `expo-router` y estado de módulo | Adaptador de entrada (navegación), junto a `src/componentes/` | 2026-11-15 (`2ae1725`) |
| `src/textos/*.ts` (8) | Diccionarios de 7 idiomas y `textos()`, con estado en `globalThis` | Capa transversal de idiomas (ADR-0081), sin declarar en «Capas» | 2026-11-17 (`4d4f7cc`) |
| `src/marcadoresSpot.ts` | Registro generado de 128 chinchetas (`npm run marcadores`) | Generado: va con el registro de imágenes de la presentación | Sin commit (árbol de trabajo) |
| `index.ts` | Raíz de composición: carga `src/tareas` antes que `expo-router/entry` | Raíz, fuera de `src/` (no cuenta para R8) | — |

## 5. Reglas de arquitectura

| ID | Regla | Comando | Resultado | Estado | Anterior |
| --- | --- | --- | --- | --- | --- |
| R1 | El dominio no importa nada de fuera | Grafo de la sección 12; `npm test` | 0 imports del dominio fuera del dominio. Los 14 módulos cargan con `node --test` (217 pruebas pasan) | Cumple | — |
| R2 | Dominio con extensión `.ts` | Grafo; `grep -nE "from '\./" <14 ficheros del dominio>` | 8 imports de valor, todos con `.ts`. 3 solo de tipo; uno sin `.ts` (`marcha.ts:5`), que `CLAUDE.md` permite | Cumple | — |
| R3 | Casos de uso solo dominio y puertos | Grafo, filtro `UC → AD\|NAT` | 17: 10 a adaptadores (`db` 4, `galeria` 3, `externos` 2, `seguimiento` 1) y 7 a librerías (`expo-sqlite` ×4 solo de tipo, `expo-image-picker`, `expo-location` y `react-native`) | Incumple | — |
| R4 | Pantallas sin adaptadores de salida | Grafo, filtro `UI → AD` o `expo-sqlite\|expo-media-library\|expo-location` | 47 en 22 de 38 ficheros: 26 a adaptadores y 21 a librerías prohibidas (9 solo de tipo) | Incumple | — |
| R5 | Adaptadores sin importarse entre sí | Grafo, filtro `AD → AD` | 3: `db.ts:4` → `galeria` (tipo), `tareas.ts:4` → `db` y `tareas.ts:6` → `seguimiento` | Incumple | — |
| R6 | Entidades en el dominio | `grep -nE "^export (type\|interface\|class\|enum) " src/db.ts src/galeria.ts` | 12 tipos de entidad en `db.ts:15-141` y 2 en `galeria.ts:7` y `:31`, importados desde 13 ficheros | Incumple | — |
| R7 | Puertos del PRD en el código | `grep -rnE "Port\b\|interface " src --include=*.ts --include=*.tsx \| grep -v textos/` · `grep -rlnE "from 'expo-(image-picker\|location)'" src` | 0 puertos. Cámara y ubicación no tienen ni un módulo que haga de puerto implícito: las usan `diario.ts`, `app/index.tsx` y `seguimiento.ts` | Incumple | — |
| R8 | Ningún fichero sin capa | Grafo: ficheros no listados en `CLAUDE.md` «Capas» | 11 (`tema.ts`, `errores.ts`, `navegacionMapa.ts` y 8 de `textos/`), más 1 generado (`marcadoresSpot.ts`) | Incumple | — |
| R9 | Sin dependencias circulares | Tarjan sobre el grafo de ficheros, con todos los imports y solo con los de valor | 0 componentes fuertemente conexos de más de un fichero | Cumple | — |
| R10 | Dependencias hacia lo estable | Fan-in y fan-out por fichero (grafo) · `git log --format= --name-only -- src \| sort \| uniq -c` | Por capas, el dominio recibe 76 imports y no hace ninguno hacia fuera. Por ficheros, los más importados no son del dominio: `tema.ts` (29, con 11 commits) y `Aspecto.tsx` (29). `db.ts` (22, con 12 commits) es concreto y volátil, casi como `asignacion.ts` (23) | Incumple | — |
| R11 | Textos solo en `src/textos/` | `node -` con la API de `typescript` (`JSXText`, props de texto, `Alert.alert` y `new Error` con literales) | 7 literales, todos nombres propios: OpenStreetMap, MapLibre, Mapillary, DaSpot y «Global», que no se traduce | Cumple | — |
| R12 | Colores solo de `Colores` | `grep -rnE "['\"\`]#[0-9a-fA-F]{3,8}['\"\`]\|rgba?\(" src/app src/componentes \| wc -l` | 69 en 15 ficheros | Incumple | — |
| R13 | `android/` sin editar a mano | `git ls-files android \| wc -l` · `grep -n android .gitignore` · `git log --oneline -- android` · `grep -n plugins app.json` | 0 ficheros versionados; `/android` en `.gitignore:41`; 0 commits; los plugins de `plugins/` están en `app.json:67-68` | Cumple | — |
| R14 | Documentación igual que el código | Lectura de ADR-0011, del PRD (`prd.md:196-238`) y de `CLAUDE.md` «Capas», frente al grafo | 7 contradicciones (ARQ-009) | Incumple | — |

## 6. Hallazgos

Del más grave al menos. ID `ARQ-NNN`, incremental entre revisiones; un hallazgo que sigue abierto conserva su ID. Aquí van los abiertos (nuevos, que siguen o que empeoran); los corregidos solo aparecen en la sección 7.

### ARQ-001 · Los casos de uso dependen de adaptadores concretos y de librerías del móvil

- **Gravedad:** Crítico
- **Regla:** R3
- **Estado:** Nuevo
- **Relacionado:** `COD-001`, `COD-007`
- **Dónde:** 17 imports:
  - `src/diario.ts:2` (`expo-image-picker`), `:3` (`expo-location`), `:4` (`expo-sqlite`, tipo), `:5` (`react-native`), `:7-42` (`db`), `:44` (`externos`), `:45` (`galeria`) y `:47` (`seguimiento`);
  - `src/importar.ts:1`, `:2` (`db`) y `:4` (`galeria`);
  - `src/alrededor.ts:3`, `:23` (`db`) y `:36` (`externos`);
  - `src/pruebas.ts:4`, `:6` (`db`) y `:7` (`galeria`).
- **Qué falla:** la capa de aplicación, que según el PRD «solo importa el dominio» y «define los puertos», importa directamente el adaptador SQLite (las 21 funciones de `diario.ts` reciben `SQLiteDatabase`) y cuatro librerías del móvil.
- **Evidencia:** la matriz 4.1 da `UC → AD = 10` y `UC → NAT = 7`. `diario.ts` importa 28 funciones de `db.ts` (`:7-42`).
- **Consecuencia:**
  - el PRD («Por qué hexagonal») dice que «la fase 2 entra como adaptadores nuevos (VisionCamera, copia de seguridad en R2) sin tocar el dominio» y que «cambiar de proveedor es cambiar un adaptador». Hoy, la cámara propia se mete dentro de `diario.ts`;
  - la copia de seguridad (T28) o cambiar de base de datos obliga a tocar los 4 casos de uso y sus 37 firmas;
  - y los casos de uso no se pueden probar sin móvil (0 pruebas).
- **Arreglo propuesto:**
  1. Definir en la aplicación los puertos como tipos (`RepositorioPort`, con solo las funciones que usan los casos de uso; `GaleriaPort`; `CamaraPort`; `UbicacionPort`; `GrabacionPort`; `FuentesCercaPort`).
  2. Que cada caso de uso los reciba en un objeto `deps` en lugar de `db: SQLiteDatabase`.
  3. `db.ts`, `galeria.ts`, `externos.ts` y `seguimiento.ts` los implementan. Se montan en `_layout.tsx` y en `tareas.ts`.
- **Documento afectado:** ADR-0011 (un ADR nuevo que lo sustituya en parte, con la condición de salida cumplida o adelantada) y `CLAUDE.md` «Capas».

### ARQ-002 · Pantallas y componentes usan los adaptadores de salida y `expo-sqlite` directamente

- **Gravedad:** Alto
- **Regla:** R4
- **Estado:** Nuevo
- **Relacionado:** `COD-002`, `COD-003`, `COD-006`
- **Dónde:** 47 imports en 22 ficheros. Los cinco primeros:
  1. `src/app/index.tsx:36` (`expo-location`), `:38` (`expo-sqlite`) y `:105-119` (8 funciones de `db`);
  2. `src/componentes/Localizadores.tsx:11` (`expo-sqlite`), `:14` (`db`) y `:33-42` (`traccar`): T26 entera sin caso de uso;
  3. `src/componentes/EnMarcha.tsx:4`, `:6` (`db`), `:16` (`notificaciones`) y `:17` (`seguimiento`);
  4. `src/componentes/SelectorGaleria.tsx:14` (`expo-media-library`), `:15`, `:17` (`db`) y `:20` (`galeria`);
  5. `src/componentes/Visor.tsx:8` (`db`, tipo) y `:9` (`galeria`).

  Los demás: `_layout.tsx`, `[id].tsx`, `editar.tsx`, `Aspecto.tsx`, `Cerca.tsx`, `ControlMarcha.tsx`, `CreditoFoto.tsx`, `Idioma.tsx`, `ImportacionGaleria.tsx`, `Inicio.tsx`, `LineaTemporal.tsx`, `PermisoGaleria.tsx`, `SeguimientoGps.tsx`, `TemaMapa.tsx`, `avisoCerca.ts`, `avisosMarcha.ts` y `confirmarQuitarDelSpot.ts`.
- **Qué falla:** la UI importa más adaptadores (26) que casos de uso (16) y llama a 15 funciones distintas de `db.ts`. 13 ficheros sacan la conexión con `useSQLiteContext()` y la pasan hacia abajo.
- **Evidencia:** la matriz 4.1 da `UI → AD = 26` y `UI → expo-sqlite/media-library/location = 21`. Además, `grep -rl "useSQLiteContext()" src/app src/componentes | wc -l` da 13.
- **Consecuencia:**
  - la copia de seguridad y la restauración (T28, fase 2 en R2) o un cambio de repositorio obligan a tocar 22 ficheros de UI;
  - la publicación (MVP) tendrá que leer sus datos desde las pantallas o duplicar las consultas;
  - y la lógica que hay en esos ficheros (COD-003) no se puede probar.
- **Arreglo propuesto:**
  1. Casos de uso de lectura: `consultas.ts`, con `datosDelMapa()`, `fichaDe(spot)`, `fichaGlobal()` y `galeriaParaElegir()`.
  2. Casos de uso de ajustes y localizadores: `ajustes.ts` y `localizadoresApp.ts`.
  3. Que la UI solo importe casos de uso y dominio. `_layout.tsx` queda como raíz de composición, la única excepción que se documenta.
  4. Que `ImportacionGaleria`, `PermisoGaleria` y `SelectorGaleria` pidan los permisos de la galería a través de `galeria.ts`.
- **Documento afectado:** PRD «Arquitectura» (decir que la raíz de composición es `_layout.tsx`) y `CLAUDE.md` «Capas».

### ARQ-003 · Las entidades del modelo de datos están en el adaptador SQLite

- **Gravedad:** Alto
- **Regla:** R6
- **Estado:** Nuevo
- **Relacionado:** `COD-004`
- **Dónde:** `src/db.ts:15` (`Spot`), `:49` (`Recorrido`), `:60` (`NuevoSpotExterno`), `:68` (`FotoExternaGuardada`), `:70` (`ResumenSpot`), `:81` (`ResumenGlobal`), `:90` (`Medio`), `:100` (`PuntoMapa`), `:115` (`PuntoDeSpot`), `:118` (`OrigenMedio`), `:120` (`NuevoMedio`) y `:134` (`EntradaGaleria`); `src/galeria.ts:7` (`ItemGaleria`) y `:31` (`ItemConMarca`).
- **Qué falla:** Spot, Medio, Recorrido y la entrada de Global, que son entidades del PRD («Modelo de datos»), se definen en adaptadores. Las usan los casos de uso (`diario.ts:40-41` y `:45`; `alrededor.ts:23`), 10 ficheros de UI y otro adaptador (`db.ts:4` importa `ItemGaleria` de `galeria.ts`).
- **Evidencia:** importan `Medio` 6 ficheros, `Spot` 3, `ItemGaleria` 3 (uno es `db.ts`), `ResumenSpot` 2, `ResumenGlobal` 2, y `Recorrido`, `NuevoMedio`, `PuntoMapa`, `PuntoDeSpot` y `FotoExternaGuardada` 1 cada uno.
- **Consecuencia:** las entidades «Publicación» y «Medio publicado» del PRD (MVP) tendrán que importar `db.ts` para referirse a un Spot. Cambiar el esquema de SQLite cambia el tipo que usa toda la app.
- **Arreglo propuesto:** `src/spots.ts` en el dominio, con `Spot` (unión de spot y ruta), `Medio`, `Recorrido` y `ItemGaleria`. `db.ts` y `galeria.ts` importan del dominio y traducen sus filas. Los resúmenes (`ResumenSpot`) se quedan como tipos de lectura de la aplicación.
- **Documento afectado:** `CLAUDE.md` «Capas» (añadir `spots.ts` al dominio).

### ARQ-004 · `CamaraPort` y `UbicacionPort` no existen ni como módulo

- **Gravedad:** Alto
- **Regla:** R7
- **Estado:** Nuevo
- **Relacionado:** `COD-001`, `ARQ-001`
- **Dónde:**
  - cámara: `src/diario.ts:80-159`;
  - ubicación: `src/diario.ts:85-90`, `:274-279`, `:527-612` y `:628-685`; `src/app/index.tsx:497`; `src/seguimiento.ts:57-91` (grabación);
  - permisos de la galería en la UI: `ImportacionGaleria.tsx:3`, `PermisoGaleria.tsx:4` y `SelectorGaleria.tsx:14`.
- **Qué falla:** ADR-0011 acepta puertos implícitos como «las funciones de cada módulo». Pero la cámara y la ubicación no tienen módulo: se llaman desde el caso de uso y desde una pantalla. En el código no hay ninguno de los 10 puertos del PRD (`grep -rnE "Port\b|interface " src` no da nada).
- **Evidencia:** `grep -rlnE "from 'expo-(image-picker|location)'" src` da `src/app/index.tsx`, `src/diario.ts` y `src/seguimiento.ts`.
- **Consecuencia:** el PRD prevé VisionCamera como `CamaraPort` en la fase 2 (`prd.md:221` y `:227`). Hoy no hay nada que sustituir, y el cambio entra en el caso de uso. Probar la captura o el centrado del mapa exige un móvil.
- **Arreglo propuesto:** `src/camara.ts` (expo-image-picker y Linking) y `src/ubicacion.ts` (expo-location: permiso, posición, última conocida y geocodificador), con tipos del dominio. `index.tsx:497` pide el permiso a través de un caso de uso. Las interfaces formales pueden esperar a ADR-0011, pero el módulo no.
- **Documento afectado:** ADR-0011 «Consecuencias» (aclarar que el puerto implícito exige un módulo adaptador por tecnología) y `CLAUDE.md` «Capas».

### ARQ-005 · Adaptadores que se importan entre sí, y `tareas.ts` mal declarado

- **Gravedad:** Medio
- **Regla:** R5
- **Estado:** Nuevo
- **Relacionado:** `COD-023`, `ARQ-003`
- **Dónde:** `src/db.ts:4` (`import type { ItemGaleria } from './galeria'`), `src/tareas.ts:4` (`db`) y `:6` (`seguimiento`). Además, `src/seguimiento.ts:10` importa `tema.ts`, que es presentación y no tiene capa.
- **Qué falla:** `db.ts` depende del tipo de otro adaptador. `tareas.ts`, que `CLAUDE.md` declara adaptador, es en realidad la raíz de composición de la tarea sin pantalla: monta la base de datos, el caso de uso y la grabación (`tareas.ts:10`). Y la grabación carga el registro de 148 PNG para leer un color.
- **Evidencia:**
  ```ts
  // src/tareas.ts:10
  definirTareaSigueme(async (posiciones) => recibirPosiciones(await openDatabaseAsync(NOMBRE_BD), posiciones));
  ```
  Por ficheros no hay ciclo, pero por capas sí: casos de uso → adaptadores (`diario.ts:47`) y adaptadores → casos de uso (`tareas.ts:5`).
- **Consecuencia:** un cambio en el tipo de la galería obliga a cambiar el repositorio. Un cambio en `tema.ts` llega a la tarea de «Sígueme», que corre con la pantalla apagada.
- **Arreglo propuesto:** `ItemGaleria` al dominio (ARQ-003); `seguimiento.ts` importa `COLORES_CLARO` de `aspecto.ts`; declarar `tareas.ts` (y `_layout.tsx`) como raíces de composición en `CLAUDE.md`, con permiso para importar adaptadores.
- **Documento afectado:** `CLAUDE.md` «Capas».

### ARQ-006 · Once ficheros de `src/` sin capa declarada

- **Gravedad:** Medio
- **Regla:** R8
- **Estado:** Nuevo
- **Relacionado:** `COD-014`
- **Dónde:** `src/tema.ts`, `src/errores.ts`, `src/navegacionMapa.ts` y `src/textos/{index,es,en,fr,de,pl,da,nb}.ts`. Además, el generado `src/marcadoresSpot.ts`.
- **Qué falla:** `CLAUDE.md` «Capas» no los nombra, así que ninguna regla dice qué pueden importar. `tema.ts` es el fichero más importado de `src/` (29) y mezcla presentación, configuración del mapa base y una regla del dominio.
- **Evidencia:** sección 4.3. Desde fuera entran 61 imports de la UI, 4 de adaptadores y 2 de casos de uso.
- **Consecuencia:** pasar a MapTiler en producción (PRD «Adaptadores de salida») toca un fichero sin capa del que dependen 29. `navegacionMapa.ts` guarda estado de módulo (`:4`) fuera de cualquier regla.
- **Arreglo propuesto:**
  1. Declarar `src/textos/` como capa transversal de idiomas, importable por todas salvo el dominio.
  2. Partir `tema.ts` (COD-014): `mapaBase.ts` como adaptador, los estilos a `src/componentes/` y `zoomParaRadio` a `encuadre.ts`.
  3. Mover `errores.ts` y `navegacionMapa.ts` a `src/componentes/`, o declararlos como adaptadores de entrada.
- **Documento afectado:** `CLAUDE.md` «Capas».

### ARQ-007 · Las dependencias apuntan a módulos volátiles

- **Gravedad:** Medio
- **Regla:** R10
- **Estado:** Nuevo
- **Relacionado:** `COD-014`, `ARQ-002`
- **Dónde:** `src/tema.ts` (fan-in 29, fan-out 4, 11 commits), `src/db.ts` (fan-in 22, fan-out 6, 12 commits, 50 funciones exportadas) y `src/componentes/Aspecto.tsx` (fan-in 29).
- **Qué falla:** los dos módulos más importados no son del dominio. El adaptador concreto `db.ts` es casi tan estable por acoplamiento (I = 0,21) como `asignacion.ts` (fan-in 23, I = 0,00), pero es el 4.º fichero que más cambia.
- **Evidencia:** fan-in, fan-out e I = Ce/(Ca+Ce) del grafo, más el churn de `git log --format= --name-only -- src | sort | uniq -c | sort -rn`. Estos son los ficheros con más fan-in:

  | Fichero | Fan-in | Commits | Capa |
  | --- | --- | --- | --- |
  | `componentes/Aspecto.tsx` | 29 | 2 | Componente |
  | `tema.ts` | 29 | 11 | Sin capa |
  | `asignacion.ts` | 23 | 5 | Dominio |
  | `textos/index.ts` | 23 | 2 | Sin capa |
  | `componentes/Idioma.tsx` | 22 | 2 | Componente |
  | `db.ts` | 22 | 12 | Adaptador |
- **Consecuencia:** el esquema va por la versión 12 (`db.ts:143`), con `db.ts` en 12 de los 45 commits. Cada migración puede romper hasta 22 importadores, de ellos 17 de UI (13 con la conexión de `useSQLiteContext()`).
- **Arreglo propuesto:** con ARQ-002, el fan-in de `db.ts` baja a los casos de uso (4) y a las raíces de composición (2). Con COD-014, `tema.ts` se reparte.
- **Documento afectado:** Nada (es consecuencia de ARQ-002 y ARQ-006).

### ARQ-008 · Colores fijos fuera de `Colores`

- **Gravedad:** Medio
- **Regla:** R12
- **Estado:** Nuevo
- **Relacionado:** `COD-009`
- **Dónde:** 69 en 15 ficheros: `Visor.tsx` 14, `index.tsx` 14, `SelectorGaleria.tsx` 8, `[id].tsx` 7, `LineaTemporal.tsx` 5, `Inicio.tsx` 5, `Cerca.tsx` 3, `editar.tsx` 3, `PanelMapa.tsx` 2, `Localizadores.tsx` 2, `CreditoFoto.tsx` 2, `PistaMapa.tsx` 1, `AvisoOsm.tsx` 1, `Aviso.tsx` 1 y `gestion.tsx` 1.
- **Qué falla:** ADR-0093 obliga a sacar de `Colores` todo color de las pantallas.
- **Evidencia:** `grep -rcE "['\"\`]#[0-9a-fA-F]{3,8}['\"\`]|rgba?\(" src/app src/componentes`.
- **Consecuencia:** el modo oscuro (ADR-0093) no llega a esos 69 sitios, y cualquier tema nuevo tampoco.
- **Arreglo propuesto:** ver COD-009 (claves nuevas en `Colores`; para el mapa, `COLORES_CLARO`).
- **Documento afectado:** Nada.

### ARQ-009 · La documentación de arquitectura no describe el código

- **Gravedad:** Medio
- **Regla:** R14
- **Estado:** Nuevo
- **Relacionado:** `ARQ-001`, `ARQ-004`, `ARQ-006`
- **Dónde:** `docs/adr/0011-arquitectura-por-capas.md:14-19`, `docs/prd.md:200-237` y `CLAUDE.md` «Capas».
- **Qué falla:** hay 7 contradicciones:
  1. ADR-0011 declara 1 fichero de dominio, 2 casos de uso y 2 adaptadores. Hay 14, 4 y 7, y ningún ADR lo sustituye.
  2. El PRD dice que «la aplicación solo importa el dominio» (`prd.md:237`). Importa 10 adaptadores y 7 librerías (R3).
  3. El PRD dice que la aplicación «define los puertos» (`prd.md:231`) y dibuja 10 (`:211-221`). Hay 0.
  4. El PRD dice que «el dominio se prueba con adaptadores falsos» (`prd.md:236`). No hay ningún falso, y ninguna prueba toca un adaptador.
  5. El PRD dice que el dominio no conoce «ningún servicio externo» (`prd.md:198`), pero `cerca.ts` y `localizadores.ts` contienen el formato de Overpass, Commons, Wikidata, Mapillary y Traccar (ARQ-010).
  6. El PRD pone la tarea de «Sígueme» como adaptador de entrada (`prd.md:205` y `:232`). `CLAUDE.md` la lista entre los de salida (`seguimiento.ts`, `tareas.ts`).
  7. `CLAUDE.md` no sitúa `tema.ts`, `errores.ts`, `navegacionMapa.ts` ni `textos/` (R8).
- **Evidencia:** secciones 3, 4.1 y 5.
- **Consecuencia:** quien siga el PRD o ADR-0011 para añadir la publicación diseñará contra una arquitectura que no existe. Las revisiones adversariales y los agentes leen `CLAUDE.md` como fuente de verdad.
- **Arreglo propuesto:**
  - un ADR nuevo que sustituya en parte a ADR-0011, con las capas reales, las raíces de composición y la decisión sobre los puertos;
  - en el PRD, la regla de dependencias como está o como se quiera llegar, con plazo;
  - en `CLAUDE.md` «Capas», los ficheros que faltan.
- **Documento afectado:** ADR-0011, `docs/prd.md` «Arquitectura» y `CLAUDE.md` «Capas».

### ARQ-010 · El formato de cinco proveedores externos vive en el dominio

- **Gravedad:** Medio
- **Regla:** R1. Por imports se cumple; el hallazgo es de fondo, porque el PRD dice que el dominio no conoce «ningún servicio externo».
- **Estado:** Nuevo
- **Relacionado:** `COD-013`
- **Dónde:**
  - `src/cerca.ts`: Overpass QL (`:178-193`) y su lectura (`:245-335`); Commons (`:538-666`); Wikidata (`:603-619`); Mapillary (`:769-815`);
  - `src/localizadores.ts`: la API de Traccar (`:51-66`, `tokenDeRespuesta`; `:166-230`, `PosicionTraccar`, `bateriaDe`, `conectadoSegunTraccar` y `aPosicion`).
- **Qué falla:** el dominio construye las consultas y lee las respuestas de servicios concretos. Los adaptadores (`externos.ts` y `traccar.ts`) solo hacen el `fetch`.
- **Evidencia:**
  ```ts
  // src/cerca.ts:769-774
  export function consultaMapillary(punto: Coordenadas, radioM: number, limite: number) {
    return new URLSearchParams({ bbox: …, fields: 'id,thumb_256_url,thumb_1024_url,computed_geometry,…' }).toString();
  ```
- **Consecuencia:** el PRD dice que «cambiar de proveedor es cambiar un adaptador». Cambiar Mapillary, Overpass o el servidor de localizadores obliga a editar el dominio y sus pruebas (`tests/cerca.test.ts`, 721 líneas; `tests/localizadores.test.ts`, 264).
- **Arreglo propuesto:** mover las funciones `consulta*`, `leer*`, `fotosDe*` y `*Traccar` a módulos de adaptador puros (`src/externos/overpass.ts`, `commons.ts`, `mapillary.ts` y `src/traccarFormato.ts`), sin Expo, para que sigan probándose con `node --test`. El dominio se queda con `ElementoCerca`, `FotoExterna` y la geometría.
- **Documento afectado:** `CLAUDE.md` «Capas» (una capa de adaptadores puros, probados con Node).

### ARQ-011 · Ninguna regla de capas está automatizada

- **Gravedad:** Medio
- **Regla:** R1–R6. Sin función de idoneidad que las haga cumplir.
- **Estado:** Nuevo
- **Relacionado:** Nada
- **Dónde:** `eslint.config.js:5-10` (solo `expoConfig` e `ignores`).
- **Qué falla:** nada impide que un import prohibido nuevo entre en `lint` ni en `tsc`. Los 67 de hoy entraron sin aviso.
- **Evidencia:**
  ```js
  // eslint.config.js
  module.exports = defineConfig([expoConfig, { ignores: ['dist/*'] }]);
  ```
- **Consecuencia:** la erosión es invisible entre una revisión y otra. Cada función nueva (la publicación, T28) puede añadir imports de UI a `db.ts` sin que nadie lo note.
- **Arreglo propuesto:** añadir a `eslint.config.js` bloques `files` + `no-restricted-imports` (regla del núcleo de ESLint, sin dependencias nuevas):
  - para los 14 ficheros del dominio: `patterns: ['expo*', 'react*', './db', './diario', …]`;
  - para los casos de uso: `['expo-*', 'react-native', './db', './galeria', …]`, primero en `warn`;
  - para `src/app/**` y `src/componentes/**`: `['../db', '../galeria', 'expo-sqlite', …]`.
- **Documento afectado:** ADR-0021 (un ADR nuevo que lo amplíe).

### ARQ-012 · «Dominio» quiere decir «sin Expo», no «reglas del negocio»

- **Gravedad:** Bajo
- **Regla:** R8 (y R14)
- **Estado:** Nuevo
- **Relacionado:** `ARQ-009`
- **Dónde:** `src/aspecto.ts` (los colores de las pantallas, `:5-101`), `src/paleta.ts` (los hex de la paleta, `GUIONES_LINEA` y `anchoLinea`), `src/iconosDeTipo.ts` (nombres de MaterialCommunityIcons y de Ionicons, `:7-29`), `src/parametrosMapa.ts` (parámetros de Expo Router) e `src/idioma.ts`.
- **Qué falla:** 5 de los 14 ficheros del dominio son presentación pura. `CLAUDE.md` los mete en el dominio porque no importan Expo.
- **Evidencia:** `iconosDeTipo.ts:29`: `export const ICONO_RUTA_SIN_TIPO = 'trail-sign';`, el nombre de un glifo de Ionicons.
- **Consecuencia:** la métrica «dominio 14/14 con pruebas» exagera, y cambiar de librería de iconos o de navegación toca el dominio.
- **Arreglo propuesto:** declarar en `CLAUDE.md` una capa de «presentación pura», sin Expo y probada con Node, aparte del dominio. Dejar en el dominio lo que nombra el PRD: spots, radio, asignación, visitas, marcha, recorrido y límites.
- **Documento afectado:** `CLAUDE.md` «Capas».

### ARQ-013 · Un caso de uso solo de desarrollo forma parte del grafo de producción

- **Gravedad:** Bajo
- **Regla:** R3 (y R4)
- **Estado:** Nuevo
- **Relacionado:** `COD-020`
- **Dónde:** `src/componentes/Inicio.tsx:18` importa `asegurarRutaDePrueba` de `src/pruebas.ts`, que importa `db` (`:6`) y `galeria` (`:7`).
- **Qué falla:** `CLAUDE.md` dice que `pruebas.ts` es «solo en desarrollo» (ADR-0041), pero entra en el paquete de producción. Solo lo frena `__DEV__` en tiempo de ejecución (`Inicio.tsx:76`).
- **Evidencia:** la arista `UI → UC` (`Inicio.tsx:18` → `pruebas.ts`) está en el grafo.
- **Consecuencia:** el código de desarrollo, con acceso al álbum y a la base de datos, va en el APK de producción.
- **Arreglo propuesto:** `if (__DEV__) { const { asegurarRutaDePrueba } = require('../pruebas'); … }`, o un `pruebas.ts` que Metro sustituya por un módulo vacío en producción.
- **Documento afectado:** Nada.

## 7. Seguimiento de la revisión anterior

Nada.

## 8. Decisiones frente a código

| ADR | Qué decide | ¿Lo cumple el código? | Evidencia |
| --- | --- | --- | --- |
| ADR-0011 | Capas hacia hexagonal, con puertos implícitos | No: solo el dominio está aislado | R3 (17), R4 (47), R5 (3) y R6 incumplen; la lista de capas del ADR está desfasada (ARQ-009) |
| ADR-0021 | `tsc` con `strict`, `expo lint` y pruebas del dominio con Node | Sí | `tsc` sin errores; lint con 0 errores y 0 avisos; 217 pruebas; dominio 14/14 |
| ADR-0008 y `CLAUDE.md` (CNG) | `android/` se genera y no se edita | Sí | `git ls-files android` da 0 y `.gitignore:41` |
| ADR-0009 | Plugin `withCmakeRutasLargas` | Sí | `plugins/withCmakeRutasLargas.js` y `app.json:67` |
| ADR-0048 y ADR-0049 | Plugin `withConsultasAndroid` | Sí | `plugins/withConsultasAndroid.js` y `app.json:68` |
| ADR-0064 | Iconos importados por familia | Sí | `grep -rn "from '@expo/vector-icons'" src` no da nada |
| ADR-0081 | Textos solo en `src/textos/`, con `textos()` fuera de React | Sí en los literales (R11). No en los errores: 41 `mensaje(e)` crudos (COD-008) | Sección 5, R11 |
| ADR-0082 | La tarea de «Sígueme» se define en `index.ts` antes que la app, y la grabación no conoce el caso de uso | Sí | `index.ts:4-5`; `seguimiento.ts:25` recibe `atender` por parámetro |
| ADR-0085 | El token de Traccar en expo-secure-store y las posiciones sin guardar | Sí (por imports) | `traccar.ts:6`; `Localizadores.tsx` solo guarda los ocultos (`:74`) |
| ADR-0093 | Colores de `Colores` con `crearEstilos` y `useEstilos` | En parte | `crearEstilos` en todos los ficheros con estilos (salvo `AvisoOsm.tsx:39`, que va sobre el mapa); 69 colores fijos (R12) |
| ADR-0102 | La lectura del mapa lleva su número y solo vale la última | Sí, pero como parche | `index.tsx:450`, `:492` y `:501`; la causa está en COD-006 |
| ADR-0104 | Chinchetas generadas a partir de `iconosDeTipo.ts` | Sí | Cabecera de `marcadoresSpot.ts:1`; `tests/iconosDeTipo.test.ts:33-46` |

## 9. Puntos sensibles y de compromiso

- **Puntos sensibles:**
  - `src/db.ts`: tiene 50 funciones, 22 importadores y `SQLiteDatabase` en 37 firmas de fuera. Cualquier cambio de esquema o de motor se propaga a casos de uso y UI. De él dependen la copia de seguridad (T28) y la publicación.
  - `src/diario.ts`: concentra la captura, la marcha, «Sígueme», la reasignación por GPS y la ubicación. Tiene fan-in 11 y fan-out 9, y es el único camino de la tarea sin pantalla (`tareas.ts:5`). Un fallo aquí deja sin datos la grabación con la pantalla apagada.
  - `src/app/index.tsx`: tiene fan-out 38 y 14 commits. La experiencia del mapa (ADR-0067, todo en un mapa) depende de un componente sin pruebas.
  - `src/tema.ts`: tiene fan-in 29, incluida la tarea sin pantalla.
- **Puntos de compromiso:**
  - **Puertos implícitos** (ADR-0011): menos código ahora, a cambio de que la cámara propia, la copia de seguridad y cualquier prueba de los casos de uso exijan un refactor previo.
  - **Formato de los proveedores en el dominio** (ARQ-010): se prueba con Node sin móvil, a costa de acoplar el dominio a Overpass, Mapillary y Traccar.
  - **Reglas en SQL** (visitas y portada en `db.ts:149-151`): rendimiento con galerías grandes (PRD «Rendimiento»), a costa de duplicar las reglas del dominio en otro lenguaje (COD-010).
  - **Mapa como pantalla única** (ADR-0067 y H2): una experiencia coherente, a costa de un monolito de UI (COD-002).

## 10. Orden de mejora

1. **ARQ-011** — **Objetivo:** `no-restricted-imports` en `eslint.config.js`, en `warn` para lo que ya incumple y en `error` para el dominio. **Por qué primero:** es barato, no cambia nada de la app y congela la erosión. Así el número de imports prohibidos solo puede bajar.
2. **ARQ-001 y ARQ-004** — **Objetivo:** módulos `camara.ts` y `ubicacion.ts`, y casos de uso que reciben sus dependencias. **Por qué primero:** es el núcleo (veredicto ROTA), prepara la cámara de la fase 2 y permite probar los casos de uso.
3. **ARQ-003** — **Objetivo:** las entidades al dominio (`src/spots.ts`). **Por qué primero:** `tsc` guía el cambio, y es requisito para la publicación (MVP).
4. **ARQ-002** — **Objetivo:** casos de uso de lectura y de ajustes, para quitar `db`, `traccar`, `seguimiento`, `notificaciones` y `expo-sqlite` de 22 ficheros de UI. **Por qué primero:** baja el fan-in de `db.ts` (ARQ-007) y prepara T28 y la publicación.
5. **ARQ-009** — **Objetivo:** un ADR que sustituya en parte a ADR-0011, el PRD «Regla de dependencias» y `CLAUDE.md` «Capas» al día. **Por qué primero:** sin eso, cada agente y cada revisión parten de una arquitectura que no existe.

## 11. Sin verificar

- **`android/` en la copia local:** no está versionado, así que no se puede comprobar que no se haya editado a mano en disco. **Cómo comprobarlo:** en una copia aparte, `npx expo prebuild --clean` y un `diff` contra `android/` (no se hizo: está prohibido en esta revisión).
- **Clasificación «solo tipo»:** se hizo por la forma de la cláusula del import (`import type`, o todos los nombres con `type`), sin el compilador.
- **Coste de la tarea sin pantalla al cargar `tema.ts`** (148 `require`): no se ha medido en el móvil. **Cómo comprobarlo:** perfilar el arranque de la tarea en una versión release.
- **Si `navegacionMapa.ts` y `errores.ts` deberían ir a componentes o a adaptadores de entrada:** es una decisión de diseño de capas, que queda para el usuario (H1 solo cubre el diseño visual, pero conviene preguntarlo).

## 12. Comandos ejecutados

| Comando | Resultado |
| --- | --- |
| `date +%F` · `git rev-parse --short HEAD` · `git rev-parse --abbrev-ref HEAD` · `git status --short \| wc -l` | 2026-11-20 · `6e547fb` · `feat/captura-foto-gps` · 149 |
| Grafo de imports (script de abajo) | 527 imports; la matriz de 4.1; 67 prohibidos (14 solo de tipo) |
| Validación del extractor: cláusulas con `=`, `(` o `;` | 0 sospechosas de 526; 0 imports dinámicos fuera de `assets/` |
| Tarjan sobre el grafo de ficheros (todos los imports y solo los de valor) | 0 ciclos en los dos |
| Fan-in y fan-out por fichero sobre el mismo grafo | Ver la tabla de ARQ-007 |
| `grep -nE "^export (type\|interface\|class\|enum) " src/*.ts` | 12 tipos de entidad en `db.ts` y 2 en `galeria.ts` |
| `grep -rnE "Port\b\|interface " src --include=*.ts --include=*.tsx \| grep -v textos/` | Nada |
| `grep -rlnE "from 'expo-(image-picker\|location)'" src` | `src/app/index.tsx`, `src/diario.ts` y `src/seguimiento.ts` |
| `node -` con la API de `typescript`: literales en `JSXText`, props de texto, `Alert.alert` y `new Error` | 7, todos nombres propios |
| `grep -rnE "['\"\`]#[0-9a-fA-F]{3,8}['\"\`]\|rgba?\(" src/app src/componentes \| wc -l` | 69 |
| `git ls-files android \| wc -l` · `grep -n android .gitignore` · `git log --oneline -- android` | 0 · `41:/android` · nada |
| `grep -n plugins -A25 app.json` · `ls plugins` | `app.json:67-68`; 2 plugins |
| `git log --format= --name-only -- src \| sort \| uniq -c \| sort -rn \| head -30` | `mapa.tsx` 18, `index.tsx` 14, `[id].tsx` 13, `db.ts` 12, `tema.ts` 11 |
| `cat eslint.config.js` | Solo `expoConfig` e `ignores` |
| `npx tsc --noEmit` · `npm test` · `CI=1 npx expo lint` | Sin errores · 217 pasan y 0 fallan · 0 errores y 0 avisos |

Script del grafo (`node -` desde la raíz del repositorio, con este código por la entrada estándar), para repetir la matriz y los prohibidos:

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
    const a = spec.startsWith('.') ? capa(resolver(f, spec)) : /^(expo|react-native|@maplibre|@react-native-community)/.test(spec) ? 'NAT' : 'LIB';
    E.push({ f, linea: s.slice(0, m.index).split('\n').length, spec, tipo, de: capa(f), a });
  }
}
const prohibido = (e) => (e.de === 'DOM' && e.a !== 'DOM') || (e.de === 'UC' && ['AD', 'NAT'].includes(e.a)) || (e.de === 'AD' && ['AD', 'UI'].includes(e.a)) || (e.de === 'UI' && (e.a === 'AD' || /^(expo-sqlite|expo-media-library|expo-location)$/.test(e.spec)));
for (const d of ['DOM', 'UC', 'AD', 'UI', 'SC']) console.log(d, ['DOM', 'UC', 'AD', 'UI', 'SC', 'NAT', 'LIB'].map((a) => `${a}=${E.filter((e) => e.de === d && e.a === a).length}`).join(' '));
console.log('prohibidos', E.filter(prohibido).length, 'solo tipo', E.filter((e) => prohibido(e) && e.tipo).length);
E.filter(prohibido).forEach((e) => console.log(`${e.f}:${e.linea}`, e.spec, e.tipo ? '(tipo)' : ''));
```


