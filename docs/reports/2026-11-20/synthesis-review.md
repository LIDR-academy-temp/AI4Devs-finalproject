# Síntesis de la revisión n.º 1 — 2026-11-20

<!-- Prólogo de la revisión n.º 1. Lo escribió Claude en la sesión que lanzó al agente adversarial-code-architecture-reviewer, después de contrastar sus dos informes con el código; el agente adversarial-synthesis-verifier, que las escribe desde la n.º 2, aún no existía. Es el punto de entrada para corregir: la tabla «Estado de la corrección» se actualiza con cada arreglo, hasta que la siguiente revisión la sustituya. El resto no se reescribe. -->

| Campo | Valor |
| --- | --- |
| Revisión | n.º 1 |
| Fecha | 2026-11-20 |
| Estado | Sustituida por la [n.º 2](../2026-11-22/synthesis-review.md) |
| Commit | `6e547fb` en `feat/captura-foto-gps` (149 ficheros sin commit, revisados tal como están en disco) |
| Informes | [Código n.º 1](code-review.md) · [Arquitectura n.º 1](architecture-review.md) |
| Anterior | Ninguna (primera revisión) |
| Siguiente | [n.º 2 · 2026-11-22](../2026-11-22/synthesis-review.md) |
| Corrección | 0 de 36 hallazgos corregidos · última actualización 2026-11-20 |

## 1. Veredictos

| Informe | Veredicto | Críticos | Altos | Medios | Bajos | Anterior |
| --- | --- | --- | --- | --- | --- | --- |
| Código | **RECHAZADO** | 1 | 6 | 8 | 8 | — |
| Arquitectura | **ROTA** | 1 | 3 | 7 | 2 | — |

El dominio está limpio: 14 módulos, sin imports de fuera, sin ciclos y con pruebas (217 pasan; `tsc` y lint sin errores). Todo lo demás se ha construido sin la capa de aplicación que pide el PRD. Los casos de uso hablan directamente con Expo, y las pantallas hablan directamente con SQLite. De ahí sale la mayoría de los hallazgos de los dos informes: el componente gigante, las entidades en `db.ts`, la falta de pruebas fuera del dominio y la documentación que describe otra arquitectura.

Reglas de arquitectura: cumplen 5 de 14 (R1, R2, R9, R11 y R13). Hay 67 imports prohibidos, 14 de ellos solo de tipo.

## 2. Lo que se pidió verificar

| Afirmación | Fuente | Resultado | Evidencia |
| --- | --- | --- | --- |
| «La aplicación solo importa el dominio» | `docs/prd.md:237` | **Falsa** | Los casos de uso hacen 17 imports prohibidos (10 a adaptadores y 7 a librerías del móvil). `src/diario.ts:2-5` importa `expo-image-picker`, `expo-location`, `expo-sqlite` y `react-native` |
| «Los puertos son implícitos: las funciones de cada módulo» | ADR-0011 «Decisión» | **En parte** | Vale para `db`, `galeria`, `notificaciones` y `traccar`. La cámara y la ubicación no tienen módulo propio: están dentro de `diario.ts` y de `index.tsx`. No hay ningún puerto en el código (0 de los 10 que nombra el PRD) |

## 3. Contraste con el código

Lo que comprobó Claude por su cuenta, con sus propios comandos.

| Dato del informe | Comprobación | Resultado |
| --- | --- | --- |
| `diario.ts:2-5` importa cámara, GPS, SQLite y `react-native` (COD-001, ARQ-001) | Lectura de `src/diario.ts:1-61` | Confirmado |
| 21 funciones de `diario.ts` reciben `SQLiteDatabase` | `grep -cE "db: SQLiteDatabase" src/diario.ts` → 21 | Confirmado |
| 17 imports prohibidos en los casos de uso (R3) | `grep` de adaptadores, `expo-*` y `react-native` en `diario`, `importar`, `alrededor` y `tareas` → 17 | Confirmado |
| 22 ficheros de UI con imports prohibidos (ARQ-002) | `grep` de `db`, `galeria`, `externos`, `seguimiento`, `traccar`, `notificaciones`, `expo-sqlite`, `expo-media-library` y `expo-location` en `src/app` y `src/componentes` → 22 | Confirmado. El total de ficheros de UI es 38 para el agente y 42 con los `.ts` de `src/componentes/` |
| Entidades en `db.ts` (COD-004, ARQ-003) | `grep "^export type (Spot\|Recorrido\|Medio)"` → `db.ts:15`, `:49`, `:90` | Confirmado |
| `PantallaMapa` empieza en `index.tsx:296` y tiene unos 36 `useState` (COD-002) | `grep` → `index.tsx:296`; 37 `useState` en todo el fichero | Confirmado |
| Casos de uso y adaptadores sin pruebas (COD-007) | `tests/` solo importa módulos del dominio | Confirmado |
| 217 pruebas pasan | `npm test` → 217 pasan, 0 fallan | Confirmado |
| Colores fijos en 15 ficheros, 69 apariciones (COD-009, ARQ-008) | `grep` de `'#…'` y `rgb(a)(…)` → 55 apariciones en 15 ficheros | Discrepa el recuento (55 frente a 69), por el patrón de búsqueda; los 15 ficheros coinciden |
| `IconoRuta.tsx:18` acepta `'toString'` | Lectura: `tipo && tipo in ICONOS_RUTA` | Confirmado |
| `borrarFicheros(uris)` sin `await` | `diario.ts:190` y `:479` | Confirmado que no hay `await`; no he comprobado si se trata el error dentro |
| Migrar desde una versión menor que 4 borra tablas | `db.ts:279-281`: `DROP TABLE` de `medios`, `spots` y `ajustes` | Confirmado. El comentario dice que es a propósito: hasta la versión 3, los spots se calculaban solos |
| `tareas.ts` abre la base de datos en cada lote | `src/tareas.ts:10` | Confirmado. El comentario dice que expo-sqlite reutiliza la conexión por su nombre; sin comprobar |
| El resto de hallazgos | — | Sin contrastar uno a uno: se dan por buenos con la evidencia de sus informes |

## 4. Lo más grave

1. **COD-001 / ARQ-001 (crítico):** el caso de uso central, `src/diario.ts`, llama directamente a la cámara, al GPS y al sistema, y sus 21 funciones reciben `SQLiteDatabase`. Bloquea la cámara propia de la fase 2 e impide probar los casos de uso sin el móvil.
2. **ARQ-002 / COD-003 / COD-006 (alto):** 22 ficheros de UI usan adaptadores de salida y `expo-sqlite` directamente, con 47 imports prohibidos. La UI importa más adaptadores (26) que casos de uso (16), y los spots se leen y se guardan en dos sitios que hay que sincronizar a mano.
3. **COD-004 / ARQ-003 (alto):** las entidades viven en `db.ts:15-141`, y el tipo `Spot` admite estados imposibles, como una ruta con categoría o un spot con `actividad: 'barco'`.
4. **COD-002 (alto):** `PantallaMapa` (`src/app/index.tsx:296-3038`) es un solo componente de unas 2.740 líneas, con 36 `useState`, 11 `useEffect` y 15 `useRef`.
5. **COD-007 (alto):** ningún caso de uso (0 de 4) ni adaptador (0 de 7) tiene pruebas, y no hay adaptadores falsos, aunque el PRD (`docs/prd.md:236`) dice que se prueba con ellos.

## 5. Cambios desde la revisión anterior

Nada (primera revisión: es la línea base).

## 6. Plan de corrección

Junta el «Orden de mejora» de los dos informes en un solo orden. Cada etapa deja la app funcionando y las pruebas en verde.

| Etapa | Objetivo | Hallazgos | Por qué en este orden |
| --- | --- | --- | --- |
| 0 · Decidir | Que el usuario decida la arquitectura que manda: mantener la hexagonal del PRD y corregir el código, o rebajar el PRD a lo que hay. Después, ADR nuevo que sustituya en parte a ADR-0011, y PRD y `CLAUDE.md` («Capas») al día | ARQ-009, ARQ-012, ARQ-006 | El PRD manda: sin esta decisión, cada arreglo y cada revisión parten de una arquitectura que no existe |
| 1 · Congelar la erosión | `no-restricted-imports` en `eslint.config.js`: `error` para el dominio y `warn` para lo que ya incumple | ARQ-011 | Barato, no cambia la app y hace que los imports prohibidos solo puedan bajar |
| 2 · Núcleo | Módulos `camara.ts` y `ubicacion.ts` (y el geocodificador), y casos de uso que reciben sus dependencias en vez de importarlas | COD-001, ARQ-001, ARQ-004 | Es el crítico de los dos informes, prepara la cámara de la fase 2 y desbloquea las pruebas |
| 3 · Pruebas | Pruebas de `diario.ts` e `importar.ts` con un repositorio falso, y de `db.ts` con `node:sqlite` | COD-007 | Con la etapa 2 hecha es barato, y protege las reglas antes de tocar las pantallas (incluido ADR-0103, aún sin commit) |
| 4 · Entidades | Las entidades al dominio (`src/spots.ts`), con `Spot` como unión discriminada | COD-004, ARQ-003, COD-005, COD-018, COD-019 | `tsc` guía el cambio, y COD-005, COD-018 y COD-019 dependen de él |
| 5 · La UI por casos de uso | Casos de uso de lectura y de ajustes; una sola fuente de spots; quitar `db`, `traccar`, `seguimiento`, `notificaciones` y `expo-sqlite` de la UI | ARQ-002, COD-003, COD-006, ARQ-007, COD-016 | Baja el acoplamiento con `db.ts`, quita la causa de P28 y P29, y deja `PantallaMapa` lista para partirla |
| 6 · Partir `PantallaMapa` | Repartir `PantallaMapa` y Editar en hooks y módulos puros probables con Node | COD-002, COD-011, COD-015, COD-017, COD-021 | Con lo anterior hecho, el reparto es mecánico; antes sería arriesgado sin pruebas |
| 7 · Resto | Errores, colores a `Colores`, repeticiones, estado global, `cerca.ts`, `tema.ts`, código de desarrollo y adaptadores que se importan entre sí | COD-008, COD-009, ARQ-008, COD-010, COD-012, COD-013, ARQ-010, COD-014, COD-020, ARQ-013, COD-022, COD-023, ARQ-005 | Localizados y de coste moderado; algunos se resuelven solos con las etapas anteriores |

## 7. Estado de la corrección

Todos los hallazgos de los dos informes. **Esta tabla se actualiza con cada arreglo.**

| ID | Pareja | Gravedad | Título | Etapa | Estado | Commit | ADR |
| --- | --- | --- | --- | --- | --- | --- | --- |
| COD-001 | ARQ-001, ARQ-004 | Crítico | El caso de uso central llama directamente a la cámara, al GPS y al sistema | 2 | Pendiente | | |
| ARQ-001 | COD-001, COD-007 | Crítico | Los casos de uso dependen de adaptadores concretos y de librerías del móvil | 2 | Pendiente | | |
| COD-002 | ARQ-002 | Alto | `PantallaMapa`: un componente de unas 2.740 líneas con 36 estados | 6 | Pendiente | | |
| COD-003 | ARQ-002 | Alto | Casos de uso y acceso a datos dentro de componentes | 5 | Pendiente | | |
| COD-004 | ARQ-003 | Alto | Las entidades viven en `db.ts` y el tipo `Spot` admite estados imposibles | 4 | Pendiente | | |
| COD-005 | COD-004 | Alto | Spot, ruta y Global se distinguen con ramas repartidas por 13 ficheros | 4 | Pendiente | | |
| COD-006 | ARQ-002 | Alto | Los spots se leen y se guardan en dos sitios, sincronizados a mano | 5 | Pendiente | | |
| COD-007 | COD-001, ARQ-001 | Alto | Ningún caso de uso ni adaptador tiene pruebas | 3 | Pendiente | | |
| ARQ-002 | COD-002, COD-003, COD-006 | Alto | Pantallas y componentes usan los adaptadores de salida y `expo-sqlite` directamente | 5 | Pendiente | | |
| ARQ-003 | COD-004 | Alto | Las entidades del modelo de datos están en el adaptador SQLite | 4 | Pendiente | | |
| ARQ-004 | COD-001, ARQ-001 | Alto | `CamaraPort` y `UbicacionPort` no existen ni como módulo | 2 | Pendiente | | |
| COD-008 | — | Medio | Errores tragados y mensajes de error crudos ante el usuario | 7 | Pendiente | | |
| COD-009 | ARQ-008 | Medio | Colores fijos en 15 ficheros de pantallas y componentes | 7 | Pendiente | | |
| COD-010 | COD-011 | Medio | Cálculos y reglas repetidos | 7 | Pendiente | | |
| COD-011 | COD-002, COD-010 | Medio | Lógica pura atrapada en ficheros `.tsx` que no se pueden probar con Node | 6 | Pendiente | | |
| COD-012 | — | Medio | Cuatro mecanismos distintos de estado global | 7 | Pendiente | | |
| COD-013 | ARQ-010 | Medio | `cerca.ts` mezcla la geometría general con el formato de cuatro proveedores | 7 | Pendiente | | |
| COD-014 | ARQ-006, ARQ-007, COD-023 | Medio | `tema.ts` es un cajón de sastre del que dependen 29 ficheros | 7 | Pendiente | | |
| COD-015 | COD-004 | Medio | Editar: 17 estados de formulario y un efecto de carga sin cancelar | 6 | Pendiente | | |
| ARQ-005 | COD-023, ARQ-003 | Medio | Adaptadores que se importan entre sí, y `tareas.ts` mal declarado | 7 | Pendiente | | |
| ARQ-006 | COD-014 | Medio | Once ficheros de `src/` sin capa declarada | 0 | Pendiente | | |
| ARQ-007 | COD-014, ARQ-002 | Medio | Las dependencias apuntan a módulos volátiles | 5 | Pendiente | | |
| ARQ-008 | COD-009 | Medio | Colores fijos fuera de `Colores` | 7 | Pendiente | | |
| ARQ-009 | ARQ-001, ARQ-004, ARQ-006 | Medio | La documentación de arquitectura no describe el código | 0 | Pendiente | | |
| ARQ-010 | COD-013 | Medio | El formato de cinco proveedores externos vive en el dominio | 7 | Pendiente | | |
| ARQ-011 | — | Medio | Ninguna regla de capas está automatizada | 1 | Pendiente | | |
| COD-016 | COD-003 | Bajo | Claves de ajustes repartidas en 7 ficheros, sin registro común | 5 | Pendiente | | |
| COD-017 | — | Bajo | Efectos usados como eventos, con `exhaustive-deps` desactivado | 6 | Pendiente | | |
| COD-018 | COD-004 | Bajo | `as` que esconden comprobaciones posibles | 4 | Pendiente | | |
| COD-019 | COD-004 | Bajo | Nombres que no dicen su intención | 4 | Pendiente | | |
| COD-020 | ARQ-013 | Bajo | Código sin uso y código de desarrollo en producción | 7 | Pendiente | | |
| COD-021 | COD-002 | Bajo | Hooks que lo exponen todo | 6 | Pendiente | | |
| COD-022 | COD-010 | Bajo | El adaptador de la galería deja pasar el tipo de la librería | 7 | Pendiente | | |
| COD-023 | ARQ-005, COD-014 | Bajo | El adaptador de grabación carga el registro de marcadores para un color | 7 | Pendiente | | |
| ARQ-012 | ARQ-009 | Bajo | «Dominio» quiere decir «sin Expo», no «reglas del negocio» | 0 | Pendiente | | |
| ARQ-013 | COD-020 | Bajo | Un caso de uso solo de desarrollo forma parte del grafo de producción | 7 | Pendiente | | |

## 8. Decisiones pendientes del usuario

| Decisión | Opciones | Bloquea |
| --- | --- | --- |
| Qué arquitectura manda | (a) mantener la hexagonal del PRD y corregir el código por etapas; (b) rebajar el PRD y ADR-0011 a capas sin puertos y aceptar lo que hay como deuda | Toda la etapa 0 y, con (b), parte de las etapas 2 y 5 |
| Capa de los ficheros sin capa (`tema.ts`, `navegacionMapa.ts`, `errores.ts`, `marcadoresSpot.ts`…) | Asignarles una de las capas, o crear una capa de «presentación compartida» | ARQ-006, ARQ-012 |
| Mensajes de error que ve el usuario (COD-008) | Qué texto se enseña en cada error: es un texto de la app (H1) | COD-008 |
| Umbrales de las métricas | 400 y 800 líneas por fichero, 10 `useState` y 5 `useEffect` por componente, o los que elija | Las métricas de la siguiente revisión |

## 9. Fuera de alcance

Fallos que vio el agente de paso, para el `adversarial-revisor`.

| Dónde | Qué | Contrastado |
| --- | --- | --- |
| `src/componentes/IconoRuta.tsx:18` | `tipo in ICONOS_RUTA` también es cierto con `'toString'` o `'constructor'`, y entonces pasaría una función como nombre de icono | Sí |
| `src/db.ts:159-161` y `:279-281` | Migrar desde una versión menor que 4 hace `DROP TABLE` de `medios`, `spots` y `ajustes` | Sí; es a propósito según el comentario. Solo afecta a versiones de desarrollo muy antiguas |
| `src/db.ts:587` (sin commit, ADR-0103) | `eliminarSpot` ya no pone `asignado_a_mano = 0`: comprobar que `reasignarPorGps` (`diario.ts:484`) recoloca las fotos como dice el comentario de `db.ts:570-574` | No |
| `src/diario.ts:190` y `:479` | `borrarFicheros(uris)` sin `await` después de borrar en la base de datos | Sí (falta ver si trata el error) |
| `src/tareas.ts:10` | `openDatabaseAsync(NOMBRE_BD)` en cada lote de posiciones de «Sígueme» | Sí (sin comprobar si reutiliza la conexión) |
| `src/errores.ts:1-3` y sus 41 usos | `e.message` crudo podría enseñar detalles internos, como URLs del servidor Traccar o rutas de ficheros | No |
| `src/traccar.ts:138`, `:156` y `:198` | Conversiones del JSON del servidor (protegidas por `Array.isArray`; los campos se validan en `localizadores.ts`) | No |

## 10. Sin verificar

- **`android/` en la copia local:** no está versionado. **Cómo comprobarlo:** en una copia aparte, `npx expo prebuild --clean` y un `diff` contra `android/`.
- **Imports «solo de tipo»:** clasificados por la forma del import, sin el compilador.
- **10 ficheros con `Pressable` sin `bordeBotonDe`** (`acerca.tsx`, `licencias.tsx`, `AvisoOsm.tsx`, `CabeceraPantalla.tsx`, `FiltroFechas.tsx`, `FranjaCreditos.tsx`, `LineaTemporal.tsx`, `PanelMapa.tsx`, `PermisoGaleria.tsx` y `SelectorGaleria.tsx`): falta ver si son botones o filas y miniaturas. **Cómo comprobarlo:** revisar cada `<Pressable` a mano.
- **`useCallback` y `useMemo` de adorno:** sin medir. **Cómo comprobarlo:** React DevTools en una versión de producción (P17).
- **Coste de las 3 lecturas de `listarSpots` tras una captura** (COD-006) y **coste de cargar `tema.ts` en la tarea sin pantalla:** sin medir en el móvil.
- **Textos fijos (R11):** se buscaron en JSX, en las props de texto, en `Alert.alert` y en `new Error`; los textos montados con plantillas en otros sitios no se revisaron uno a uno.
- **Hallazgos sin contrastar por Claude:** todos los que no están en la sección 3.


