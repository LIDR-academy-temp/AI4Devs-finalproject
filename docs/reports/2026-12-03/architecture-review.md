# Revisión de arquitectura n.º 3 — 2026-12-03

<!-- Plantilla del agente adversarial-code-architecture-reviewer. Se copia a docs/reports/<carpeta>/architecture-review.md y se rellena; <carpeta> es la fecha de la revisión (AAAA-MM-DD, con -2, -3… si hay otra el mismo día). Una vez escrito no se reescribe: de él solo cambian después «Estado» y «Siguiente», como en los ADR. No se quita ninguna sección: si no hay nada, «Nada». -->

| Campo | Valor |
| --- | --- |
| Revisión | n.º 3 |
| Fecha | 2026-12-03 |
| Estado | Vigente |
| Commit | `f35fec3` en `develop` (1 fichero sin commit: `docs/prompts.md`, solo documentación; se revisa el disco) |
| Anterior | [n.º 2 · 2026-11-22](../2026-11-22/architecture-review.md) |
| Siguiente | Ninguna todavía |
| Pareja | [Código n.º 3](code-review.md) |
| Síntesis | [Síntesis n.º 3](synthesis-review.md): prólogo y estado de la corrección |
| Veredicto | **ROTA** (anterior: ROTA) |
| Reglas | 5 de 16 cumplen (anterior: 5 de 16); incumplen: R3, R4, R5, R6, R7, R8, R10, R12, R14, R15, R16 |
| ADR | 99 técnicos vigentes: 90 cumplen, 8 en parte, 1 no cumple; 1 consecuencia que toca y no se ha hecho; 6 decisiones sin ADR |
| Imports prohibidos | 77, de ellos 18 solo de tipo (anterior: 67, 14 de tipo) |
| Hallazgos | 1 críticos, 3 altos, 8 medios, 4 bajos |
| Desde la anterior | 0 corregidos, 5 siguen, 10 empeoran, 1 nuevos, 0 pasan a deuda aceptada |

## 1. Resumen

La arquitectura sigue rota en el núcleo y se ha erosionado más: el rango trajo 15 ficheros nuevos a `src/` (SpotCam, PDF, tutorial, chinchetas, visor) y los imports prohibidos suben de 67 a 77. El dominio sigue aislado (R1, R2 y R9 cumplen; sus 20 módulos se prueban con Node), pero los casos de uso importan 12 adaptadores y `expo-location` (R3, 18 imports), la UI usa los adaptadores y `expo-sqlite` en 26 de 49 ficheros (R4, 56 imports) y las entidades siguen en `db.ts` (R6). Lo más grave del rango es que se cumplió la condición que ADR-0011 ponía a sus puertos implícitos («cuando entre… la cámara propia») y no hay ni un puerto: la SpotCam entró como componente de interfaz que además toca la base de datos, mientras el PRD la dibuja como adaptador `CamaraPort`. De los 99 ADR técnicos vigentes, 90 se cumplen; ADR-0011 no, y 8 solo en parte (entre ellos ADR-0113 y ADR-0143, del rango). Ningún hallazgo se ha corregido; la mitad de la cámara de ARQ-004 mejora, pero el hallazgo empeora en conjunto.

## 2. Cambios desde la revisión anterior

- **Rango revisado:** `d7dfa9f..f35fec3` (72 commits, 53 sin merges; 21 tocan `src/`). En `src/` cambian 52 ficheros: 15 nuevos, 37 modificados y 0 borrados (`git diff --name-status d7dfa9f..HEAD -- src`); con `tests/`, 61 ficheros, +10.550/−855. Fuera de `src/`: `dashboard/` (5 ficheros, 800 líneas), `plugins/withCamaraSinEscaneres.js`, `patches/expo-camera+58.0.14.patch` (207 líneas), `scripts/iconos/generar-iconos-pdf.mjs` y `generar-salvavidas.mjs`.
- **Corregido:** nada entero (sección 7). La tabla «Estado de la corrección» de la [síntesis n.º 2](../2026-11-22/synthesis-review.md) tiene los 15 `ARQ` en «Pendiente». En parte: `ae5e0de` sacó `expo-image-picker` y `react-native` de `diario.ts` (ARQ-001, ARQ-004) y con ello la decisión sin ADR de `expo-image-picker` (ARQ-015).
- **Lista de reglas:** la misma (R1–R16); los totales son comparables.
- **Reglas que cambian de estado:** ninguna cambia de casilla. Empeoran dentro de «Incumple»:
  - R3: 17 → 18 imports (sale `expo-image-picker` y `react-native`; entra el caso de uso `rutaEnPdf.ts` con `db`, `pdf` y el tipo de `expo-sqlite`);
  - R4: 47 en 22 de 42 ficheros → 56 en 26 de 49;
  - R7: la condición de salida de ADR-0011 se cumplió el 2026-11-25 (ADR-0113) y siguen 0 puertos;
  - R10: fan-in de `tema.ts` 29 → 35 y de `db.ts` 22 → 27;
  - R12: 69 → 87 colores fijos;
  - R14: 3 contradicciones nuevas (SpotCam, `withConsultasAndroid`, ADR-0143);
  - R15: 8 ADR en parte (antes 5) y una fila del índice rota;
  - R16: 6 decisiones sin ADR (antes 5: sale 1, entran 2).
- **Estructura:**
  - dominio: 14 → 20 ficheros (`chinchetas`, `pdfRuta`, `logoDaspot`, `iconosPdf`, `tutorial`, `visor`), todos declarados en `CLAUDE.md`;
  - casos de uso: 4 → 5 (`rutaEnPdf`); adaptadores: 7 → 8 (`pdf`);
  - UI: 42 → 49 ficheros (`Bienvenida`, `BocadilloCamara`, `FueraDeUbicacion`, `Salvavidas`, `SpotCam`, `Tutorial`, `avisoPdf.ts`);
  - sin capa: los mismos 11 y 1 generado;
  - puertos: 0; ADR de arquitectura nuevo: ADR-0143 (lo que se pinta en el mapa, en el dominio).
- **Nuevo:** ARQ-016 (R15): ADR-0143 dice que «el mapa usa esas mismas funciones» y la pantalla no usa `chinchetasDelMapa`, la que su prueba comprueba (2026-12-02).

## 3. Arquitectura declarada

Lo que dicen `docs/prd.md` («Arquitectura», líneas 212-251), ADR-0011 y `CLAUDE.md` («Capas»). Las contradicciones entre ellos están en ARQ-009 (R14).

| Capa | Ficheros declarados | Puede importar | No puede importar |
| --- | --- | --- | --- |
| Dominio | Según `CLAUDE.md`, 20: `asignacion`, `paleta`, `periodos`, `marcha`, `recorrido`, `cerca`, `encuadre`, `chinchetas`, `direcciones`, `parametrosMapa`, `idioma`, `sigueme`, `localizadores`, `aspecto`, `iconosDeTipo`, `pdfRuta`, `logoDaspot`, `iconosPdf`, `tutorial` y `visor`. ADR-0011 solo nombra `asignacion.ts` (su estado dice «ampliada por ADR-0113 y ADR-0114», pero su decisión no cambia) | Solo dominio (con `.ts`) | Todo lo demás |
| Casos de uso | Según `CLAUDE.md`: `diario`, `importar`, `alrededor`, `rutaEnPdf` y `pruebas` (solo en desarrollo). ADR-0011: `diario` e `importar`. El PRD los llama «Aplicación» y dice que «definen los puertos» (`prd.md:245`) | Dominio y puertos. El PRD: «la aplicación solo importa el dominio» (`prd.md:251`) | `expo-*`, `react-native`, adaptadores |
| Puertos | Ninguno. ADR-0011: «de momento implícitos… Cuando entren la publicación (Cloudflare) o la cámara propia habrá que formalizar los puertos como interfaces» (`0011-…md:19` y `:24`). El PRD dibuja 10 (`prd.md:226-235`): `GaleriaPort`, `RepositorioPort`, `CamaraPort` (la SpotCam), `UbicacionPort`, `AvisosPort`, `MapaBasePort`, `IdentidadPort`, `MetricasPort`, `PublicacionPort` y `LocalizadoresPort` | Dominio | Adaptadores |
| Adaptadores de salida | Según `CLAUDE.md`: `db`, `galeria`, `notificaciones`, `externos`, `seguimiento`, `tareas`, `traccar` y `pdf`. ADR-0011: `db` y `galeria`. El PRD añade «la SpotCam con expo-camera» (`prd.md:247`) | Dominio, puertos, su librería | Otros adaptadores, pantallas |
| Adaptadores de entrada (pantallas y componentes) | `src/app/` y `src/componentes/`: 49 ficheros. Para ADR-0113 (`:50`), la SpotCam es «una pieza de interfaz» que «no toca la base de datos». El PRD pone la tarea de «Sígueme» como adaptador de entrada (`prd.md:246`), que `CLAUDE.md` pone entre los de salida | Casos de uso, dominio | Adaptadores de salida, `expo-sqlite`, `expo-media-library`, `expo-location` |

## 4. Arquitectura real

### 4.1 Matriz de dependencias (capa → capa)

Número de imports de cada capa (fila) a cada capa (columna), con el valor anterior entre paréntesis. «t*n*»: *n* de ellos son solo de tipo. Los prohibidos, en **negrita**. Librerías nativas: `expo*`, `react-native*`, `@maplibre/*` y `@react-native-community/*`.

| De \ A | Dominio | Casos de uso | Puertos | Adaptadores | Pantallas y componentes | Librerías nativas |
| --- | --- | --- | --- | --- | --- | --- |
| Dominio | 19 · t5 (11 · t3) | 0 (0) | 0 (0) | 0 (0) | 0 (0) | 0 (0) |
| Casos de uso | 13 · t2 (8 · t1) | 2 (2) | 0 (0) | **12** (10) | 0 (0) | **6 · t5** (7 · t4) |
| Adaptadores | 13 · t6 (12 · t5) | 1 (1) | 0 (0) | **3 · t1** (3 · t1) | 0 (0) | 17 · t1 (12 · t1) |
| Pantallas y componentes | 50 · t11 (42 · t8) | 20 · t3 (16 · t3) | 0 (0) | **30 · t7** (26 · t6) | 148 (121) | 125 · t6 (106 · t4), de ellos **26 · t5** (21 · t3) a `expo-sqlite` (21), `expo-media-library` (3) y `expo-location` (2) |
| Sin capa | 14 · t2 (14 · t2) | 0 (0) | 0 (0) | 1 (1) | 0 (0) | 2 (2) |

Fuera de las columnas de la plantilla:

- **Imports hacia ficheros sin capa** (`tema.ts`, `textos/`, `errores.ts`, `navegacionMapa.ts`): casos de uso 4 (2), adaptadores 4 (4), pantallas y componentes 70 · t17 (61 · t15), y entre ellos 14 · t6 (14 · t6). Los 2 nuevos de los casos de uso son de `rutaEnPdf.ts`: `tema` (`TEMAS_MAPA`, `:26`) y `textos` (`:27`).
- **Otras librerías** (`react`, `geojson`, iconos): pantallas y componentes 63 · t4 (52 · t4).
- **Total:** 631 imports (527). 77 prohibidos (67), de ellos 18 solo de tipo (14).
- **Adaptadores de los casos de uso** (12): `db` 5, `galeria` 3, `externos` 2, `seguimiento` 1 y `pdf` 1 (`node grafo.js aristas UC AD`).

### 4.2 Diagrama

```mermaid
flowchart LR
    UI["Pantallas y componentes<br/>49 ficheros"]
    UC["Casos de uso<br/>diario · importar · alrededor · rutaEnPdf · pruebas"]
    PU["Puertos<br/>0 ficheros"]
    AD["Adaptadores<br/>db · galeria · externos · notificaciones<br/>seguimiento · tareas · traccar · pdf"]
    DOM["Dominio<br/>20 ficheros"]
    SC["Sin capa<br/>tema · textos · errores · navegacionMapa · marcadoresSpot"]
    NAT["Librerías nativas<br/>expo-* · react-native · maplibre"]
    UI -->|50| DOM
    UI -->|20| UC
    UI -->|30| AD
    UI -->|26 expo-sqlite, media-library, location| NAT
    UC -->|13| DOM
    UC -->|12| AD
    UC -->|6 expo-location, expo-sqlite| NAT
    AD -->|13| DOM
    AD -->|3| AD
    AD -->|1 tareas a diario| UC
    AD -->|17| NAT
    UI -->|70| SC
    UC -->|4| SC
    AD -->|4| SC
    SC -->|14| DOM
    %% Las flechas prohibidas en rojo: linkStyle <n> stroke:#d33
    linkStyle 2,3,5,6,8 stroke:#d33,stroke-width:2px
```

### 4.3 Ficheros sin capa

| Fichero | Qué hace | Capa que le corresponde | Desde |
| --- | --- | --- | --- |
| `src/tema.ts` | El borde de los botones y la sombra; el registro de 165 PNG del mapa (21 propios y 144 de `marcadoresSpot.ts`); `marcadorDeSpot`; las URLs de las teselas (`ESTILO_MAPA` `:92`, `TEMAS_MAPA` `:100`); `zoomParaRadio`; reexporta `aspecto` y `paleta`. Fan-in 35, también un caso de uso (`rutaEnPdf.ts:26`) | Repartido: estilos de componentes, adaptador `MapaBase` (teselas), registro de imágenes y dominio (`zoomParaRadio` con `encuadre`) | 2026-11-11 (`8864455`) |
| `src/errores.ts` | `mensaje(e)`, que enseña el texto de un error (45 llamadas) | Componentes (cómo se presenta un error) | 2026-11-11 (`8864455`) |
| `src/navegacionMapa.ts` | `irAlMapa` con `expo-router`, y estado de módulo (`:4` y, nuevo, `:8` `recienCreado`) | Adaptador de entrada (navegación), junto a `src/componentes/` | 2026-11-15 (`2ae1725`) |
| `src/textos/*.ts` (8) | Diccionarios de 7 idiomas y `textos()`, con estado en `globalThis` | Capa transversal de idiomas (ADR-0081), sin declarar en «Capas» | 2026-11-17 (`4d4f7cc`) |
| `src/marcadoresSpot.ts` | Registro generado de 144 chinchetas (`npm run marcadores`, ADR-0104) | Generado: va con el registro de imágenes de la presentación | 2026-11-20 (`285ebbc`) |
| `index.ts` | Raíz de composición: carga `src/tareas` antes que `expo-router/entry` | Raíz, fuera de `src/` (no cuenta para R8) | — |

## 5. Reglas de arquitectura

| ID | Regla | Comando | Resultado | Estado | Anterior |
| --- | --- | --- | --- | --- | --- |
| R1 | El dominio no importa nada de fuera | `node grafo.js matriz` (sección 12); `npm test` | 0 imports del dominio fuera del dominio; los 20 módulos cargan con `node --test` (360 pruebas pasan) | Cumple | Cumple |
| R2 | Dominio con extensión `.ts` | `for n in <los 20>; do grep -nE "from '\./" src/$n.ts; done` | Todos los imports de valor llevan `.ts`. El único sin extensión es `marcha.ts:5` (`import type { TipoSpot } from './asignacion'`), solo de tipo, que `CLAUDE.md` permite | Cumple | Cumple |
| R3 | Casos de uso solo dominio y puertos | `node grafo.js aristas UC AD` y `… UC NAT` | 18: 12 a adaptadores (`db` 5, `galeria` 3, `externos` 2, `seguimiento` 1, `pdf` 1) y 6 a librerías (`expo-sqlite` ×5 de tipo, `expo-location`) | Incumple | Incumple (17) |
| R4 | Pantallas sin adaptadores de salida | `node grafo.js matriz` (líneas `UI->AD`, `UI->NAT prohibidas` y `ficheros UI con prohibidos`) | 56 en 26 de 49 ficheros: 30 a adaptadores (t7) y 26 a `expo-sqlite`, `expo-media-library` y `expo-location` (t5) | Incumple | Incumple (47 en 22 de 42) |
| R5 | Adaptadores sin importarse entre sí | `node grafo.js aristas AD AD` | 3: `db.ts:4` → `galeria` (tipo), `tareas.ts:4` → `db`, `tareas.ts:6` → `seguimiento` | Incumple | Incumple (3) |
| R6 | Entidades en el dominio | `grep -nE "^export (type\|interface\|class\|enum) " src/db.ts src/galeria.ts` | 12 tipos de entidad en `db.ts:15-141` y 2 en `galeria.ts:7` y `:31`; el caso de uso nuevo `rutaEnPdf.ts:9` los importa de `db.ts`; el dominio nuevo repite su forma (`chinchetas.ts`: `SpotDelMapa`, `FotoDelMapa`) | Incumple | Incumple |
| R7 | Puertos del PRD en el código | `grep -rnE "Port\b\|interface " src --include=*.ts --include=*.tsx \| grep -v textos/` · `grep -rlnE "from 'expo-(camera\|location)'" src` | 0 puertos. La condición de salida de ADR-0011 («cuando entre… la cámara propia») se cumplió con ADR-0113 (2026-11-25): ya no hay ADR que justifique tenerlos implícitos. Cámara y ubicación siguen sin módulo: `index.tsx`, `SpotCam.tsx`, `diario.ts` y `seguimiento.ts` | Incumple | Incumple |
| R8 | Ningún fichero sin capa | `node grafo.js sc`; lista de «Capas» de `CLAUDE.md` | 11 (`tema.ts`, `errores.ts`, `navegacionMapa.ts` y 8 de `textos/`) y 1 generado (`marcadoresSpot.ts`) | Incumple | Incumple (11 + 1) |
| R9 | Sin dependencias circulares | `node grafo.js ciclos` (Tarjan con todos los imports y solo con los de valor) | 0 componentes fuertemente conexos de más de un fichero en los dos grafos | Cumple | Cumple |
| R10 | Dependencias hacia lo estable | `node grafo.js fan` · `git log --oneline -- <fichero> \| wc -l` | Por capas, el dominio recibe 90 imports de fuera (13 de casos de uso, 13 de adaptadores, 50 de la UI y 14 sin capa) y no hace ninguno hacia fuera. Por ficheros, los más importados no son del dominio: `tema.ts` (35, 13 commits), `Aspecto.tsx` (34); `db.ts` (27, I = 0,18, 15 commits) es más estable por acoplamiento que `textos/index.ts` y es de lo que más cambia | Incumple | Incumple |
| R11 | Textos solo en `src/textos/` | `node ast.js textos` (API de `typescript`: `JsxText`, props de texto, `Alert.alert` y `new Error` con literales) | Solo nombres propios, la unidad «m» (`editar.tsx:583`, `:597`), la «A» del flash automático (`SpotCam.tsx:439`) y dos `new Error` de desarrollo que no ve el usuario (`Tutorial.tsx:203`, `pdf.ts:45`) | Cumple | Cumple |
| R12 | Colores solo de `Colores` | `grep -rnE "['\"\`]#[0-9a-fA-F]{3,8}['\"\`]\|rgba?\(" src/app src/componentes \| wc -l` | 87 en 16 ficheros | Incumple | Incumple (69) |
| R13 | `android/` sin editar a mano | `git ls-files android \| wc -l` · `grep -n android .gitignore` · `git log --oneline -- android` · `grep -n "./plugins" app.json` | 0 ficheros versionados; `/android` en `.gitignore:41`; 0 commits; los tres plugins en `app.json:57`, `:70` y `:71`. Los generados (`marcadoresSpot.ts`, `iconosPdf.ts`) solo cambian con sus generadores | Cumple | Cumple |
| R14 | Documentación igual que el código | ADR-0011, `prd.md:212-251` y `CLAUDE.md` «Capas» frente al grafo | Siguen las 7 contradicciones de ARQ-009 y 3 ADR que deciden lo que el PRD prohíbe; entran 3: la SpotCam (`CamaraPort` en el PRD, «pieza de interfaz» en ADR-0113, componente que toca la base en el código), `withConsultasAndroid` descrito en `CLAUDE.md` para algo que ya no se hace y ADR-0143:25 | Incumple | Incumple (7 + 3) |
| R15 | ADR técnicos vigentes cumplidos; nada de los sustituidos | Secciones 8.2 y 8.4 | 99 técnicos vigentes: 90 cumplen, 8 en parte (0013, 0021, 0045, 0081, 0093, 0113, 0123, 0143) y 1 no (0011). Restos de 0060/0070, 0090/0092 y 0096. El índice no recoge las sustituciones de 10 ADR y tiene la fila de 0145 rota | Incumple | Incumple (5 en parte) |
| R16 | Ninguna decisión técnica sin ADR | Sección 8.5: `package.json`, `app.json`, `patches/`, patrones del código, `scripts/`, `dashboard/` | 6 decisiones sin ADR | Incumple | Incumple (5) |

## 6. Hallazgos

Del más grave al menos. ID `ARQ-NNN`, incremental entre revisiones; un hallazgo que sigue abierto conserva su ID. Aquí van los abiertos (nuevos, que siguen o que empeoran); los corregidos solo aparecen en la sección 7.

### ARQ-001 · Los casos de uso dependen de adaptadores concretos y de librerías del móvil

- **Gravedad:** Crítico
- **Regla:** R3
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-001`, `COD-007`
- **Dónde:** 18 imports:
  - `src/diario.ts:2` (`expo-location`), `:3` (`expo-sqlite`, tipo), `:5` (`db`), `:44` (`externos`), `:45` (`galeria`) y `:47` (`seguimiento`);
  - `src/importar.ts:1` (`expo-sqlite`, tipo), `:2` (`db`) y `:4` (`galeria`);
  - `src/alrededor.ts:3` (`expo-sqlite`, tipo), `:23` (`db`) y `:36` (`externos`);
  - `src/pruebas.ts:4` (`expo-sqlite`, tipo), `:6` (`db`) y `:7` (`galeria`);
  - nuevos: `src/rutaEnPdf.ts:6` (`expo-sqlite`, tipo), `:9` (`db`, con las entidades `Medio` y `Spot`) y `:11` (`pdf`).
- **Qué falla:** la capa de aplicación, que según el PRD «solo importa el dominio» y «define los puertos», importa el adaptador SQLite (23 funciones de `diario.ts` reciben `SQLiteDatabase`), el de PDF, el de la galería y `expo-location`. Salen `expo-image-picker` y `react-native` (`ae5e0de`), pero el caso de uso nuevo del rango, `rutaEnPdf.ts`, se escribió con el mismo patrón.
- **Evidencia:** matriz 4.1: `UC → AD = 12` (antes 10) y `UC → NAT = 6` (antes 7); `node grafo.js aristas UC AD | awk '{print $2}' | sort | uniq -c`.
  ```ts
  // src/rutaEnPdf.ts:9 y :11
  import { guardarAjuste, leerAjuste, listarMedios, listarRecorridos, listarSpots, obtenerSpot, type Medio, type Spot } from './db';
  import { compartirPdf, crearPdf, fotoParaPdf, hayConexionConElMapa, imagenDelMapa } from './pdf';
  ```
- **Consecuencia:** el PRD («Por qué hexagonal», `prd.md:250`) dice que la fase 2 entra «como adaptadores nuevos (copia de seguridad en R2, o cambiar la librería de la SpotCam) sin tocar el dominio», y que el dominio «se prueba con adaptadores falsos». Hoy la copia de seguridad (T28) o cambiar de base de datos obliga a tocar los 5 casos de uso; y ninguno se puede probar sin móvil (0 pruebas).
- **Arreglo propuesto:**
  1. Definir en la aplicación los puertos como tipos: `RepositorioPort` (solo las funciones que usan los casos de uso), `GaleriaPort`, `UbicacionPort`, `GrabacionPort`, `FuentesCercaPort` y `PdfPort`.
  2. Que cada caso de uso los reciba en un objeto `deps` en lugar de `db: SQLiteDatabase`.
  3. `db.ts`, `galeria.ts`, `externos.ts`, `seguimiento.ts` y `pdf.ts` los implementan; se montan en `_layout.tsx` y en `tareas.ts`.
- **Documento afectado:** ADR-0011 (un ADR nuevo que lo sustituya en parte) y `CLAUDE.md` «Capas».

### ARQ-002 · Pantallas y componentes usan los adaptadores de salida y `expo-sqlite` directamente

- **Gravedad:** Alto
- **Regla:** R4
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-002`, `COD-003`, `COD-006`, `COD-030`
- **Dónde:** 56 imports en 26 de 49 ficheros (`node grafo.js prohibidos | grep "^UI"`). Los cinco primeros:
  1. `src/componentes/SelectorGaleria.tsx` (4) y `src/componentes/EnMarcha.tsx` (4);
  2. `src/app/index.tsx:43` (`expo-location`), `:45` (`expo-sqlite`) y `:136` (`db`);
  3. `src/componentes/SpotCam.tsx:27` (`expo-location`, tipo), `:28` (`expo-sqlite`) y `:30` (`db`), nuevo;
  4. `src/componentes/Tutorial.tsx:4` (`expo-sqlite`) y `:33` (`db`), nuevo;
  5. `src/componentes/PermisoGaleria.tsx` (3), `Localizadores.tsx` (3), `Inicio.tsx` (3), `ControlMarcha.tsx` (3) y `avisosMarcha.ts` (3).

  Los demás: `Visor.tsx`, `TemaMapa.tsx`, `ImportacionGaleria.tsx`, `Idioma.tsx`, `Cerca.tsx`, `Aspecto.tsx`, `editar.tsx`, `[id].tsx` y `_layout.tsx` (2 cada uno); `confirmarQuitarDelSpot.ts`, `avisoPdf.ts`, `avisoCerca.ts`, `SeguimientoGps.tsx`, `LineaTemporal.tsx`, `FueraDeUbicacion.tsx` y `CreditoFoto.tsx` (1).
- **Qué falla:** la UI importa más adaptadores (30) que casos de uso (20); de los 7 ficheros nuevos de UI del rango, 4 (`SpotCam`, `Tutorial`, `avisoPdf`, `FueraDeUbicacion`) entran con imports prohibidos.
- **Evidencia:** `node grafo.js matriz`: `UI->AD 30 (t7)`, `UI->NAT prohibidas 26 (t5)`, `ficheros UI con prohibidos 26 de 49`.
- **Consecuencia:** la copia de seguridad (T28) o un cambio de repositorio obliga a tocar 26 ficheros de UI; la publicación tendrá que leer sus datos desde las pantallas o duplicar las consultas; y la lógica de esos ficheros no se puede probar.
- **Arreglo propuesto:**
  1. Casos de uso de lectura (`consultas.ts`: `datosDelMapa()`, `fichaDe(spot)`, `fichaGlobal()`, `galeriaParaElegir()`).
  2. Casos de uso de ajustes (`ajustes.ts`: silencio de la SpotCam, partes del tutorial, avisos) y de localizadores.
  3. Que la UI solo importe casos de uso y dominio; `_layout.tsx` queda como raíz de composición documentada.
  4. Que `ImportacionGaleria`, `PermisoGaleria` y `SelectorGaleria` pidan los permisos a través de `galeria.ts`.
- **Documento afectado:** PRD «Arquitectura» (la raíz de composición) y `CLAUDE.md` «Capas».

### ARQ-003 · Las entidades del modelo de datos están en el adaptador SQLite

- **Gravedad:** Alto
- **Regla:** R6
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-004`
- **Dónde:** `src/db.ts:15` (`Spot`), `:51` (`Recorrido`), `:64` (`NuevoSpotExterno`), `:72` (`FotoExternaGuardada`), `:74` (`ResumenSpot`), `:88` (`ResumenGlobal`), `:97` (`Medio`), `:107` (`PuntoMapa`), `:122` (`PuntoDeSpot`), `:125` (`OrigenMedio`), `:127` (`NuevoMedio`) y `:141` (`EntradaGaleria`); `src/galeria.ts:7` (`ItemGaleria`) y `:31` (`ItemConMarca`).
- **Qué falla:** Spot, Medio y Recorrido, entidades del PRD, se definen en adaptadores y las importan los casos de uso (también el nuevo `rutaEnPdf.ts:9`), la UI y otro adaptador (`db.ts:4`). Los módulos nuevos del dominio no las pueden importar y repiten su forma: `chinchetas.ts` (`SpotDelMapa`, `FotoDelMapa`), `pdfRuta.ts:230` y `:236`.
- **Evidencia:** `grep -nE "^export (type|interface|class|enum) " src/db.ts src/galeria.ts` (14 tipos); `awk '/^export type Spot = \{/,/^\};/' src/db.ts | grep -c "?:"` da 10 campos opcionales (antes 9).
- **Consecuencia:** las entidades «Publicación» y «Medio publicado» del PRD tendrán que importar `db.ts`; cambiar el esquema cambia el tipo que usa toda la app; cada función nueva del dominio sobre spots inventa su propio tipo estructural (ya van tres).
- **Arreglo propuesto:** `src/spots.ts` en el dominio, con `Spot` (unión de spot y ruta), `Medio`, `Recorrido` e `ItemGaleria`; `db.ts` y `galeria.ts` importan de ahí y traducen sus filas; `chinchetas.ts`, `pdfRuta.ts` e `iconosDeTipo.ts` reciben `Spot`. Los resúmenes (`ResumenSpot`) se quedan como tipos de lectura de la aplicación.
- **Documento afectado:** `CLAUDE.md` «Capas» (añadir `spots.ts` al dominio).

### ARQ-004 · Se cumplió la condición de ADR-0011 y no hay `CamaraPort` ni `UbicacionPort`, ni como módulo

- **Gravedad:** Alto
- **Regla:** R7
- **Estado:** Empeora (desde la n.º 1, 2026-11-20). La cámara salió del caso de uso (`ae5e0de`), pero entró en un componente de UI.
- **Relacionado:** `COD-001`, `COD-030`, `ARQ-001`, `ARQ-009`
- **Dónde:**
  - cámara: `src/componentes/SpotCam.tsx:20-34` (`expo-camera`, permisos de cámara y micrófono, `db`);
  - ubicación: `src/diario.ts:101-123`, `:306`, `:625-700` y `:707-760`; `src/app/index.tsx:43` y `:617`; `src/seguimiento.ts`; y el tipo `Location.LocationObject` cruzando de la UI al caso de uso (`SpotCam.tsx:27`, `index.tsx:1744`, `diario.ts:109` y `:126-131`);
  - permisos de la galería en la UI: `ImportacionGaleria.tsx`, `PermisoGaleria.tsx` y `SelectorGaleria.tsx`.
- **Qué falla:** ADR-0011 aceptaba puertos implícitos hasta que entrase «la publicación (Cloudflare) o la cámara propia» (`0011-…md:24`). La cámara propia entró el 2026-11-25 y no se formalizó ningún puerto: la SpotCam es un componente de UI que usa `expo-camera` directamente y además guarda su ajuste en SQLite.
- **Evidencia:** `grep -rlnE "from 'expo-(camera|location)'" src` da `src/app/index.tsx`, `src/componentes/SpotCam.tsx`, `src/diario.ts` y `src/seguimiento.ts`. `grep -rnE "Port\b|interface " src --include=*.ts --include=*.tsx | grep -v textos/` no da nada. ADR-0113 (`:45`): «Si hace falta, se cambia el adaptador», pero no hay adaptador separado.
- **Consecuencia:** el PRD prevé «cambiar la librería de la SpotCam» como adaptador (`prd.md:250`) y la fase 2 de la SpotCam (volumen, pantalla de bloqueo, `prd.md:294`): hoy cualquiera de las dos reescribe el componente de UI entero. Probar la captura o el centrado del mapa exige un móvil.
- **Arreglo propuesto:** `src/camara.ts` o `useCamara()` como adaptador de `expo-camera` (permisos, foto, vídeo, zoom) con tipos propios; `src/ubicacion.ts` (expo-location: permiso, posición, última conocida y geocodificador) con tipos del dominio; `CamaraPort` y `UbicacionPort` como tipos en la aplicación; `index.tsx:617` pide el permiso a través de un caso de uso.
- **Documento afectado:** ADR-0011 (su consecuencia ya toca), ADR-0113 (`:50`) y `CLAUDE.md` «Capas».

### ARQ-005 · Adaptadores que se importan entre sí, y `tareas.ts` mal declarado

- **Gravedad:** Medio
- **Regla:** R5
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-023`, `ARQ-003`
- **Dónde:** `src/db.ts:4` (`import type { ItemGaleria } from './galeria'`), `src/tareas.ts:4` (`db`) y `:6` (`seguimiento`). Además, `src/seguimiento.ts:10` importa `tema.ts` (165 PNG registrados).
- **Qué falla:** `db.ts` depende del tipo de otro adaptador; `tareas.ts`, declarado adaptador, es la raíz de composición de la tarea sin pantalla; la grabación carga el registro de imágenes para leer un color.
- **Evidencia:**
  ```ts
  // src/tareas.ts:10
  definirTareaSigueme(async (posiciones) => recibirPosiciones(await openDatabaseAsync(NOMBRE_BD), posiciones));
  ```
  `node grafo.js aristas AD AD` da los 3 de siempre. Por capas hay ciclo: casos de uso → adaptadores (`diario.ts:47`) y adaptadores → casos de uso (`tareas.ts:5`).
- **Consecuencia:** un cambio en el tipo de la galería obliga a cambiar el repositorio; un cambio en `tema.ts` o en las chinchetas llega a la tarea de «Sígueme», que corre con la pantalla apagada.
- **Arreglo propuesto:** `ItemGaleria` al dominio (ARQ-003); `seguimiento.ts` importa `COLORES_CLARO` de `aspecto.ts`; declarar `tareas.ts` (y `_layout.tsx`) como raíces de composición en `CLAUDE.md`.
- **Documento afectado:** `CLAUDE.md` «Capas».

### ARQ-006 · Once ficheros de `src/` sin capa declarada

- **Gravedad:** Medio
- **Regla:** R8
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-014`
- **Dónde:** `src/tema.ts`, `src/errores.ts`, `src/navegacionMapa.ts` y `src/textos/{index,es,en,fr,de,pl,da,nb}.ts`; además, el generado `src/marcadoresSpot.ts`.
- **Qué falla:** `CLAUDE.md` «Capas» no los nombra, así que ninguna regla dice qué pueden importar ni quién los puede importar; un caso de uso (`rutaEnPdf.ts`) ya importa `tema.ts` y `textos`. `tema.ts` es el fichero más importado de `src/` (35).
- **Evidencia:** sección 4.3; `node grafo.js scresumen`: entran 70 imports de la UI, 4 de adaptadores y 4 de casos de uso. Los commits del rango actualizaron «Capas» para los 6 ficheros nuevos del dominio, `rutaEnPdf.ts` y `pdf.ts`, pero no para estos.
- **Consecuencia:** pasar a MapTiler (PRD) toca un fichero sin capa del que dependen 35, entre ellos un caso de uso; `navegacionMapa.ts` guarda estado de módulo (`:4`, `:8`) fuera de cualquier regla.
- **Arreglo propuesto:**
  1. Declarar `src/textos/` como capa transversal de idiomas, importable por todas salvo el dominio.
  2. Partir `tema.ts` (COD-014): `mapaBase.ts` como adaptador, los estilos a `src/componentes/` y `zoomParaRadio` a `encuadre.ts`.
  3. Mover `errores.ts` y `navegacionMapa.ts` a `src/componentes/`, o declararlos adaptadores de entrada.
  4. Declarar `marcadoresSpot.ts` como generado, junto al registro de imágenes.
- **Documento afectado:** `CLAUDE.md` «Capas».

### ARQ-007 · Las dependencias apuntan a módulos volátiles

- **Gravedad:** Medio
- **Regla:** R10
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-014`, `ARQ-002`
- **Dónde:** `src/tema.ts` (fan-in 35, fan-out 4, 13 commits), `src/db.ts` (fan-in 27, fan-out 6, 15 commits, 50 funciones exportadas) y `src/componentes/Aspecto.tsx` (fan-in 34).
- **Qué falla:** los dos módulos más importados no son del dominio; el adaptador concreto `db.ts` (I = 0,18) es casi tan estable por acoplamiento como el dominio y es el 5.º fichero que más cambia.
- **Evidencia:** `node grafo.js fan` y `git log --oneline -- <fichero> | wc -l`:

  | Fichero | Fan-in | Commits | Capa |
  | --- | --- | --- | --- |
  | `tema.ts` | 35 (29) | 13 (12) | Sin capa |
  | `componentes/Aspecto.tsx` | 34 (29) | 1 | Componente |
  | `asignacion.ts` | 28 (23) | 7 | Dominio |
  | `db.ts` | 27 (22) | 15 (13) | Adaptador |
  | `textos/index.ts` | 26 (23) | 1 | Sin capa |
  | `componentes/Idioma.tsx` | 26 (22) | 4 | Componente |
  | `cerca.ts` | 15 | 5 | Dominio |
  | `diario.ts` | 13 (11) | 13 | Caso de uso |

- **Consecuencia:** el esquema va por la versión 13 (`db.ts:150`); cada migración puede romper hasta 27 importadores, de ellos 21 de la UI (`node grafo.js fan` y la sección 4.1).
- **Arreglo propuesto:** con ARQ-002, el fan-in de `db.ts` baja a los casos de uso (5) y a las raíces de composición (2); con COD-014, `tema.ts` se reparte.
- **Documento afectado:** Nada (consecuencia de ARQ-002 y ARQ-006).

### ARQ-008 · Colores fijos fuera de `Colores`

- **Gravedad:** Medio
- **Regla:** R12
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-009`
- **Dónde:** 87 en 16 ficheros: `SpotCam.tsx` 20, `Visor.tsx` 14, `index.tsx` 12, `SelectorGaleria.tsx` 8, `[id].tsx` 7, `LineaTemporal.tsx` 5, `Inicio.tsx` 5, `Cerca.tsx` 3, `editar.tsx` 3, `PanelMapa.tsx` 2, `Localizadores.tsx` 2, `CreditoFoto.tsx` 2, `PistaMapa.tsx` 1, `AvisoOsm.tsx` 1, `Aviso.tsx` 1 y `gestion.tsx` 1.
- **Qué falla:** ADR-0093 obliga a sacar de `Colores` todo color de las pantallas; el componente nuevo más grande del rango es el que más tiene.
- **Evidencia:** `grep -rcE "['\"\`]#[0-9a-fA-F]{3,8}['\"\`]|rgba?\(" src/app src/componentes | grep -v ":0$"`.
- **Consecuencia:** el modo oscuro (ADR-0093) no llega a esos 87 sitios, ni ningún tema nuevo.
- **Arreglo propuesto:** ver COD-009.
- **Documento afectado:** Nada.

### ARQ-009 · La documentación de arquitectura no describe el código

- **Gravedad:** Medio
- **Regla:** R14
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-001`, `ARQ-004`, `ARQ-006`, `ARQ-010`, `ARQ-016`
- **Dónde:** `docs/adr/0011-arquitectura-por-capas.md:12-19`, `docs/prd.md:212-251`, `CLAUDE.md` «Capas» y «`android/`…»; `docs/adr/0054-…md`, `0066-…md`, `0085-…md`, `0113-…md:50` y `0143-…md:25`.
- **Qué falla:** siguen las 7 contradicciones de antes y entran 3:
  1. ADR-0011 declara 1 fichero de dominio, 2 casos de uso y 2 adaptadores; hay 20, 5 y 8. Su estado dice «ampliada por ADR-0113 y ADR-0114», pero su decisión no cambia; ADR-0143 también lo «amplía» y ADR-0011 no lo nombra.
  2. «La aplicación solo importa el dominio» (`prd.md:251`): importa 12 adaptadores y 6 librerías.
  3. La aplicación «define los puertos» (`prd.md:245`) y el PRD dibuja 10: hay 0.
  4. «El dominio se prueba con adaptadores falsos» (`prd.md:250`): no hay ningún falso.
  5. El dominio no conoce «ningún servicio externo» (`prd.md:214`): `cerca.ts` y `localizadores.ts` contienen el formato de 5 servicios.
  6. El PRD pone la tarea de «Sígueme» como adaptador de entrada (`prd.md:246`); `CLAUDE.md`, entre los de salida.
  7. `CLAUDE.md` no sitúa `tema.ts`, `errores.ts`, `navegacionMapa.ts`, `textos/` ni `marcadoresSpot.ts`.
  8. **Nueva:** la SpotCam tiene tres descripciones: adaptador de salida con `CamaraPort` en el PRD (`prd.md:229`, `:247`), «pieza de interfaz» que «no toca la base de datos» en ADR-0113 (`:50`) y, en el código, componente de UI que importa `db.ts` (`SpotCam.tsx:30`, `:145-148`, `:332`).
  9. **Nueva:** `CLAUDE.md` describe `withConsultasAndroid` como «`<queries>` para abrir la app Cámara», y el comentario del plugin (`plugins/withConsultasAndroid.js:1-5`) igual; desde ADR-0113 (`:91`) la app Cámara ya no se abre.
  10. **Nueva:** ADR-0143 (`:25`): «El mapa usa esas mismas funciones para sus capas»; no usa `chinchetasDelMapa` (ARQ-016).

  Siguen los tres ADR vigentes que deciden lo que el PRD prohíbe: ADR-0054 (formato de Overpass y Commons en el dominio), ADR-0066 (`posicionEnDosPasos` con expo-location en el caso de uso, `diario.ts:625`) y ADR-0085 (lectura de la API de Traccar en `localizadores.ts`).
- **Evidencia:** secciones 3, 4.1 y 5; `grep -n "SpotCam\|CamaraPort" docs/prd.md`; `sed -n 50p docs/adr/0113-*.md`; `grep -n "withConsultasAndroid" CLAUDE.md`.
- **Consecuencia:** quien siga el PRD para la fase 2 de la SpotCam o la publicación diseñará contra una arquitectura que no existe; los agentes leen `CLAUDE.md` como fuente de verdad; y el orden de fuentes de `CLAUDE.md` («el PRD manda… se corrige el código») no se aplica: los ADR nuevos se apartan del PRD sin actualizarlo.
- **Arreglo propuesto:**
  - un ADR nuevo que sustituya en parte a ADR-0011, con las capas reales, las raíces de composición y la decisión sobre los puertos (que ya toca);
  - en el PRD, la regla de dependencias y el sitio de la SpotCam como está o como se quiera llegar, con plazo;
  - en `CLAUDE.md` «Capas», los ficheros que faltan, y la línea de `withConsultasAndroid` al día.
- **Documento afectado:** ADR-0011, ADR-0054, ADR-0066, ADR-0085, ADR-0113, ADR-0143, `docs/prd.md` «Arquitectura» y `CLAUDE.md`.

### ARQ-010 · El formato de cinco proveedores externos vive en el dominio

- **Gravedad:** Medio
- **Regla:** R1. Por imports se cumple; el hallazgo es de fondo, porque el PRD dice que el dominio no conoce «ningún servicio externo».
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-013`, `ARQ-009`
- **Dónde:**
  - `src/cerca.ts` (933 líneas, sin cambios en el rango): Overpass QL y su lectura; Commons y Wikidata (`:537-666`); Mapillary (`:769-815`);
  - `src/localizadores.ts`: la API de Traccar.
- **Qué falla:** el dominio construye las consultas y lee las respuestas de servicios concretos; los adaptadores (`externos.ts`, `traccar.ts`) solo hacen el `fetch`. ADR-0054 y ADR-0085 lo deciden así (ARQ-009).
- **Evidencia:**
  ```ts
  // src/cerca.ts:769
  export function consultaMapillary(punto: Coordenadas, radioM: number, limite: number) {
  ```
  `git log --oneline d7dfa9f..HEAD -- src/cerca.ts src/localizadores.ts` no da nada.
- **Consecuencia:** el PRD dice que «cambiar de proveedor es cambiar un adaptador»; cambiar Mapillary, Overpass o el servidor de localizadores obliga a editar el dominio y sus pruebas, y el rango añadió 3 importadores más de `cerca.ts` por la geometría (COD-013).
- **Arreglo propuesto:** mover las funciones `consulta*`, `leer*`, `fotosDe*` y `*Traccar` a módulos de adaptador puros (`src/externos/overpass.ts`, `commons.ts`, `mapillary.ts`, `src/traccarFormato.ts`), sin Expo, para seguir probándolos con `node --test`. El dominio se queda con `ElementoCerca`, `FotoExterna` y la geometría.
- **Documento afectado:** `CLAUDE.md` «Capas»; ADR-0054 y ADR-0085.

### ARQ-011 · Ninguna regla de capas está automatizada

- **Gravedad:** Medio
- **Regla:** R1–R6. Sin función de idoneidad que las haga cumplir.
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-027`
- **Dónde:** `eslint.config.js` (solo `expoConfig` e `ignores`).
- **Qué falla:** nada impide que un import prohibido nuevo entre en `lint` ni en `tsc`. En el rango entraron 10 imports prohibidos más y 4 ficheros nuevos de UI con imports prohibidos, sin que nada avisara; y `index.tsx` desactiva reglas del lint para todo el fichero (COD-027).
- **Evidencia:** `git log d7dfa9f..HEAD -- eslint.config.js` no da nada; `cat eslint.config.js`: `defineConfig([expoConfig, { ignores: ['dist/*'] }])`.
- **Consecuencia:** la erosión es invisible entre una revisión y otra: de 67 a 77 prohibidos en 11 días.
- **Arreglo propuesto:** bloques `files` + `no-restricted-imports` en `eslint.config.js` (regla del núcleo de ESLint, sin dependencias nuevas): en `error` para los 20 ficheros del dominio (`expo*`, `react*`, `./db`, `./diario`…); en `warn` para los casos de uso y para `src/app/**` y `src/componentes/**`.
- **Documento afectado:** ADR-0021 (un ADR nuevo que lo amplíe).

### ARQ-016 · ADR-0143 se cumple solo en parte: la pantalla no usa la función que su prueba comprueba

- **Gravedad:** Medio
- **Regla:** R15
- **Estado:** Nuevo
- **Relacionado:** `COD-028`, `ARQ-009`
- **Dónde:** `docs/adr/0143-lo-que-se-pinta-en-el-mapa-en-el-dominio-con-su-prueba.md:25`; `src/chinchetas.ts:105-115`; `src/app/index.tsx:160`, `:793-807` y `:2987`; `tests/chinchetas.test.ts`.
- **Qué falla:** ADR-0143, el único ADR de arquitectura nuevo del rango, decide sacar al dominio «lo que se pinta en el mapa» y que «el mapa usa esas mismas funciones para sus capas». La pantalla importa `spotsQueSeVen`, `fotosQueSeVen`, `recorreSuTrazado` y `fotoMasCercanaASuPunto`, pero no `chinchetasDelMapa`: la posición de cada chincheta y la regla del localizador elegido se vuelven a escribir en `index.tsx`.
- **Evidencia:** `grep -rn "chinchetasDelMapa" src tests` solo da su definición y la prueba; `sed -n 160p src/app/index.tsx`: `import { fotoMasCercanaASuPunto, fotosQueSeVen, recorreSuTrazado, spotsQueSeVen } from '../chinchetas';`.
- **Consecuencia:** la prueba que pidió el usuario para P35 («asegurarnos bien de que están visualmente puestos en el mapa») da verde aunque la pantalla cambie su capa `centros`; la protección que el ADR promete no existe.
- **Arreglo propuesto:** que `centros` salga de `chinchetasDelMapa` (COD-028), o un ADR nuevo que corrija lo que decide ADR-0143 (está congelado por ADR-0133).
- **Documento afectado:** ADR-0143 (por un ADR nuevo, si no se cambia el código).

### ARQ-012 · «Dominio» quiere decir «sin Expo», no «reglas del negocio»

- **Gravedad:** Bajo
- **Regla:** R8 (y R14)
- **Estado:** Empeora (desde la n.º 1, 2026-11-20)
- **Relacionado:** `ARQ-009`, `COD-029`
- **Dónde:** 10 de los 20 ficheros del dominio son presentación: `aspecto.ts` (colores de pantallas), `paleta.ts` (hex, guiones y anchos), `iconosDeTipo.ts` (glifos de iconos y PNG), `parametrosMapa.ts` (parámetros de Expo Router), `idioma.ts`, y nuevos `logoDaspot.ts` (un SVG), `iconosPdf.ts` (PNG en base64), `tutorial.ts` (54 identificadores de botones, `:17-79`, y claves de la tabla `ajustes`, `:333-335`), `visor.ts` (giro y zoom de la pantalla) y el HTML con CSS y 14 colores fijos de `pdfRuta.ts:294`.
- **Qué falla:** la mitad del «dominio» es presentación sin Expo; el PRD llama dominio a «spots, radio, asignación por GPS y visitas» (`prd.md:214`).
- **Evidencia:** `iconosDeTipo.ts`: `export const ICONO_RUTA_SIN_TIPO = 'trail-sign';`; `tutorial.ts:17`: `export type IdObjetivo = | 'ajustes' | 'ayuda' | 'idioma' …`.
- **Consecuencia:** «dominio 20/20 con pruebas» exagera la cobertura de las reglas del negocio; mover un botón o cambiar de librería de iconos toca el dominio.
- **Arreglo propuesto:** declarar en `CLAUDE.md` una capa de «presentación pura» (sin Expo, probada con Node) aparte del dominio.
- **Documento afectado:** `CLAUDE.md` «Capas».

### ARQ-013 · Un caso de uso solo de desarrollo forma parte del grafo de producción

- **Gravedad:** Bajo
- **Regla:** R3 (y R4)
- **Estado:** Sigue (desde la n.º 1, 2026-11-20)
- **Relacionado:** `COD-020`
- **Dónde:** `src/componentes/Inicio.tsx:18` importa `asegurarRutaDePrueba` de `src/pruebas.ts`, que importa `db` (`:6`) y `galeria` (`:7`).
- **Qué falla:** ADR-0041 y `CLAUDE.md` dicen que `pruebas.ts` es «solo en desarrollo», pero entra en el paquete de producción; solo lo frena `__DEV__` en tiempo de ejecución (`Inicio.tsx:79`).
- **Evidencia:** `node grafo.js aristas UI UC | grep pruebas`: `src/componentes/Inicio.tsx:18 ../pruebas`.
- **Consecuencia:** código de desarrollo con acceso al álbum y a la base de datos va en el APK de producción.
- **Arreglo propuesto:** `if (__DEV__) { const { asegurarRutaDePrueba } = require('../pruebas'); … }`, o un módulo vacío en producción.
- **Documento afectado:** Nada.

### ARQ-014 · ADR que ya no describen el código, un índice que se queda atrás y restos de ADR sustituidos

- **Gravedad:** Bajo
- **Regla:** R15
- **Estado:** Empeora (desde la n.º 2, 2026-11-22)
- **Relacionado:** `COD-025`, `COD-027`, `ARQ-016`
- **Dónde:**
  1. **ADR-0013** (`docs/adr/0013-expo-router.md`), sigue «Aceptada» y sin sustituir: dice `"main": "expo-router/entry"` y `/`: Mis spots; el código tiene `"main": "index.ts"` (`package.json:4`) y `/` es el mapa.
  2. **Índice `docs/adr/README.md`:** 10 filas siguen sin las sustituciones parciales que dicen sus ficheros: 0036 («Aceptada»), 0044 (falta 0051), 0054 (falta 0080), 0060, 0062, 0063 y 0066 («Aceptada»), 0067 («En curso»), 0070 (falta 0071) y 0082 (falta 0084). Sigue sin anotar que ADR-0050 amplía ADR-0035.
  3. **Nuevo: la fila de ADR-0145 está rota en dos líneas** (`docs/adr/README.md:164-165`): donde iba `` `nombres-rutas` `` hay una barra invertida y un salto de línea, y el resto de la fila empieza en la línea siguiente como `ombres-rutas\ ni \primerasFotosDeRutas\…`. La tabla del índice se corta ahí al verla.
  4. **Nuevo: ADR-0123 en parte.** Tres commits del 2026-11-27 (`1f0d0f5`, `59d1f7a`, `ca4c8db`, el `dashboard/`) están en la línea principal de `develop` sin rama ni merge, contra ADR-0123 y H3 («nunca se trabaja directamente en `develop`»); además usan los tipos `add:` y `fix:`, y `add` no es uno de los tipos de la regla.
  5. **Nuevo: ADR-0021 en parte** (COD-027): `expo lint` da 0 porque una directiva de fichero apaga dos reglas en `index.tsx`.
  6. **Restos de lo sustituido** (sección 8.4): el parámetro `cerca` (ADR-0060 y ADR-0070, sustituidos en esa parte por ADR-0071); el comentario «uno al azar de los 5» (`editar.tsx:136`); y, nuevo, las dos intenciones de la app Cámara en `plugins/withConsultasAndroid.js:9-10` (ADR-0096, sustituido en esa parte por ADR-0113, que las deja a propósito en `:91`).
  7. Los ADR técnicos en parte con su propio hallazgo: ADR-0011 (ARQ-001, ARQ-004, ARQ-009), ADR-0045 (COD-024), ADR-0081 (COD-008), ADR-0093 (ARQ-008), ADR-0113 (ARQ-004) y ADR-0143 (ARQ-016).
- **Qué falla:** `docs/adr/README.md` pide que, si una decisión cambia, el antiguo pase a «Sustituida (en parte) por» y se actualice el índice; ADR-0013 no se marcó, el índice sigue atrás en 10 ADR y una fila nueva se rompió.
- **Evidencia:**
  - `grep -n "main\|Mis spots" docs/adr/0013-expo-router.md` · `sed -n 4p package.json`;
  - `for n in 0036 0044 0054 0060 0062 0063 0066 0067 0070 0082; do grep -E "^\| \[$n\]" docs/adr/README.md; done` frente a la cabecera de cada fichero;
  - `grep -n "0145-la-chincheta\|^ombres-rutas" docs/adr/README.md` (líneas 164 y 165) y `sed -n 164,165p docs/adr/README.md | od -c | head`;
  - `git log --first-parent --format="%h %ad %s" --date=short d7dfa9f..HEAD -- dashboard`.
- **Consecuencia:** `CLAUDE.md` pone el índice como tercera fuente de verdad; quien lo lea cree vigentes el enlace `cerca=1` y el arranque en Mis spots, y no ve entera la fila de ADR-0145. Cada agente que compruebe ADR tiene que abrir los 151 ficheros.
- **Arreglo propuesto:**
  1. Marcar ADR-0013 «Sustituida en parte por ADR-0070 (la ruta `/`) y ADR-0082 (el `main`)».
  2. Copiar al índice las sustituciones parciales que faltan y arreglar la fila de 0145 (`` `nombres-rutas` ``).
  3. Quitar el parámetro `cerca`, corregir el comentario (COD-025) y decidir si se quitan las dos intenciones de cámara del plugin.
  4. Que el trabajo del `dashboard/` vaya por rama, como el resto (o un ADR que lo exceptúe).
- **Documento afectado:** `docs/adr/0013-expo-router.md`, `docs/adr/README.md`, `plugins/withConsultasAndroid.js` y `CLAUDE.md`.

### ARQ-015 · Decisiones técnicas sin ADR

- **Gravedad:** Bajo
- **Regla:** R16
- **Estado:** Empeora (desde la n.º 2, 2026-11-22): sale 1 (`expo-image-picker`, quitado en `ae5e0de`) y entran 2.
- **Relacionado:** `COD-008`, `COD-012`, `COD-027`
- **Dónde:** las 6 de la sección 8.5:
  1. estado global de módulo: 13 `let` de módulo, almacenes con `useSyncExternalStore` y el idioma en `globalThis` (`textos/index.ts:24`), que solo justifica P23;
  2. presentación de errores: `src/errores.ts` (`mensaje(e)`, 45 llamadas) enseña `e.message`, sin ADR (ADR-0081 solo dice que los textos van en `src/textos/`);
  3. `@types/geojson` (`package.json:39`);
  4. `scripts/video/montar.mjs` (642 líneas, 15 apariciones de `ffmpeg`);
  5. **nuevo:** `dashboard/` (5 ficheros, 800 líneas: un servidor HTTP local en `127.0.0.1:4173` con `spawnSync` y un generador), con identificadores en inglés, sin ADR ni mención en `CLAUDE.md`;
  6. **nuevo:** desactivar reglas del lint para todo un fichero (`index.tsx:1`), que lo decide el problema resuelto P7, no un ADR.
- **Qué falla:** `CLAUDE.md`: «Cada decisión técnica es un ADR»: librerías, patrones y herramientas.
- **Evidencia:** `grep -rln "globalThis" docs/adr docs/problemas-resueltos` (solo P23); `grep -rl "geojson" docs/adr` (nada); `grep -rl "montar.mjs\|scripts/video" docs/adr` (nada); `grep -rl "dashboard" docs/adr CLAUDE.md` (nada); `grep -rnE "^let |^var " src | wc -l` (13).
- **Consecuencia:** cada función nueva con estado global elige su patrón (COD-012); el formato de los errores al usuario no tiene dueño (COD-008); una herramienta con un servidor HTTP entra sin que nadie haya decidido sus límites; y el lint se puede apagar por fichero sin criterio.
- **Arreglo propuesto:** ADR cortos: el estado global (un patrón, y `globalThis` solo para lo de P23); cómo se muestran los errores (con `textos()`); los tipos GeoJSON; las herramientas de `scripts/video/` y `dashboard/`; cuándo se puede desactivar una regla del lint (ampliando ADR-0021).
- **Documento afectado:** `docs/adr/` (nuevos) y su índice.

## 7. Seguimiento de la revisión anterior

Todos los hallazgos abiertos de la [revisión n.º 2](../2026-11-22/architecture-review.md). Ninguno tiene commit de arreglo (`git log d7dfa9f..HEAD --format=%s%n%b | grep -c "ARQ-"` da 0), y la tabla «Estado de la corrección» de la [síntesis n.º 2](../2026-11-22/synthesis-review.md) los tiene todos «Pendiente».

| ID | Título | Desde | Gravedad | Estado ahora | Corregido en | Evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| ARQ-001 | Los casos de uso dependen de adaptadores concretos y de librerías del móvil | n.º 1 · 2026-11-20 | Crítico | Empeora (sale la cámara; entra `rutaEnPdf.ts`) | — (la parte de la cámara: `ae5e0de`) | `UC → AD = 12`, `UC → NAT = 6` (`node grafo.js matriz`) |
| ARQ-002 | Pantallas y componentes usan los adaptadores de salida y `expo-sqlite` | n.º 1 · 2026-11-20 | Alto | Empeora | — | 56 imports en 26 de 49 ficheros |
| ARQ-003 | Las entidades del modelo de datos están en el adaptador SQLite | n.º 1 · 2026-11-20 | Alto | Empeora | — | `src/db.ts:15-141`; `src/rutaEnPdf.ts:9`; `src/chinchetas.ts` |
| ARQ-004 | `CamaraPort` y `UbicacionPort` no existen ni como módulo | n.º 1 · 2026-11-20 | Alto | Empeora (la condición de ADR-0011 se cumplió) | — | `grep -rlnE "from 'expo-(camera\|location)'" src`: 4 ficheros |
| ARQ-005 | Adaptadores que se importan entre sí, y `tareas.ts` mal declarado | n.º 1 · 2026-11-20 | Medio | Sigue | — | `src/db.ts:4`, `src/tareas.ts:4` y `:6` |
| ARQ-006 | Once ficheros de `src/` sin capa declarada | n.º 1 · 2026-11-20 | Medio | Sigue | — | Sección 4.3 |
| ARQ-007 | Las dependencias apuntan a módulos volátiles | n.º 1 · 2026-11-20 | Medio | Empeora | — | `tema.ts` 35/13 commits; `db.ts` 27/15 commits |
| ARQ-008 | Colores fijos fuera de `Colores` | n.º 1 · 2026-11-20 | Medio | Empeora | — | 87 en 16 ficheros |
| ARQ-009 | La documentación de arquitectura no describe el código | n.º 1 · 2026-11-20 | Medio | Empeora (3 contradicciones nuevas) | — | `docs/prd.md:229`; `docs/adr/0113-…md:50`; `docs/adr/0143-…md:25` |
| ARQ-010 | El formato de cinco proveedores externos vive en el dominio | n.º 1 · 2026-11-20 | Medio | Sigue | — | `src/cerca.ts:769` |
| ARQ-011 | Ninguna regla de capas está automatizada | n.º 1 · 2026-11-20 | Medio | Sigue | — | `eslint.config.js` sin cambios en el rango |
| ARQ-012 | «Dominio» quiere decir «sin Expo» | n.º 1 · 2026-11-20 | Bajo | Empeora (de 5 de 14 a 10 de 20) | — | `src/tutorial.ts:17-79` |
| ARQ-013 | Un caso de uso solo de desarrollo forma parte del grafo de producción | n.º 1 · 2026-11-20 | Bajo | Sigue | — | `src/componentes/Inicio.tsx:18` |
| ARQ-014 | ADR que ya no describen el código, sustituciones sin anotar y restos | n.º 2 · 2026-11-22 | Bajo | Empeora (fila de 0145 rota; ADR-0123 y ADR-0021 en parte) | — | `docs/adr/README.md:164-165` |
| ARQ-015 | Decisiones técnicas sin ADR | n.º 2 · 2026-11-22 | Bajo | Empeora (sale `expo-image-picker`, entran `dashboard/` y el lint por fichero) | — (la de `expo-image-picker`: `ae5e0de`) | Sección 8.5 |

## 8. Decisiones frente a código (ADR)

Qué se decidió en los ADR y qué se ha hecho de verdad. Lo que falle va como hallazgo `ARQ-NNN` (R15 o R16), o cita el hallazgo que ya lo cubre.

### 8.1 Clasificación

Parte de la clasificación de la n.º 2. Cambios: se clasifican los 46 ADR nuevos (0106-0151) y se reclasifican de Producto a Mixto ADR-0032 y ADR-0038 (lo pidió la síntesis n.º 2: tienen parte técnica comprobable), ADR-0046 (`fotoAlLado` y `ordenDeRecorrido` en `recorrido.ts`) y ADR-0079 (`FranjaCreditos.tsx` y el logo y la atribución de MapLibre apagados). Estado según la cabecera de cada fichero (`node estados.js`, sección 12): 93 «Aceptada», 48 «Sustituida en parte» y 10 «Sustituida».

| Tipo | Vigentes | Sustituidos u obsoletos | Total |
| --- | --- | --- | --- |
| Arquitectura | 2 (1) | 0 (0) | 2 (1) |
| Librería | 8 (8) | 2 (2) | 10 (10) |
| Datos | 2 (2) | 3 (3) | 5 (5) |
| Compilación | 4 (4) | 1 (1) | 5 (5) |
| Convención | 11 (2) | 0 (0) | 11 (2) |
| Mixto | 72 (44) | 0 (0) | 72 (44) |
| Producto | 42 (34) | 4 (4) | 46 (38) |
| **Total** | **141 (95)** | **10 (10)** | **151 (105)** |

Todos los ADR del índice. «Cambio desde la anterior»: «Nuevo» si se creó en el rango; «Reclasificado» si cambia de tipo; «Modificado» si su fichero cambió en el rango (`git log d7dfa9f..HEAD --name-only --format= -- docs/adr | sort -u`), siempre solo en su línea de estado (ADR-0133); «=» si no.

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
| ADR-0011 | Capas hacia hexagonal | Aceptada (ampliada por 0113 y 0114) | Arquitectura | — | Modificado (estado) |
| ADR-0012 | Solo medios propios y álbum | Sustituida | Datos | — | = |
| ADR-0013 | Expo Router | Aceptada | Librería | — | = |
| ADR-0014 | Spots del usuario y asignación por GPS | Aceptada | Mixto | `spotParaPunto` en el dominio, `asignado_a_mano` | = |
| ADR-0015 | Global, índice de la galería | Sustituida en parte | Mixto | Tabla `galeria`; `ImportacionGaleria` con `version` | = |
| ADR-0016 | Spots como eventos | Sustituida en parte | Producto | — | = |
| ADR-0017 | Renombrar a DaSpot | Aceptada | Compilación | — | = |
| ADR-0018 | Botón de inicio | Aceptada | Producto | — | = |
| ADR-0019 | Mapa único y marcador por spot | Sustituida en parte | Mixto | Un PNG por color registrado con `Images` | Modificado (estado) |
| ADR-0020 | Migraciones con `user_version` | Aceptada | Datos | — | = |
| ADR-0021 | Tipos, lint y pruebas | Aceptada | Convención | — | = |
| ADR-0022 | Mantener React Native | Aceptada | Librería | — | = |
| ADR-0023 | expo-image y expo-video | Aceptada | Librería | — | = |
| ADR-0024 | Iconos generados desde SVG | Sustituida en parte | Compilación | — | = |
| ADR-0025 | Accesos directos y borrado de spots | Sustituida en parte | Producto | — | = |
| ADR-0026 | Panel desplegable de spots | Sustituida en parte | Producto | — | = |
| ADR-0027 | Captura desde un spot, directa | Aceptada | Producto | — | = |
| ADR-0028 | Visor deslizable | Sustituida en parte | Producto | — | = |
| ADR-0029 | Sin líneas al centro del spot | Aceptada | Producto | — | = |
| ADR-0030 | Global, un spot más | Sustituida en parte | Producto | — | = |
| ADR-0031 | Línea temporal virtualizada | Aceptada | Mixto | Parámetros de la `FlatList` | = |
| ADR-0032 | Quitar fotos y barra fija | Sustituida en parte | Mixto | `quitarDelSpot` con `asignarAMano(null)` | Reclasificado (de Producto) |
| ADR-0033 | Parche SVG de expo-image | Aceptada | Librería | — | = |
| ADR-0034 | Ubicaciones de pocas en pocas | Aceptada | Librería | — | = |
| ADR-0035 | Ver y situar cada foto | Aceptada | Mixto | Latitud y longitud en `Medio` | = |
| ADR-0036 | Alejar el mapa | Sustituida en parte (el índice dice «Aceptada») | Producto | — | = |
| ADR-0037 | Insignias de foto en el mapa | Aceptada | Mixto | Insignias generadas con sharp | = |
| ADR-0038 | Miniatura al tocar una foto | Aceptada | Mixto | `Marker`, `MapRef.project()` y `stopPropagation()` | Reclasificado (de Producto) |
| ADR-0039 | Filtrar por año y mes | Aceptada | Mixto | `periodos.ts` en el dominio, con pruebas | = |
| ADR-0040 | Spot activo en el mapa | Aceptada | Producto | — | = |
| ADR-0041 | Rutas y ruta de prueba | Sustituida en parte | Mixto | Columna `tipo`, `listarZonas`, `pruebas.ts` solo en desarrollo | Modificado (sustituida en parte por 0145) |
| ADR-0042 | No leer archivos enteros (AVIF) | Aceptada | Librería | — | = |
| ADR-0043 | En marcha y accesos del icono | Sustituida en parte | Mixto | expo-quick-actions y tabla `en_marcha` | Modificado (estado) |
| ADR-0044 | Inicio con pestañas | Sustituida en parte | Producto | — | = |
| ADR-0045 | Rutas aparte y botones con borde | Sustituida en parte | Mixto | El borde común `bordeBotonDe` | Modificado (estado) |
| ADR-0046 | Anterior y siguiente en la miniatura | Sustituida en parte (por 0147) | Mixto | `fotoAlLado` y `ordenDeRecorrido` en `recorrido.ts` | Reclasificado (de Producto) y Modificado |
| ADR-0047 | Las dos listas alejan igual | Sustituida | Producto | — | = |
| ADR-0048 | Notificación fija de la marcha | Sustituida en parte | Mixto | expo-notifications y su plugin | Modificado (estado) |
| ADR-0049 | Permisos de la notificación | Aceptada | Mixto | `<queries>` en `withConsultasAndroid` | = |
| ADR-0050 | Visor: arriba qué es, abajo qué hacer | Aceptada | Producto | — | = |
| ADR-0051 | Fondo propio en la cabecera | Aceptada | Producto | — | = |
| ADR-0052 | Velo del mapa | Sustituida | Producto | — | = |
| ADR-0053 | Toque con el color de la chincheta | Sustituida | Producto | — | = |
| ADR-0054 | Cerca: fuentes abiertas | Sustituida en parte | Mixto | Caso de uso `alrededor.ts`, adaptador `externos.ts`, formato en `cerca.ts` | = |
| ADR-0055 | OWASP MASVS-L1 y privacidad | Aceptada (ampliada por 0120) | Convención | — | Modificado (estado) |
| ADR-0056 | Cerca por teselas | Aceptada | Mixto | Caché `consultas_cerca` | = |
| ADR-0057 | Modo travesía | Aceptada | Mixto | `encuadre.ts` en el dominio | = |
| ADR-0058 | Foto oficial de Wikidata y Commons | Aceptada | Mixto | Caché `osm-v4` | = |
| ADR-0059 | Fotos de Mapillary | Aceptada | Mixto | Token de cliente en `.env.local` | = |
| ADR-0060 | Aviso de Cerca en cada envío | Sustituida en parte | Mixto | La barrera en el caso de uso | = |
| ADR-0061 | Copias por elemento guardado | Aceptada | Datos | — | = |
| ADR-0062 | Aviso de OpenStreetMap visible | Sustituida en parte | Producto | — | = |
| ADR-0063 | Logotipo de Mapillary | Sustituida en parte | Producto | — | = |
| ADR-0064 | Licencias de terceros | Aceptada | Mixto | `npm run licencias`; iconos por familia | = |
| ADR-0065 | Atribución de fotos de fuera | Aceptada | Producto | — | = |
| ADR-0066 | Centrar en mí en dos pasos | Sustituida en parte | Mixto | `posicionEnDosPasos` en `diario.ts` | = |
| ADR-0067 | Mapa con panel deslizante | Sustituida en parte (cabecera: «En curso») | Mixto | `Animated` y `PanResponder`, sin librerías de hojas | = |
| ADR-0068 | Temas del mapa | Aceptada | Mixto | `TEMAS_MAPA` | = |
| ADR-0069 | Tipo de ruta obligatorio | Aceptada (ampliada por 0136) | Mixto | Columna `actividad` y `TIPOS_RUTA` | Modificado (estado) |
| ADR-0070 | Arranque en el mapa y retorno único | Sustituida en parte | Mixto | Router `anchor` e `irAlMapa` | = |
| ADR-0071 | Cerca solo a petición | Aceptada | Producto | — | = |
| ADR-0072 | Zoom arriba a la derecha | Sustituida en parte | Producto | — | = |
| ADR-0073 | Contraste del panel | Aceptada | Producto | — | = |
| ADR-0074 | Menús exclusivos | Aceptada | Producto | — | = |
| ADR-0075 | Diálogo antes de capturar | Aceptada | Producto | — | = |
| ADR-0076 | Pista de creación al interactuar | Aceptada | Producto | — | = |
| ADR-0077 | Buscar una dirección al crear | Sustituida en parte | Mixto | `geocodeAsync`; `direcciones.ts` en el dominio | = |
| ADR-0078 | Posición con reintento por GPS | Aceptada | Mixto | `posicionDelMovil` con reintento | = |
| ADR-0079 | Franja de créditos | Aceptada | Mixto | `FranjaCreditos.tsx`; `logo={false}` y `attribution={false}` | Reclasificado (de Producto) |
| ADR-0080 | Pestaña Guardados | Sustituida en parte (por 0138) | Producto | — | Modificado (estado) |
| ADR-0081 | La app en varios idiomas | Aceptada | Mixto | Diccionarios tipados en `src/textos/`; `textos()` fuera de React | = |
| ADR-0082 | «Sígueme» con el GPS | Sustituida en parte | Mixto | expo-task-manager; la tarea en `index.ts` | Modificado (estado) |
| ADR-0083 | Nivel del seguimiento | Sustituida en parte | Mixto | Niveles en el dominio | = |
| ADR-0084 | Todas las posiciones y precisión de la línea | Aceptada (ampliada por 0087 y 0136) | Mixto | Tabla `puntos_recorrido` | Modificado (estado) |
| ADR-0085 | Localizadores con Traccar | Aceptada | Mixto | Token en expo-secure-store; formato en el dominio | = |
| ADR-0086 | Botones del mapa en fila | Aceptada | Producto | — | = |
| ADR-0087 | Línea sin temblor ni saltos | Aceptada (ampliada por 0136) | Mixto | `puntosDeLaLinea` en el dominio | Modificado (estado) |
| ADR-0088 | Color, estilo y grosor de la línea | Sustituida en parte | Mixto | BD v11 | = |
| ADR-0089 | Ajustes con el diseño de Stitch | Aceptada | Mixto | expo-application (versión y compilación) | = |
| ADR-0090 | Colores en una fila | Sustituida en parte | Producto | — | = |
| ADR-0091 | Editar con dirección, radio y categorías | Sustituida en parte (por 0135) | Mixto | BD v12 (`categoria`) | Modificado (estado) |
| ADR-0092 | Diseño del spot en un desplegable | Sustituida en parte | Mixto | Azar inyectable en `colorAlAzar` | = |
| ADR-0093 | Modo claro, oscuro o automático | Aceptada | Mixto | `crearEstilos`/`useEstilos` y `Colores` | = |
| ADR-0094 | Editar en tarjetas | Sustituida en parte (por 0135) | Producto | — | Modificado (estado) |
| ADR-0095 | Pista de crear con mano | Sustituida en parte (por 0130) | Producto | — | Modificado (estado) |
| ADR-0096 | Sin botón de Vídeo | Sustituida en parte (por 0113) | Producto | — | Modificado (estado) |
| ADR-0097 | ✕ en la fila en marcha | Sustituida en parte (por 0142) | Producto | — | Modificado (estado) |
| ADR-0098 | Logo nuevo | Aceptada | Mixto | `npm run iconos` y PNG de marca generados | = |
| ADR-0099 | Reponer la notificación de «Sígueme» | Aceptada | Mixto | `getPresentedNotificationsAsync` | = |
| ADR-0100 | Mapa despejado con algo elegido | Aceptada | Mixto | Filtrar las capas sin desmontarlas | = |
| ADR-0101 | Lo guardado de Cerca no se edita | Aceptada | Mixto | La regla en el caso de uso (`diario.ts`) | = |
| ADR-0102 | Refresco de todo en el mapa | Aceptada | Mixto | `lecturaMapa`: cada lectura con su número | = |
| ADR-0103 | Fotos de un spot borrado, solo en Global | Aceptada | Mixto | `eliminarSpot` sin `asignado_a_mano = 0` | = |
| ADR-0104 | Sin nada elegido, solo chinchetas | Sustituida en parte (por 0145) | Mixto | PNG generados y `marcadoresSpot.ts` | Modificado (estado) |
| ADR-0105 | Siete colores | Aceptada | Producto | — | = |
| ADR-0106 | Sin la pista de crear con algo elegido | Aceptada | Producto | — | Nuevo |
| ADR-0107 | Tramos sin señal GPS a trazos | Aceptada | Mixto | `trazadoSinSenal`, BD v13 y su cálculo diferido | Nuevo |
| ADR-0108 | La notificación cambia con el idioma | Aceptada | Mixto | `arrancarGrabacion` al cambiar de idioma | Nuevo |
| ADR-0109 | Tu posición, un muñeco andando | Aceptada | Mixto | PNG `tu-posicion` registrado en el mapa | Nuevo |
| ADR-0110 | Al crear, volver al mapa con él elegido | Aceptada | Producto | — | Nuevo |
| ADR-0111 | Mantener pulsado el mapa crea | Aceptada | Producto | — | Nuevo |
| ADR-0112 | Botón de idiomas, un globo | Aceptada | Producto | — | Nuevo |
| ADR-0113 | SpotCam, la cámara dentro de DaSpot | Sustituida en parte (por 0142) | Mixto | expo-camera con parche y `buildFromSource`; `withCamaraSinEscaneres`; `guardarCaptura`; la cámara, pieza de interfaz sin base de datos | Nuevo |
| ADR-0114 | PDF de una ruta | Sustituida en parte (por 0115) | Mixto | Dominio `pdfRuta.ts`, caso de uso `rutaEnPdf.ts`, adaptador `pdf.ts`; expo-print, expo-sharing, expo-image-manipulator | Nuevo |
| ADR-0115 | Fotos y vídeos por separado en las cifras | Aceptada | Mixto | `numVideos` en el resumen | Nuevo |
| ADR-0116 | Iconos en las cifras del PDF | Aceptada | Mixto | `iconosPdf.ts` generado con `npm run iconos:pdf` | Nuevo |
| ADR-0117 | PDF también de los spots | Aceptada | Mixto | `crearPdfDeSpot`, `bordeDeZona` | Nuevo |
| ADR-0118 | Miniaturas cuadradas en el PDF | Aceptada | Mixto | `LADO_ETIQUETA_MM` y `ladoEtiqueta` | Nuevo |
| ADR-0119 | El PRD repartido por funciones | Aceptada | Convención | — | Nuevo |
| ADR-0120 | Revisión de seguridad cada 15 días | Aceptada | Convención | — | Nuevo |
| ADR-0121 | Una rama por requerimiento | Sustituida en parte | Convención | — | Nuevo |
| ADR-0122 | Borrar la rama tras el merge | Sustituida en parte | Convención | — | Nuevo |
| ADR-0123 | Ramas solo en local | Sustituida en parte (por 0131) | Convención | — | Nuevo |
| ADR-0124 | Tutorial con coach marks propios | Aceptada | Mixto | `tutorial.ts` en el dominio; `Tutorial.tsx` con `measureInWindow`, sin librería | Nuevo |
| ADR-0125 | Reborde claro en los botones del panel | Aceptada | Mixto | `colores.bordePanelMapa` | Nuevo |
| ADR-0126 | Una rama por desarrollo | Aceptada | Convención | — | Nuevo |
| ADR-0127 | Despejar la pantalla del mapa | Sustituida en parte | Producto | — | Nuevo |
| ADR-0128 | Botón de ayuda en el mapa | Sustituida en parte | Producto | — | Nuevo |
| ADR-0129 | Volver de la pantalla despejada, en rojo | Sustituida en parte | Producto | — | Nuevo |
| ADR-0130 | «Despejar la pantalla», abajo a la izquierda | Sustituida en parte | Producto | — | Nuevo |
| ADR-0131 | Sin la rama `feat/captura-foto-gps` en local | Aceptada | Convención | — | Nuevo |
| ADR-0132 | ⋯ siempre y el salvavidas | Sustituida en parte | Mixto | `Salvavidas.tsx` y `npm run iconos:salvavidas` | Nuevo |
| ADR-0133 | Reglas que fallaban en la matriz de seguridad | Aceptada | Convención | — | Nuevo |
| ADR-0134 | Botones recogidos a media altura | Aceptada | Producto | — | Nuevo |
| ADR-0135 | Crear un spot más simple | Aceptada | Mixto | `RejillaTipos`; `fondoFormulario` y `tarjetaFormulario` en `Colores` | Nuevo |
| ADR-0136 | Tren o bus y Esquí o nieve | Aceptada | Mixto | `TIPOS_RUTA` y la velocidad máxima de cada tipo | Nuevo |
| ADR-0137 | La brújula de MapLibre, debajo de DaSpot | Aceptada | Mixto | `compassPosition`; `compass={false}` en editar | Nuevo |
| ADR-0138 | Pestañas subrayadas y pista despejada | Aceptada | Producto | — | Nuevo |
| ADR-0139 | Al volver de despejada, los botones como estén | Aceptada | Producto | — | Nuevo |
| ADR-0140 | Ayuda en Nuevo spot y Nueva ruta | Aceptada | Mixto | `empezarAqui` y `primerPasoEn` del tutorial | Nuevo |
| ADR-0141 | «No volver a mostrar» en la ventana de la marcha | Aceptada | Mixto | Ajustes `aviso_sigueme_omitido` y `aviso_captura_omitido` | Nuevo |
| ADR-0142 | Elegir lo pone en marcha; bocadillo de la cámara | Aceptada | Mixto | `BocadilloCamara` en un `Marker` | Nuevo |
| ADR-0143 | Lo que se pinta en el mapa, en el dominio | Sustituida en parte (por 0145) | Arquitectura | — | Nuevo |
| ADR-0144 | El lápiz abre la ficha, no Editar | Aceptada | Producto | — | Nuevo |
| ADR-0145 | La chincheta, siempre en su punto | Aceptada | Mixto | Sin `nombres-rutas` ni `primerasFotosDeRutas` | Nuevo |
| ADR-0146 | Ruta con fotos: miniatura con «Iniciar recorrido» | Aceptada | Mixto | `fotoMasCercanaASuPunto` en el dominio | Nuevo |
| ADR-0147 | Flechas de la miniatura por la hora | Aceptada | Mixto | `fotoAlLado`; sin `pasoDeLaFlechaIzquierda` | Nuevo |
| ADR-0148 | Tutorial de la travesía | Aceptada | Mixto | `ORDEN_PARTES` con `travesia` | Nuevo |
| ADR-0149 | Aviso «Fuera de ubicación» | Aceptada | Mixto | `fueraDeSuRadio` en el dominio, con prueba | Nuevo |
| ADR-0150 | Skill `cerrar-rama` | Aceptada | Convención | — | Nuevo |
| ADR-0151 | El visor de lado y zoom de las fotos | Aceptada | Mixto | `visor.ts` en el dominio; `expo-sensors`; `surfaceType="textureView"`; `ACTIVITY_RECOGNITION` bloqueado | Nuevo |

### 8.2 ADR técnicos vigentes frente a código

Los 99 que no son Producto, y de los Mixtos su parte técnica. De los sustituidos en parte, solo la parte que sigue vigente.

| ADR | Tipo | Qué decide | ¿Lo cumple el código? | Evidencia | Hallazgo |
| --- | --- | --- | --- | --- | --- |
| ADR-0001 | Librería | Expo con React Native y TypeScript | Cumple | `package.json:9` (`expo ~58.0.23`), `:34` (`react-native 0.88.1`), `:46` (`typescript ~6.0.3`) | — |
| ADR-0008 | Compilación | Development build local; `android/` generado | Cumple | `package.json:13` (`expo-dev-client`); `/android` en `.gitignore:41`; `git ls-files android \| wc -l` da 0 | — |
| ADR-0009 | Compilación | Plugin de rutas largas | Cumple | `plugins/withCmakeRutasLargas.js`; `app.json:70` | — |
| ADR-0010 | Librería | MapLibre con OpenFreeMap | Cumple | `tema.ts:92` (`ESTILO_MAPA`); `grep -rn "react-native-maps" src package.json`: nada | — |
| ADR-0011 | Arquitectura | Capas hacia hexagonal; puertos implícitos hasta la cámara propia o la publicación | No cumple | R3 (18), R4 (56), R5 (3) y R6 incumplen; la lista de capas del ADR está desfasada; la condición de los puertos se cumplió y hay 0 | ARQ-001, ARQ-004, ARQ-009 |
| ADR-0013 | Librería | Expo Router; `"main": "expo-router/entry"`; `/` = Mis spots | En parte | Las rutas siguen en `src/app/`, pero `package.json:4` es `"main": "index.ts"` y `/` es el mapa | ARQ-014 |
| ADR-0014 | Mixto | `spotParaPunto` en el dominio, `asignado_a_mano` | Cumple | `asignacion.ts:61`; `db.ts:318` | — |
| ADR-0015 | Mixto | Tabla `galeria` e importación con `version` | Cumple | `db.ts:171`; `_layout.tsx:24` (`ImportacionGaleria`) | — |
| ADR-0017 | Compilación | Nombre DaSpot, paquete y base de datos | Cumple | `app.json:15` (`com.daspot.app`); `db.ts:153` (`daspot.db`) | — |
| ADR-0019 | Mixto | Un PNG por color registrado con `Images` | Cumple | `index.tsx:174` (`IMAGENES_MAPA`) y `:2763` | — |
| ADR-0020 | Datos | Migraciones con `user_version` | Cumple | `db.ts:150` (`VERSION = 13`); `if (version < N)` en `db.ts:166` a `:280`; `_layout.tsx:20` (`onInit={prepararBase}`) | — |
| ADR-0021 | Convención | `tsc` estricto, `expo lint` sin errores y pruebas del dominio con Node | En parte | `tsc` y `CI=1 npx expo lint` sin errores; 360 pruebas; dominio 20/20. Pero `index.tsx:1` apaga dos reglas en todo el fichero: `npx eslint --no-inline-config src` da 16 errores | COD-027, ARQ-014 |
| ADR-0022 | Librería | Mantener React Native | Cumple | `find . -path ./node_modules -prune -o -path ./android -prune -o \( -name "*.kt" -o -name "*.java" \) -print`: nada | — |
| ADR-0023 | Librería | expo-image (con `recyclingKey`) y expo-video | Cumple | `package.json:15` y `:31`; `grep -rn recyclingKey src \| wc -l` da 6 | — |
| ADR-0024 | Compilación | Iconos y marcadores generados desde SVG | Cumple | `scripts/iconos/`; `package.json:54-57` | — |
| ADR-0031 | Mixto | Parámetros de la `FlatList` por filas | Cumple | `LineaTemporal.tsx:155-157` | — |
| ADR-0032 | Mixto | `quitarDelSpot` con `asignarAMano(null)` | Cumple | `diario.ts:224` y `:232` | — |
| ADR-0033 | Librería | Parche al decodificador SVG de expo-image | Cumple | `patches/expo-image+58.0.18.patch` (`looksLikeSvg` ×3) y `expo-image ~58.0.18` (`package.json:15`); `buildFromSource` en `package.json:67-69` | — |
| ADR-0034 | Librería | Ubicaciones de pocas en pocas, nunca de vídeos | Cumple | `galeria.ts:71` y `:100` | — |
| ADR-0035 | Mixto | Latitud y longitud en `Medio` | Cumple | `db.ts:97` | — |
| ADR-0037 | Mixto | Insignias generadas | Cumple | `assets/marcadores/foto.png` y `video.png`; `tema.ts:45` | — |
| ADR-0038 | Mixto | `Marker`, `project()` y `stopPropagation()` en el mapa | Cumple | `index.tsx:1172`, `:1324` y `:1401` | — |
| ADR-0039 | Mixto | `periodos.ts` en el dominio, con pruebas | Cumple | `src/periodos.ts`; `tests/periodos.test.ts` | — |
| ADR-0041 | Mixto | Columna `tipo`, `listarZonas`, `pruebas.ts` solo en desarrollo | Cumple (la ruta de prueba solo corre con `__DEV__`; que entre en el paquete es ARQ-013) | `asignacion.ts`; `Inicio.tsx:79` | ARQ-013 |
| ADR-0042 | Librería | Sin AVIF animado ni lecturas enteras; búfer de vídeo limitado | Cumple | El parche tiene `DISABLE_ANIMATION_AVIF_DECODER` ×1; `Visor.tsx:709` | — |
| ADR-0043 | Mixto | expo-quick-actions y tabla `en_marcha` | Cumple | `package.json:23`; `db.ts:192` | — |
| ADR-0045 | Mixto | Todos los botones con el borde común | En parte | `bordeBotonDe` en casi todos; 2 botones sin él (`PermisoGaleria.tsx:128`, `SelectorGaleria.tsx:206`) | COD-024 |
| ADR-0046 | Mixto | El orden del recorrido en el dominio | Cumple | `recorrido.ts:56` (`fotoAlLado`); `index.tsx:1375-1376` | — |
| ADR-0048 | Mixto | expo-notifications y su plugin | Cumple | `app.json:42`; `notificaciones.ts` | — |
| ADR-0049 | Mixto | `<queries>` para los ajustes de notificaciones y de la pantalla de bloqueo | Cumple (las dos de la Cámara sobran: 8.4) | `plugins/withConsultasAndroid.js:8-14`; `app.json:71` | ARQ-014 |
| ADR-0054 | Mixto | Caso de uso, adaptador y formato de Cerca en el dominio | Cumple (pero contradice al PRD) | `alrededor.ts`; `externos.ts`; `cerca.ts:537-815` | ARQ-009, ARQ-010 |
| ADR-0055 | Convención | MASVS-L1 y seguimiento en `docs/seguridad/owasp/` | Cumple | `ls docs/seguridad/owasp`; última revisión completa el 2026-11-27 (`docs/seguridad/owasp/README.md`) | — |
| ADR-0056 | Mixto | Caché `consultas_cerca` | Cumple | `db.ts:223` | — |
| ADR-0057 | Mixto | `encuadre.ts` en el dominio | Cumple | `src/encuadre.ts`; `tests/encuadre.test.ts` | — |
| ADR-0058 | Mixto | Caché `osm-v4` | Cumple | `alrededor.ts:55` | — |
| ADR-0059 | Mixto | Token de cliente de Mapillary en `.env.local` | Cumple | `externos.ts:36` | — |
| ADR-0060 | Mixto | La barrera del aviso en el caso de uso | Cumple (la parte vigente; del enlace sustituido quedan restos) | `alrededor.ts:74`, `:326` y `:378` | ARQ-014, COD-025 |
| ADR-0061 | Datos | Una carpeta por elemento guardado | Cumple | `externos.ts:168` | — |
| ADR-0064 | Mixto | `npm run licencias`; iconos por familia | Cumple | `package.json:59`; `grep -rn "from '@expo/vector-icons'" src \| wc -l` da 0; en `src/licencias-terceros.json` solo faltan `expo-dev-client` y `react-dom`, que no van en producción | — |
| ADR-0066 | Mixto | `posicionEnDosPasos` en el caso de uso | Cumple (pero contradice al PRD) | `diario.ts:625` | ARQ-009 |
| ADR-0067 | Mixto | Panel con `Animated` y `PanResponder` | Cumple | `PanelMapa.tsx:3`; `grep -n "gorhom\|reanimated" package.json`: nada | — |
| ADR-0068 | Mixto | `TEMAS_MAPA` | Cumple | `tema.ts:100` | — |
| ADR-0069 | Mixto | Columna `actividad` y `TIPOS_RUTA` | Cumple | `asignacion.ts:24`; `db.ts:28` | — |
| ADR-0070 | Mixto | Router `anchor` e `irAlMapa` | Cumple | `_layout.tsx:15`; `navegacionMapa.ts`; `app/mapa.tsx` | — |
| ADR-0077 | Mixto | `geocodeAsync`; `direcciones.ts` en el dominio | Cumple | `diario.ts:714`; `src/direcciones.ts` | — |
| ADR-0078 | Mixto | `posicionDelMovil` con reintento por GPS | Cumple | `diario.ts:671` | — |
| ADR-0079 | Mixto | Créditos en una franja propia; logo y atribución de MapLibre apagados | Cumple | `src/componentes/FranjaCreditos.tsx`; `index.tsx:2739-2740`; `assets/terceros/maplibre-logo.png` | — |
| ADR-0081 | Mixto | Textos solo en `src/textos/`, tipados; `textos()` fuera de React | En parte | R11 cumple; pero 45 `mensaje(e)` enseñan `e.message` sin `textos()` | COD-008 |
| ADR-0082 | Mixto | expo-task-manager y la tarea en `index.ts` | Cumple | `seguimiento.ts:26` y `:29`; `index.ts:4-5` | — |
| ADR-0083 | Mixto | Niveles del seguimiento en el dominio | Cumple | `sigueme.ts:27` (`NIVELES_SEGUIMIENTO`) | — |
| ADR-0084 | Mixto | Guardar todas las posiciones (`puntos_recorrido`) | Cumple | `db.ts:243` y `:250` | — |
| ADR-0085 | Mixto | Token en expo-secure-store; lectura en el dominio | Cumple (pero contradice al PRD) | `traccar.ts:47`, `:62` y `:108`; `app.json:76` | ARQ-009, ARQ-010 |
| ADR-0087 | Mixto | `puntosDeLaLinea` en el dominio | Cumple | `sigueme.ts:295` | — |
| ADR-0088 | Mixto | BD v11 (color, estilo y grosor) | Cumple | `db.ts:258` | — |
| ADR-0089 | Mixto | expo-application para versión y compilación | Cumple | `app/acerca.tsx:2` y `:29` | — |
| ADR-0091 | Mixto | BD v12 (`categoria`) | Cumple | `db.ts:270` | — |
| ADR-0092 | Mixto | Azar inyectable | Cumple | `paleta.ts:85` | — |
| ADR-0093 | Mixto | `crearEstilos`/`useEstilos`; colores de `Colores` | En parte | `crearEstilos` salvo `AvisoOsm.tsx:39` y `BocadilloCamara.tsx:60` (sobre el mapa); 87 colores fijos | ARQ-008, COD-009 |
| ADR-0098 | Mixto | `npm run iconos`; PNG de marca | Cumple | `package.json:54`; `assets/marca-*.png` | — |
| ADR-0099 | Mixto | `getPresentedNotificationsAsync` | Cumple | `notificaciones.ts:195` | — |
| ADR-0100 | Mixto | Filtrar las capas sin desmontarlas | Cumple | `index.tsx:448` (`idDespejado`) y `:698` | — |
| ADR-0101 | Mixto | Regla en el caso de uso y en la UI | Cumple | `diario.ts:419`; `editar.tsx:168` | — |
| ADR-0102 | Mixto | Cada lectura del mapa con su número | Cumple (es un parche de COD-006) | `index.tsx:552`, `:612` y `:621` | — |
| ADR-0103 | Mixto | `eliminarSpot` sin `asignado_a_mano = 0` | Cumple | `db.ts:610` | — |
| ADR-0104 | Mixto | Chinchetas con icono, PNG generados | Cumple | 144 `require` en `marcadoresSpot.ts`; 165 ficheros en `assets/marcadores` | — |
| ADR-0107 | Mixto | `trazadoSinSenal`, BD v13 y el cálculo diferido | Cumple | `db.ts:150` y `:280`; `diario.ts:447`; `index.tsx:266` | — |
| ADR-0108 | Mixto | Rehacer la notificación al cambiar de idioma | Cumple | `EnMarcha.tsx:212-226` (`arrancarGrabacion`) | — |
| ADR-0109 | Mixto | PNG `tu-posicion` registrado | Cumple | `tema.ts:51`; `index.tsx:174` | — |
| ADR-0113 | Mixto | expo-camera con parche y `buildFromSource`; `withCamaraSinEscaneres`; `guardarCaptura` en el caso de uso; la cámara, pieza de interfaz que no toca la base | En parte | `package.json:11` y `:67-69`; `patches/expo-camera+58.0.14.patch`; `app.json:49` y `:57`; `diario.ts:126`. Pero la SpotCam lee y guarda en SQLite (`SpotCam.tsx:28`, `:30`, `:145-148`, `:332`) | ARQ-004, ARQ-009 |
| ADR-0114 | Mixto | Dominio, caso de uso y adaptador del PDF; expo-print, expo-sharing y expo-image-manipulator | Cumple (que el caso de uso importe los adaptadores es ARQ-001) | `src/pdfRuta.ts`, `src/rutaEnPdf.ts`, `src/pdf.ts:5-9`; `package.json:16`, `:22` y `:27` | ARQ-001 |
| ADR-0115 | Mixto | Fotos y vídeos por separado | Cumple | `db.ts:78` y `:408` (`numVideos`) | — |
| ADR-0116 | Mixto | Iconos del PDF generados | Cumple | `src/iconosPdf.ts` (generado); `package.json:56`; `scripts/iconos/generar-iconos-pdf.mjs` | — |
| ADR-0117 | Mixto | PDF de un spot | Cumple | `rutaEnPdf.ts:156` (`crearPdfDeSpot`); `pdfRuta.ts:249` (`bordeDeZona`, con `circulo` del dominio) | — |
| ADR-0118 | Mixto | Miniaturas cuadradas | Cumple | `pdfRuta.ts:64` (`LADO_ETIQUETA_MM = 13`) y `:75` | — |
| ADR-0119 | Convención | PRD repartido por funciones, comprobado por `npm test` | Cumple | `ls docs/prd/ \| wc -l` da 13; `tests/prd.test.ts` pasa | — |
| ADR-0120 | Convención | Revisión de seguridad con agente, completa cada 15 días | Cumple | `.claude/skills/revision-seguridad/`; última completa el 2026-11-27 (6 días) | — |
| ADR-0121 | Convención | Ramas por tipo y descripción en castellano (la parte vigente) | Cumple | `git log --merges --format=%s d7dfa9f..HEAD`: ramas `feat/…`, `fix/…`, `docs/…` | — |
| ADR-0122 | Convención | Borrar la rama tras el merge, con permiso | Cumple | `git branch --list`: solo `develop` y `master` | — |
| ADR-0123 | Convención | Todo el manejo de ramas en local; merge `--no-ff` en `develop` | En parte | 3 commits directos en la línea principal de `develop` (`git log --first-parent d7dfa9f..HEAD -- dashboard`: `1f0d0f5`, `59d1f7a`, `ca4c8db`) | ARQ-014 |
| ADR-0124 | Mixto | Tutorial propio: `tutorial.ts` en el dominio, capa con `measureInWindow`, sin librería | Cumple | `tutorial.ts`; `Tutorial.tsx:187` (`MS_MEDIR = 250`) y `:882`; `grep -n "copilot\|spotlight\|tour" package.json`: nada | COD-029 |
| ADR-0125 | Mixto | `colores.bordePanelMapa` | Cumple | `aspecto.ts:21` | — |
| ADR-0126 | Convención | Una rama por desarrollo | Cumple | Merges del rango, uno por desarrollo (`git log --merges --oneline d7dfa9f..HEAD`) | — |
| ADR-0131 | Convención | Sin `feat/captura-foto-gps` en local | Cumple | `git branch --list feat/captura-foto-gps`: nada | — |
| ADR-0132 | Mixto | Salvavidas generado | Cumple | `src/componentes/Salvavidas.tsx`; `package.json:57` | — |
| ADR-0133 | Convención | ADR congelados tras el merge; constancia en `prompts.md`; sin atribución | Cumple | Los ADR antiguos del rango solo cambian su línea de estado; `.claude/settings.json:5` | — |
| ADR-0135 | Mixto | `RejillaTipos`; `fondoFormulario` y `tarjetaFormulario` | Cumple | `aspecto.ts:79-80`; `editar.tsx` | — |
| ADR-0136 | Mixto | Dos tipos de ruta y su velocidad | Cumple | `asignacion.ts:21-24`; `sigueme.ts:175` | — |
| ADR-0137 | Mixto | `compassPosition` debajo de DaSpot | Cumple | `index.tsx:2744`; `compass={false}` en `editar.tsx` | — |
| ADR-0140 | Mixto | Empezar el tutorial en su parte | Cumple | `empezarAqui` y `primerPasoEn` (`tutorial.ts`) | — |
| ADR-0141 | Mixto | Ajustes de «No volver a mostrar» | Cumple | `avisosMarcha.ts:24-26` | — |
| ADR-0142 | Mixto | `BocadilloCamara` en un `Marker` | Cumple | `src/componentes/BocadilloCamara.tsx` | — |
| ADR-0143 | Arquitectura | Lo que se pinta en el mapa, en el dominio; el mapa usa esas funciones; vigilante de relecturas | En parte | `chinchetas.ts`; `tests/chinchetas.test.ts`; vigilante en `index.tsx:838-862`. La pantalla no usa `chinchetasDelMapa` (`index.tsx:160`, `:793-807`) | ARQ-016 |
| ADR-0145 | Mixto | La chincheta en su punto; sin `primerasFotosDeRutas` | Cumple | `grep -rn "primerasFotosDeRutas\|nombres-rutas" src`: nada; `index.tsx:798` | — |
| ADR-0146 | Mixto | La foto más cercana a su punto | Cumple | `chinchetas.ts:82`; `index.tsx:1209` | — |
| ADR-0147 | Mixto | Flechas por la hora | Cumple | `recorrido.ts:56`; `grep -rn "pasoDeLaFlechaIzquierda" src`: nada | — |
| ADR-0148 | Mixto | La parte de la travesía | Cumple | `tutorial.ts:198` (`ORDEN_PARTES`) | — |
| ADR-0149 | Mixto | `fueraDeSuRadio` en el dominio, con prueba | Cumple | `asignacion.ts:79`; `src/componentes/FueraDeUbicacion.tsx` | — |
| ADR-0150 | Convención | Skill `cerrar-rama` | Cumple | `.claude/skills/cerrar-rama/SKILL.md` | — |
| ADR-0151 | Mixto | `visor.ts` en el dominio; `expo-sensors`; `textureView`; `ACTIVITY_RECOGNITION` bloqueado | Cumple | `src/visor.ts`; `tests/visor.test.ts`; `Visor.tsx:17` y `:723`; `app.json:23`; `package.json:26` | — |

Recuento: 90 Cumple, 8 En parte (0013, 0021, 0045, 0081, 0093, 0113, 0123, 0143) y 1 No cumple (0011). Frente a la n.º 2: ADR-0041 pasa de «En parte» a «Cumple» (como señaló la síntesis n.º 2: lo de `pruebas.ts` queda en ARQ-013) y ADR-0021 pasa de «Cumple» a «En parte».

### 8.3 Consecuencias y condiciones pendientes

| ADR | Consecuencia o condición | Estado | Evidencia |
| --- | --- | --- | --- |
| ADR-0011 | «Cuando entren la publicación (Cloudflare) o la cámara propia habrá que formalizar los puertos como interfaces» (`0011-…md:24`) | **Toca y no se ha hecho** | La cámara propia entró el 2026-11-25 (ADR-0113, `ae5e0de`); `grep -rnE "Port\b\|interface " src --include=*.ts --include=*.tsx \| grep -v textos/`: nada (ARQ-004) |
| ADR-0113 | La ubicación fuera de `diario.ts`: «sacarla es la etapa 2… (COD-001)» (`:51`) | Pendiente (sin condición ni plazo) | `diario.ts:2`; COD-001 |
| ADR-0113 | Fase 2: disparar con el volumen y abrir desde la pantalla de bloqueo (`:88`) | Pendiente (aún no toca) | PRD fase 2 (`prd.md:294`) |
| ADR-0113 | Las fotos de la SpotCam sin el GPS en el EXIF; escribirlo si se quiere que lo vean otras apps (`:87`) | Pendiente (decisión del usuario) | Sin petición |
| ADR-0113 | Revisar el parche al actualizar `expo-camera` (`:89`) | Hecha (al día) | `patches/expo-camera+58.0.14.patch` y `package.json:11` (`~58.0.14`) |
| ADR-0010 | MapTiler para producción | Pendiente (aún no toca) | Sin versión en tienda; `ESTILO_MAPA` y `TEMAS_MAPA` (`tema.ts:92`, `:100`) apuntan a OpenFreeMap |
| ADR-0020 | Hasta la beta se recrea la base de datos; después, migraciones que conservan datos | Hecha | `db.ts:166-280`: migraciones incrementales hasta la 13 |
| ADR-0031 | Medir el rendimiento con una versión release | Pendiente (aún no toca) | No se mide en esta revisión |
| ADR-0033 | Revisar el parche al actualizar expo-image | Hecha | El parche es `expo-image+58.0.18` y `package.json:15` pide `~58.0.18` |
| ADR-0034 | Leer la ubicación de los vídeos con un módulo nativo propio | Pendiente (aún no toca) | No hay carpeta `modules/`; `plugins/` tiene los 3 de ADR-0009, 0049 y 0113 |
| ADR-0048 / ADR-0107 / ADR-0081 | La parte de iOS (Live Activity, «Sin señal GPS» por distancia, textos de permisos) | Pendiente (aún no toca) | No hay versión de iOS |
| ADR-0055 | Subir a MASVS-L2 cuando haya cuentas o nube | Pendiente (aún no toca) | Ninguna pieza con cuentas ni nube en `src/` |
| ADR-0067 / ADR-0070 | Decidir el uso de la ficha antigua del mapa | Pendiente (decisión del usuario) | `CabeceraFicha` y `CuerpoFicha` (`index.tsx:3982-4098`) no se pueden abrir (COD-026) |
| ADR-0077 | Sugerir direcciones mientras se escribe, cuando haya servidor propio (T20) | Pendiente (aún no toca) | Sin servidor propio |
| ADR-0083 | Que la foto hecha desde DaSpot use la posición de la línea | Pendiente (decisión del usuario) | `guardarCaptura` usa su propia posición (`diario.ts:109`) |
| ADR-0084 | Filtrar el garabato del GPS parado en «Súper preciso», si molesta | Pendiente (aún no toca) | Sin queja registrada |
| ADR-0089 | Subir `versionCode` al publicar | Pendiente (aún no toca) | Sin publicación |
| ADR-0102 | Leer la galería solo cuando cambie, si se nota en galerías grandes | Pendiente (aún no toca) | Sin medir |
| ADR-0114 | Medir el tamaño y el tiempo del PDF con 50 o 100 fotos | Pendiente (aún no toca) | «Sin medir» en sus consecuencias |
| ADR-0117 | El aviso de la primera vez del PDF, con la fila 7 de `docs/antes-de-produccion.md` | Pendiente (aún no toca: antes de publicar) | `docs/adr/0117-…md:40` |
| ADR-0119 | Escribir los RF de Cerca, Ajustes, el aspecto y el idioma | Pendiente (aún no toca) | `docs/adr/0119-…md:35` |
| ADR-0121 | Una rama de producción (`main`) cuando haya versiones publicadas | Pendiente (aún no toca) | Sin publicación; `git branch --list`: `develop` y `master` |
| ADR-0124 | Cada botón nuevo de la pantalla principal entra en el tutorial | Hecha en cada cambio del rango, con el coste de COD-029 | 6 de 6 commits del tutorial tocan `index.tsx` |
| ADR-0132 / ADR-0134 | El solape de botones en el OPPO a media altura | Pendiente (falta la captura del usuario) | `docs/adr/0132-…md:68` |
| ADR-0137 | Si cambia el alto o el sitio del botón de DaSpot, cambiar también `compassPosition` | Pendiente (aún no toca) | `index.tsx:2744`: el alto del botón (48) va escrito a mano |

«Toca y no se ha hecho»: 1 (ADR-0011).

### 8.4 Restos de ADR sustituidos

| ADR antiguo | Sustituido por | ¿Queda algo en el código? | Evidencia |
| --- | --- | --- | --- |
| ADR-0060 y ADR-0070 (abrir Cerca por el enlace `cerca=1`) | ADR-0071 | Sí: el parámetro se lee, se valida, se reenvía y se prueba, pero nadie lo usa | `parametrosMapa.ts:6` y `:28`; `navegacionMapa.ts:32`; `app/mapa.tsx:10-13`; `tests/parametrosMapa.test.ts`; `index.tsx:379` no lo lee (COD-025) |
| ADR-0090 y ADR-0092 (5 colores para elegir) | ADR-0105 | Sí, un comentario: «uno al azar de los 5» | `editar.tsx:136` (COD-025) |
| ADR-0096 (Foto abre la app Cámara con `Linking.sendIntent`) | ADR-0113 | Sí, a propósito: las dos intenciones de cámara del plugin y su comentario; ADR-0113 (`:91`) las deja | `plugins/withConsultasAndroid.js:2-3` y `:9-10`; `CLAUDE.md`; `grep -rn "STILL_IMAGE_CAMERA\|VIDEO_CAMERA" src`: nada |
| ADR-0003, ADR-0012 (`expo-image-picker`) | ADR-0006, ADR-0113 | No (corregido en `ae5e0de`) | `grep -rn "image-picker" package.json src`: nada |
| ADR-0041, ADR-0104 y ADR-0143 (la chincheta de una ruta en su primera foto; `primerasFotosDeRutas`, `nombres-rutas`) | ADR-0145 | No | `grep -rn "primerasFotosDeRutas\|nombres-rutas" src`: nada |
| ADR-0046 (flechas invertidas en la travesía) | ADR-0147 | No | `grep -rn "pasoDeLaFlechaIzquierda" src`: nada |
| ADR-0025 (borrar un spot pone `asignado_a_mano = 0`) | ADR-0103 | No | `db.ts:610`: solo `UPDATE medios SET spot_id = NULL` |
| ADR-0005 (react-native-maps) | ADR-0010 | No | `grep -rn "react-native-maps" src package.json app.json`: nada |
| ADR-0004 (copias en `Paths.document/fotos`) | ADR-0006 | No | `grep -rn "Paths.document" src`: solo `externos.ts:168` (la carpeta `externos/` de ADR-0061) |
| ADR-0062 (aviso de OSM en el mapa principal) | ADR-0079 | `AvisoOsm` sigue en el mapa de crear y editar, que 0079 no sustituye | `editar.tsx:34` y `:402` |
| ADR-0002 (Expo Go) | ADR-0008 | No | `package.json:13` (`expo-dev-client`) |

### 8.5 Decisiones técnicas sin ADR

| Decisión | Dónde | Tipo | ADR que debería existir |
| --- | --- | --- | --- |
| Estado global de módulo: `let`, `useSyncExternalStore` y `globalThis` | 13 `let` de módulo; `Localizadores.tsx:57-77`; `SeguimientoGps.tsx:17`; `textos/index.ts:24` (solo P23) | Convención | «Estado global de la app» (un patrón, COD-012) |
| Cómo se muestran los errores al usuario | `errores.ts:1-3`; 45 llamadas a `mensaje(e)` | Convención | «Errores para el usuario» (con `textos()`, COD-008) |
| Tipos GeoJSON | `package.json:39` (`@types/geojson`) | Librería | Un ADR de las capas del mapa, o ampliar ADR-0010 |
| Montaje de vídeos con ffmpeg | `scripts/video/montar.mjs` (642 líneas) | Compilación (herramienta) | «Herramientas de vídeo», con la dependencia de ffmpeg |
| **Nueva:** panel de estado del proyecto con servidor HTTP local | `dashboard/` (5 ficheros, 800 líneas; `servidor.mjs` en `127.0.0.1:4173` con `spawnSync`); commits `1f0d0f5`, `59d1f7a` y `ca4c8db` | Compilación (herramienta) | «Panel de estado del proyecto»: qué sirve, en qué dirección escucha y qué ejecuta |
| **Nueva:** desactivar reglas del lint para todo un fichero | `src/app/index.tsx:1-6` (lo justifica P7) | Convención | Ampliar ADR-0021: cuándo y cómo se desactiva una regla |
| ~~La cámara del sistema con `expo-image-picker`~~ | Quitada en `ae5e0de`; ADR-0113 lo decide | — | Ya no hace falta |

No cuentan: las dependencias que exige otra (las de `expo-router`) y las de la plantilla de Expo. Las cinco dependencias nuevas del rango tienen su ADR: `expo-camera` (0113), `expo-image-manipulator`, `expo-print` y `expo-sharing` (0114), `expo-sensors` (0151); también el plugin `withCamaraSinEscaneres` y el parche de expo-camera (0113) y el `ACTIVITY_RECOGNITION` bloqueado (0151).

### 8.6 ADR nuevos desde la revisión anterior

Los 46 del rango (`git log d7dfa9f..HEAD --diff-filter=A --name-only --format= -- docs/adr`).

| ADR | Tipo | Parte técnica | Comprobado en el código |
| --- | --- | --- | --- |
| ADR-0106 | Producto | Ninguna nueva (`idDespejado` ya existía) | — |
| ADR-0107 | Mixto | `trazadoSinSenal`, BD v13, cálculo diferido con `AJUSTE_TRAMOS_SIN_SENAL` | Sí: `db.ts:150`, `:280`; `diario.ts:447`. Sin prueba de la migración (COD-007) |
| ADR-0108 | Mixto | Rehacer la notificación al cambiar de idioma | Sí: `EnMarcha.tsx:212-226` |
| ADR-0109 | Mixto | PNG `tu-posicion` | Sí: `tema.ts:51` |
| ADR-0110 | Producto | Ninguna nueva (navegación con `irAlMapa`) | — |
| ADR-0111 | Producto | Ninguna nueva | — |
| ADR-0112 | Producto | Ninguna nueva | — |
| ADR-0113 | Mixto | expo-camera, parche, `buildFromSource`, plugin sin escáneres, `guardarCaptura`; la SpotCam sin base de datos | En parte: la SpotCam toca SQLite (ARQ-004) |
| ADR-0114 | Mixto | Dominio, caso de uso y adaptador del PDF; tres dependencias | Sí: `pdfRuta.ts`, `rutaEnPdf.ts`, `pdf.ts`; el caso de uso importa los adaptadores (ARQ-001) |
| ADR-0115 | Mixto | `numVideos` | Sí: `db.ts:78`, `:408` |
| ADR-0116 | Mixto | `iconosPdf.ts` generado | Sí: `package.json:56` |
| ADR-0117 | Mixto | `crearPdfDeSpot`, `bordeDeZona` | Sí: `rutaEnPdf.ts:156`; `pdfRuta.ts:249` |
| ADR-0118 | Mixto | Miniaturas cuadradas | Sí: `pdfRuta.ts:64`, `:75` |
| ADR-0119 | Convención | PRD por funciones y su prueba | Sí: `tests/prd.test.ts` |
| ADR-0120 | Convención | Skill y agente de seguridad | Sí: `.claude/skills/revision-seguridad/` |
| ADR-0121 | Convención | Ramas por desarrollo (la parte vigente) | Sí |
| ADR-0122 | Convención | Borrar la rama tras el merge | Sí |
| ADR-0123 | Convención | Ramas solo en local, merge `--no-ff` | En parte: 3 commits del `dashboard/` directos en `develop` (ARQ-014) |
| ADR-0124 | Mixto | Tutorial propio, dominio y capa | Sí; su coste en COD-029 |
| ADR-0125 | Mixto | `bordePanelMapa` | Sí: `aspecto.ts:21` |
| ADR-0126 | Convención | Una rama por desarrollo | Sí |
| ADR-0127 | Producto | Ninguna nueva (los colores, en `Colores`: `aspecto.ts:119`) | — |
| ADR-0128 | Producto | Ninguna nueva | — |
| ADR-0129 | Producto | Ninguna nueva (`rojoDespejada` en `aspecto.ts:121`) | — |
| ADR-0130 | Producto | Ninguna nueva | — |
| ADR-0131 | Convención | Borrar la rama antigua en local | Sí |
| ADR-0132 | Mixto | Salvavidas generado | Sí: `package.json:57` |
| ADR-0133 | Convención | Congelación de ADR, constancia y sin atribución | Sí: `.claude/settings.json:5` |
| ADR-0134 | Producto | Ninguna nueva | — |
| ADR-0135 | Mixto | `RejillaTipos`, colores del formulario | Sí: `aspecto.ts:79-80` |
| ADR-0136 | Mixto | Dos tipos de ruta y su velocidad | Sí: `asignacion.ts:21-24`; `sigueme.ts:175`; probados |
| ADR-0137 | Mixto | `compassPosition` | Sí: `index.tsx:2744` |
| ADR-0138 | Producto | Ninguna nueva | — |
| ADR-0139 | Producto | Ninguna nueva | — |
| ADR-0140 | Mixto | `empezarAqui`, `primerPasoEn` | Sí: `tutorial.ts`; `tests/tutorial.test.ts` |
| ADR-0141 | Mixto | Dos ajustes nuevos | Sí: `avisosMarcha.ts:24-26` |
| ADR-0142 | Mixto | `BocadilloCamara` en un `Marker` | Sí |
| ADR-0143 | Arquitectura | `chinchetas.ts` en el dominio con su prueba; el mapa usa esas funciones; vigilante | En parte (ARQ-016) |
| ADR-0144 | Producto | Ninguna nueva; «ficha» pasa a nombrar la pantalla `[id].tsx` (COD-019) | — |
| ADR-0145 | Mixto | Sin `primerasFotosDeRutas` ni `nombres-rutas` | Sí |
| ADR-0146 | Mixto | `fotoMasCercanaASuPunto` | Sí: `chinchetas.ts:82` |
| ADR-0147 | Mixto | `fotoAlLado` | Sí: `recorrido.ts:56` |
| ADR-0148 | Mixto | `ORDEN_PARTES` con la travesía | Sí: `tutorial.ts:198` |
| ADR-0149 | Mixto | `fueraDeSuRadio` | Sí: `asignacion.ts:79`, con prueba |
| ADR-0150 | Convención | Skill `cerrar-rama` | Sí |
| ADR-0151 | Mixto | `visor.ts`, `expo-sensors`, `textureView`, permiso bloqueado | Sí: `Visor.tsx:17`, `:723`; `app.json:23`; `tests/visor.test.ts` |

### 8.7 ADR de producto pendientes de comprobar en el móvil

No se verifican aquí (es comportamiento): se listan para que no se pierdan. Salen de la columna «Estado» del índice (`grep -E "^\| \[0[0-9]{3}\]" docs/adr/README.md | grep -iE "sin comprobar|sin probar|pendiente"`), de la cabecera de cada fichero y de sus consecuencias. Varios son Mixtos; aquí solo cuenta su parte de producto.

| ADR | Qué falta comprobar |
| --- | --- |
| ADR-0054, ADR-0057, ADR-0068 | La interfaz de Cerca, el modo travesía y el contraste en los temas oscuros (de la n.º 2, por su texto) |
| ADR-0070 | Comprobación visual y medición completa |
| ADR-0077 | Buscar una dirección |
| ADR-0079, ADR-0080 | La franja de créditos y la pestaña Guardados (solo en el emulador) |
| ADR-0081 | Los 7 idiomas |
| ADR-0082, ADR-0083, ADR-0084, ADR-0087 | «Sígueme» con la pantalla apagada, los niveles, todas las posiciones y la línea sin temblor |
| ADR-0085 | Localizadores con un servidor Traccar real |
| ADR-0086, ADR-0088, ADR-0089, ADR-0090, ADR-0091, ADR-0092, ADR-0093, ADR-0094 | Botones en fila, línea, Ajustes, colores, Editar, desplegable, modo claro u oscuro, tarjetas |
| ADR-0096, ADR-0098, ADR-0099, ADR-0100, ADR-0101, ADR-0102, ADR-0103 | Sin botón de Vídeo, logo, notificación repuesta, mapa despejado, guardado de Cerca, refresco y fotos de un spot borrado |
| ADR-0106 | Sin la pista con algo elegido |
| ADR-0107 | El aviso «Sin señal GPS» (hace falta perder la señal grabando) |
| ADR-0108 | La notificación al cambiar de idioma |
| ADR-0111 | Mantener pulsado para crear |
| ADR-0113 | La SpotCam entera |
| ADR-0115 | Fotos y vídeos por separado |
| ADR-0124, ADR-0127, ADR-0128, ADR-0129, ADR-0130 | El tutorial y la pantalla despejada (según sus consecuencias) |
| ADR-0132, ADR-0134 | El solape de botones en el OPPO a media altura |
| ADR-0135, ADR-0136, ADR-0137, ADR-0138, ADR-0139, ADR-0140, ADR-0141, ADR-0142, ADR-0143, ADR-0144, ADR-0145, ADR-0146 | «Sin comprobar en el móvil» en su estado |

## 9. Puntos sensibles y de compromiso

- **Puntos sensibles:**
  - `src/db.ts`: 50 funciones exportadas, 27 importadores (21 de UI), 15 commits, versión 13 del esquema. Un cambio de esquema o de motor se propaga a casos de uso y UI; de él dependen la copia de seguridad (T28) y la publicación.
  - `src/diario.ts`: captura, marcha, «Sígueme», reasignación por GPS, tramos sin señal y ubicación; fan-in 13 y fan-out 9; único camino de la tarea sin pantalla (`tareas.ts:5`).
  - `src/app/index.tsx`: fan-out 46, 31 commits (16 de los 21 del rango), el lint de React apagado; SpotCam, tutorial, chinchetas, pantalla despejada y visor entraron aquí.
  - `src/componentes/Tutorial.tsx` y `src/tutorial.ts`: cualquier botón del mapa los arrastra (COD-029).
  - `src/tema.ts`: fan-in 35, incluida la tarea sin pantalla y un caso de uso; 165 imágenes registradas.
  - `docs/adr/README.md`: el índice es fuente de verdad y se ha quedado atrás en 10 ADR, con una fila rota (ARQ-014).
- **Puntos de compromiso:**
  - **Puertos implícitos** (ADR-0011): menos código ahora, a cambio de que la SpotCam, la copia de seguridad y cualquier prueba de los casos de uso exijan un refactor previo. Con la cámara propia dentro, el compromiso ya no tiene ADR que lo cubra.
  - **SpotCam como componente** (ADR-0113): se hizo rápido y funciona sin capa nueva, a costa de que su fase 2 o un cambio de librería reescriban un componente de 520 líneas.
  - **Tutorial con `ref` y `avisar` en cada botón** (ADR-0124): coach marks propios sin librería, a costa de acoplar cada pantalla al tutorial (62 referencias en el mapa).
  - **Formato de los proveedores en el dominio** (ADR-0054, ADR-0085, ARQ-010): se prueba con Node sin móvil, a costa de acoplar el dominio a Overpass, Mapillary y Traccar.
  - **Reglas en SQL** (visitas y portada en `db.ts`): rendimiento con galerías grandes, a costa de duplicar las reglas del dominio (COD-010).
  - **Mapa como pantalla única** (ADR-0067 y H2): una experiencia coherente, a costa de un monolito de UI (COD-002) y de conservar ramas de una ficha que no se abre (COD-026).
  - **Chinchetas generadas** (ADR-0104, ADR-0136): 144 PNG en vez de dibujar el icono, a costa de registrar 165 imágenes en MapLibre y de regenerarlas con cada tipo nuevo.

## 10. Orden de mejora

1. **ARQ-011** — **Objetivo:** `no-restricted-imports` en `eslint.config.js`, en `error` para el dominio y en `warn` para lo que ya incumple; y quitar la directiva de fichero de `index.tsx` (COD-027). **Por qué primero:** es barato, no cambia la app y congela la erosión: en 11 días los prohibidos pasaron de 67 a 77.
2. **ARQ-004 y ARQ-001** — **Objetivo:** el ADR que formaliza los puertos (la condición de ADR-0011 ya se cumplió), `ubicacion.ts` y un adaptador de cámara para la SpotCam, y casos de uso que reciben sus dependencias. **Por qué primero:** es el núcleo (veredicto ROTA) y la deuda ya no está justificada.
3. **ARQ-003** — **Objetivo:** las entidades al dominio (`src/spots.ts`). **Por qué primero:** `tsc` guía el cambio; la publicación y los módulos del dominio que inventan sus tipos lo necesitan.
4. **ARQ-002** — **Objetivo:** casos de uso de lectura y de ajustes para quitar `db`, `traccar`, `seguimiento`, `notificaciones` y `expo-sqlite` de 26 ficheros de UI. **Por qué primero:** baja el fan-in de `db.ts` (ARQ-007) y prepara T28 y la publicación.
5. **ARQ-009, ARQ-014 y ARQ-016** — **Objetivo:** un ADR que sustituya en parte a ADR-0011; el PRD «Regla de dependencias» y el sitio de la SpotCam; `CLAUDE.md` «Capas» y el índice de ADR al día (ADR-0013, las 10 filas, la de 0145); `centros` desde `chinchetasDelMapa`. **Por qué primero:** sin eso, cada agente y cada revisión parten de una arquitectura y unas decisiones que no existen.

## 11. Sin verificar

- **`android/` en la copia local:** no está versionado, así que no se puede comprobar que no se haya editado a mano en disco. **Cómo comprobarlo:** en una copia aparte, `npx expo prebuild --clean` y un `diff` contra `android/` (prohibido en esta revisión).
- **Clasificación «solo tipo»:** por la forma de la cláusula del import (`import type` o todos los nombres con `type`), sin el compilador.
- **`src/marcadoresSpot.ts` e `src/iconosPdf.ts` iguales a la salida de sus generadores:** no se ejecutaron (escriben ficheros). **Cómo comprobarlo:** ejecutarlos en una copia y hacer `git diff`.
- **Coste de cargar `tema.ts` (165 imágenes) en la tarea sin pantalla y en el caso de uso del PDF:** sin medir. **Cómo comprobarlo:** perfilar el arranque de la tarea y la memoria del mapa en una versión release.
- **Las consecuencias de 8.3 que dependen del móvil** (rendimiento de ADR-0031, ADR-0102 y el tamaño del PDF de ADR-0114): sin medir.
- **El contenido de `docs/seguridad/owasp/`** (ADR-0055 y ADR-0120): solo se comprobó la fecha de la última revisión completa, no que los hallazgos estén al día.
- **Si `navegacionMapa.ts` y `errores.ts` deberían ir a componentes o a adaptadores de entrada, y si la SpotCam debería ser adaptador de salida (PRD) o de entrada (ADR-0113):** decisión de capas que queda para el usuario.
- **Clasificación de los 12 ADR nuevos de Producto:** se miraron sus identificadores de código (`grep -o '\`[^\`]*\`'`); todos son detalles de la interfaz ya cubiertos por otros ADR, pero no se leyó cada uno entero.

## 12. Comandos ejecutados

| Comando | Resultado |
| --- | --- |
| `date +%F` · `git rev-parse --short HEAD` · `git branch --show-current` · `git status --short \| wc -l` | 2026-12-03 · `f35fec3` · `develop` · 1 (`M docs/prompts.md`) |
| `git log --oneline d7dfa9f..HEAD \| wc -l` · `… --no-merges \| wc -l` | 72 · 53 |
| `git diff --stat d7dfa9f..HEAD -- src tests` · `git diff --name-status d7dfa9f..HEAD -- src \| awk '{print $1}' \| sort \| uniq -c` | 61 ficheros, +10.550/−855 · 15 `A` y 37 `M` en `src/`, 0 borrados |
| `git log --merges --format=%s d7dfa9f..HEAD` | 19 merges: 9 `feat/…`, 5 `docs/…`, 3 `fix/…`, 1 `chore/…` y 1 pull request (`9e932ad`, 2026-11-27, la rama de ADR-0121, cuando aún se decidía así; ADR-0123 lo cambió después) |
| `git log d7dfa9f..HEAD --name-only --format= -- docs/adr \| sort -u` | 46 ADR nuevos (0106-0151), 19 antiguos con su línea de estado cambiada y `README.md` |
| `git log --first-parent --format="%h %ad %s" --date=short d7dfa9f..HEAD -- dashboard` | `ca4c8db`, `59d1f7a`, `1f0d0f5` (2026-11-27), directos en `develop` |
| `node grafo.js matriz` | 631 imports; la matriz de 4.1; 77 prohibidos (18 de tipo); UI con prohibidos 26 de 49; ficheros por capa DOM 20, UC 5, AD 8, UI 49, sin capa 13 (con `index.ts` y `marcadoresSpot.ts`) |
| `node grafo.js ciclos` | `todos SCC>1: 0` · `solo valor SCC>1: 0` |
| `node grafo.js fan` | Fan-in: `tema.ts` 35, `Aspecto.tsx` 34, `asignacion.ts` 28, `db.ts` 27 (I = 0,18), `textos/index.ts` 26, `Idioma.tsx` 26, `cerca.ts` 15, `diario.ts` 13 |
| `node grafo.js aristas UC AD` · `UC NAT` · `AD AD` · `UI UC` · `prohibidos` · `nat` · `scresumen` | Los imports de R3, R4, R5 y ARQ-013; UI → `expo-sqlite` 21, `expo-media-library` 3, `expo-location` 2; hacia sin capa UI 70, UC 4, AD 4 |
| `grep -nE "^export (type\|interface\|class\|enum) " src/db.ts src/galeria.ts` | 12 tipos de entidad en `db.ts` y 2 en `galeria.ts` |
| `grep -rnE "Port\b\|interface " src --include=*.ts --include=*.tsx \| grep -v textos/` | Nada |
| `grep -rlnE "from 'expo-(camera\|location)'" src` | `src/app/index.tsx`, `src/componentes/SpotCam.tsx`, `src/diario.ts`, `src/seguimiento.ts` |
| `node ast.js textos` | Solo nombres propios, «m», «A» del flash y dos errores de desarrollo |
| `grep -rnE "['\"\`]#[0-9a-fA-F]{3,8}['\"\`]\|rgba?\(" src/app src/componentes \| wc -l` | 87 |
| `git ls-files android \| wc -l` · `grep -n android .gitignore` · `git log --oneline -- android` · `grep -n "./plugins" app.json` | 0 · `41:/android` · nada · `app.json:57`, `:70`, `:71` |
| `git log --oneline -- <fichero> \| wc -l` · `git log --oneline \| wc -l` | `index.tsx` 31, `db.ts` 15, `tema.ts` 13, `diario.ts` 13 · 119 |
| `node estados.js` (cabecera de cada `docs/adr/NNNN-*.md`) | 151 ADR; 93 aceptados, 48 sustituidos en parte, 10 sustituidos |
| `for n in 0036 0044 0054 0060 0062 0063 0066 0067 0070 0082; do grep -E "^\| \[$n\]" docs/adr/README.md; done` | Sin las sustituciones parciales de sus ficheros |
| `grep -n "0145-la-chincheta\|^ombres-rutas" docs/adr/README.md` | Líneas 164 y 165: la fila partida |
| `grep -n "main\|Mis spots" docs/adr/0013-expo-router.md` · `sed -n 4p package.json` | `"main": "expo-router/entry"`, `/`: Mis spots · `"main": "index.ts"` |
| `grep -rl "geojson" docs/adr` · `grep -rl "montar.mjs\|scripts/video" docs/adr` · `grep -rl "dashboard" docs/adr CLAUDE.md` · `grep -rln globalThis docs/adr docs/problemas-resueltos` | nada · nada · nada · solo P23 |
| `grep -rl "expo-sensors\|ACTIVITY_RECOGNITION" docs/adr` · `grep -rl "expo-print\|expo-sharing\|expo-image-manipulator" docs/adr` | 0151 · 0114 y 0117 |
| `grep -rn "chinchetasDelMapa\|spotsQueSeVen\|fotosQueSeVen" src tests` | La pantalla no usa `chinchetasDelMapa` |
| `grep -niE "pendiente\|cuando (se\|haya\|entre)\|habrá que\|más adelante\|falta" docs/adr/<n>-*.md` (0107, 0113, 0114, 0117, 0119, 0121, 0124, 0132, 0134, 0137, 0143, 0151) | Las consecuencias de 8.3 |
| `cat eslint.config.js` · `git log d7dfa9f..HEAD -- eslint.config.js` | Solo `expoConfig` e `ignores` · sin cambios |
| `npx tsc --noEmit` · `npm test` · `CI=1 npx expo lint` · `npx eslint --no-inline-config src` | Sin errores · 360 pasan y 0 fallan · 0 errores y 0 avisos · 16 errores y 7 avisos |

Script del grafo (`grafo.js`, ejecutado con `node grafo.js <modo>` desde la raíz del repositorio). Es el de la n.º 2 con las capas nuevas (6 de dominio, 1 caso de uso y 1 adaptador) y los modos `fanout`, `scresumen`, `lib` y `nat` añadidos:

```js
const fs = require('fs'), path = require('path');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]));
const files = [...walk('src').filter((f) => /\.(ts|tsx)$/.test(f)), 'index.ts'];
const DOM = ['asignacion', 'paleta', 'periodos', 'marcha', 'recorrido', 'cerca', 'encuadre', 'chinchetas', 'direcciones', 'parametrosMapa', 'idioma', 'sigueme', 'localizadores', 'aspecto', 'iconosDeTipo', 'pdfRuta', 'logoDaspot', 'iconosPdf', 'tutorial', 'visor'].map((n) => `src/${n}.ts`);
const UC = ['diario', 'importar', 'alrededor', 'rutaEnPdf', 'pruebas'].map((n) => `src/${n}.ts`);
const AD = ['db', 'galeria', 'notificaciones', 'externos', 'seguimiento', 'tareas', 'traccar', 'pdf'].map((n) => `src/${n}.ts`);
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
  console.log('UI->AD', ui.filter((e) => e.a === 'AD').length, '(t' + ui.filter((e) => e.a === 'AD' && e.tipo).length + ')', 'UI->NAT prohibidas', ui.filter((e) => /^(expo-sqlite|expo-media-library|expo-location)$/.test(e.spec)).length, '(t' + ui.filter((e) => e.tipo && /^(expo-sqlite|expo-media-library|expo-location)$/.test(e.spec)).length + ')');
  console.log('ficheros UI con prohibidos', new Set(E.filter(prohibido).filter((e) => e.de === 'UI').map((e) => e.f)).size, 'de', files.filter((f) => capa(f) === 'UI').length);
  console.log('ficheros por capa', ['DOM', 'UC', 'AD', 'UI', 'SC'].map((c) => c + '=' + files.filter((f) => capa(f) === c).length).join(' '));
}
if (modo === 'prohibidos') E.filter(prohibido).forEach((e) => console.log(`${e.de}->${e.a} ${e.f}:${e.linea}`, e.spec, e.tipo ? '(tipo)' : ''));
if (modo === 'fan') {
  const fi = {}, fo = {};
  for (const e of E) if (e.spec.startsWith('.')) { (fi[e.destino] = fi[e.destino] || new Set()).add(e.f); (fo[e.f] = fo[e.f] || new Set()).add(e.destino); }
  Object.keys({ ...fi, ...fo }).map((k) => [k, fi[k]?.size || 0, fo[k]?.size || 0, capa(k)]).sort((a, b) => b[1] - a[1]).slice(0, 30).forEach((r) => console.log(r.join('\t'), 'I=' + (r[2] / (r[1] + r[2])).toFixed(2)));
}
if (modo === 'fanout') {
  const fo = {};
  for (const e of E) if (e.spec.startsWith('.')) (fo[e.f] = fo[e.f] || new Set()).add(e.destino);
  Object.entries(fo).map(([k, v]) => [k, v.size]).sort((a, b) => b[1] - a[1]).slice(0, 12).forEach((r) => console.log(r.join('\t')));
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
    console.log(soloValor ? 'solo valor' : 'todos', 'SCC>1:', sccs.length, sccs.map((c) => c.join(' <-> ')).join(' | '));
  }
}
if (modo === 'sc') E.filter((e) => e.a === 'SC').forEach((e) => console.log(e.de, e.f, '->', e.destino));
if (modo === 'scresumen') { const r = {}; E.filter((e) => e.a === 'SC').forEach((e) => { r[e.de] = (r[e.de] || 0) + 1; r[e.de + 't'] = (r[e.de + 't'] || 0) + (e.tipo ? 1 : 0); }); console.log(r); }
if (modo === 'aristas') { const [de, a] = process.argv.slice(3); E.filter((e) => e.de === de && e.a === a).forEach((e) => console.log(`${e.f}:${e.linea}`, e.spec, e.tipo ? '(tipo)' : '')); }
if (modo === 'lib') { const [lib] = process.argv.slice(3); E.filter((e) => e.spec === lib || e.spec.startsWith(lib + '/')).forEach((e) => console.log(e.de, `${e.f}:${e.linea}`, e.spec, e.tipo ? '(tipo)' : '')); }
if (modo === 'nat') { const r = {}; E.filter((e) => e.a === 'NAT').forEach((e) => { const k = e.de + ' ' + e.spec; r[k] = (r[k] || 0) + 1; }); Object.entries(r).sort().forEach(([k, v]) => console.log(v, k)); }
```

Script de los estados de los ADR (`estados.js`): para cada `docs/adr/NNNN-*.md`, lee la línea `Estado:` de las 8 primeras; «Sustituida» si empieza así sin «en parte»; «Sustituida en parte» si la cabecera dice «sustituida en parte» (sin contar «Sustituye en parte»); si no, «Aceptada».


