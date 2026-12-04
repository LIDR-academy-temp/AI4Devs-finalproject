# Revisión de arquitectura n.º <N> — <AAAA-MM-DD>

<!-- Plantilla del agente adversarial-code-architecture-reviewer. Se copia a docs/reports/<carpeta>/architecture-review.md y se rellena; <carpeta> es la fecha de la revisión (AAAA-MM-DD, con -2, -3… si hay otra el mismo día). Una vez escrito no se reescribe: de él solo cambian después «Estado» y «Siguiente», como en los ADR. No se quita ninguna sección: si no hay nada, «Nada». -->

| Campo | Valor |
| --- | --- |
| Revisión | n.º <N> |
| Fecha | <AAAA-MM-DD> |
| Estado | Vigente · o · Sustituida por la [n.º <N+1>](../<carpeta siguiente>/architecture-review.md) |
| Commit | `<hash corto>` en `<rama>` (<n> ficheros sin commit) |
| Anterior | [n.º <N-1> · <fecha>](../<carpeta anterior>/architecture-review.md) · o · Ninguna (primera revisión) |
| Siguiente | Ninguna todavía · o · [n.º <N+1> · <fecha>](../<carpeta siguiente>/architecture-review.md) |
| Pareja | [Código n.º <N>](code-review.md) |
| Síntesis | [Síntesis n.º <N>](synthesis-review.md): prólogo y estado de la corrección |
| Veredicto | **ROTA** · **EROSIONADA** · **CONSERVADA** (anterior: <veredicto>) |
| Reglas | <n> de 16 cumplen (anterior: <n>); incumplen: R<n>, R<n>… |
| ADR | <n> técnicos vigentes: <n> cumplen, <n> en parte, <n> no cumplen; <n> consecuencias que tocan y no se han hecho; <n> decisiones sin ADR |
| Imports prohibidos | <n> (anterior: <n>) |
| Hallazgos | <n> críticos, <n> altos, <n> medios, <n> bajos |
| Desde la anterior | <n> corregidos, <n> siguen, <n> empeoran, <n> nuevos, <n> pasan a deuda aceptada |

## 1. Resumen

Tres a cinco frases: si la arquitectura declarada se conserva, dónde se rompe y hacia dónde va respecto a la revisión anterior.

## 2. Cambios desde la revisión anterior

En la primera revisión, «Nada».

- **Rango revisado:** `<commit anterior>..<commit actual>` (<n> commits, <n> ficheros de `src/` cambiados, <n> nuevos, <n> borrados).
- **Corregido:** hallazgos de la anterior que ya no están, con su commit (detalle en la sección 7).
- **Reglas que cambian de estado:** p. ej. «R4: Incumple (12 imports) → Incumple (8 imports)».
- **Estructura:** ficheros nuevos, movidos o sin capa; capas o puertos que aparecen o desaparecen; ADR de arquitectura nuevos o sustituidos.
- **Nuevo:** hallazgos que aparecen en esta revisión y el cambio que los trajo, si se sabe.

## 3. Arquitectura declarada

Lo que dicen `docs/prd.md` («Arquitectura»), ADR-0011 y `CLAUDE.md` («Capas»). Si se contradicen entre sí, es un hallazgo (R14).

| Capa | Ficheros declarados | Puede importar | No puede importar |
| --- | --- | --- | --- |
| Dominio | | Solo dominio (con `.ts`) | Todo lo demás |
| Casos de uso | | Dominio y puertos | `expo-*`, `react-native`, adaptadores |
| Puertos | | Dominio | Adaptadores |
| Adaptadores de salida | | Dominio, puertos, su librería | Otros adaptadores, pantallas |
| Adaptadores de entrada (pantallas y componentes) | | Casos de uso, dominio | Adaptadores de salida, `expo-sqlite`… |

## 4. Arquitectura real

### 4.1 Matriz de dependencias (capa → capa)

Número de imports de cada capa (fila) a cada capa (columna), con el valor anterior entre paréntesis. Los prohibidos, en **negrita**.

| De \ A | Dominio | Casos de uso | Puertos | Adaptadores | Pantallas y componentes | Librerías nativas |
| --- | --- | --- | --- | --- | --- | --- |
| Dominio | | | | | | |
| Casos de uso | | | | | | |
| Adaptadores | | | | | | |
| Pantallas y componentes | | | | | | |
| Sin capa | | | | | | |

### 4.2 Diagrama

```mermaid
flowchart LR
    %% Las flechas prohibidas en rojo: linkStyle <n> stroke:#d33
```

### 4.3 Ficheros sin capa

| Fichero | Qué hace | Capa que le corresponde | Desde |
| --- | --- | --- | --- |

## 5. Reglas de arquitectura

| ID | Regla | Comando | Resultado | Estado | Anterior |
| --- | --- | --- | --- | --- | --- |
| R1 | El dominio no importa nada de fuera | | | Cumple · Incumple | |
| R2 | Dominio con extensión `.ts` | | | | |
| R3 | Casos de uso solo dominio y puertos | | | | |
| R4 | Pantallas sin adaptadores de salida | | | | |
| R5 | Adaptadores sin importarse entre sí | | | | |
| R6 | Entidades en el dominio | | | | |
| R7 | Puertos del PRD en el código | | | | |
| R8 | Ningún fichero sin capa | | | | |
| R9 | Sin dependencias circulares | | | | |
| R10 | Dependencias hacia lo estable | | | | |
| R11 | Textos solo en `src/textos/` | | | | |
| R12 | Colores solo de `Colores` | | | | |
| R13 | `android/` sin editar a mano | | | | |
| R14 | Documentación igual que el código | | | | |
| R15 | ADR técnicos vigentes cumplidos; nada de los sustituidos | | | | |
| R16 | Ninguna decisión técnica sin ADR | | | | |

Si la lista de reglas ha cambiado desde la revisión anterior, dilo en la sección 2 y no compares los totales sin avisar.

## 6. Hallazgos

Del más grave al menos. ID `ARQ-NNN`, incremental entre revisiones; un hallazgo que sigue abierto conserva su ID. Aquí van los abiertos (nuevos, que siguen o que empeoran); los corregidos solo aparecen en la sección 7.

### ARQ-NNN · <título corto>

- **Gravedad:** Crítico · Alto · Medio · Bajo (anterior: <gravedad>, si cambia)
- **Regla:** R<n>
- **Estado:** Nuevo · Sigue (desde la n.º <N>, <fecha>) · Empeora (desde la n.º <N>, <fecha>)
- **Relacionado:** `COD-NNN` (si es el mismo problema visto desde el código) · o · Nada
- **Dónde:** `ruta/fichero.ts:línea` (todos los sitios, o el recuento y los cinco primeros)
- **Qué falla:** una frase.
- **Evidencia:** el import o la salida del comando.
- **Consecuencia:** qué cambio previsto en el PRD se encarece o se impide.
- **Arreglo propuesto:** concreto (qué puerto, qué caso de uso, qué se mueve adónde).
- **Documento afectado:** ADR, PRD o `CLAUDE.md` que habría que actualizar.

## 7. Seguimiento de la revisión anterior

Todos los hallazgos abiertos de la [revisión n.º <N-1>](../<carpeta anterior>/architecture-review.md), sin saltarse ninguno. En la primera revisión, «Nada».

| ID | Título | Desde | Gravedad | Estado ahora | Corregido en | Evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| ARQ-NNN | | n.º <N> · <fecha> | | Corregido · Sigue · Empeora · Deuda aceptada | `<commit>` o — | `fichero:línea` o comando |

## 8. Decisiones frente a código (ADR)

Qué se decidió en los ADR y qué se ha hecho de verdad. Lo que falle va como hallazgo `ARQ-NNN` (R15 o R16).

### 8.1 Clasificación

Recuento por tipo, con el anterior entre paréntesis:

| Tipo | Vigentes | Sustituidos u obsoletos | Total |
| --- | --- | --- | --- |
| Arquitectura | | | |
| Librería | | | |
| Datos | | | |
| Compilación | | | |
| Convención | | | |
| Mixto | | | |
| Producto | | | |

Todos los ADR del índice, sin saltarse ninguno:

| ADR | Título corto | Estado | Tipo | Parte técnica (si es Mixto) | Cambio desde la anterior |
| --- | --- | --- | --- | --- | --- |
| ADR-NNNN | | Aceptada · Sustituida en parte · Sustituida · Obsoleta | | | Nuevo · Reclasificado (de <tipo>) · Modificado · = |

### 8.2 ADR técnicos vigentes frente a código

Todos los que no son Producto, y la parte técnica de los Mixtos.

| ADR | Tipo | Qué decide | ¿Lo cumple el código? | Evidencia | Hallazgo |
| --- | --- | --- | --- | --- | --- |
| ADR-NNNN | | | Cumple · En parte · No cumple | `fichero:línea` o comando | ARQ-NNN o — |

### 8.3 Consecuencias y condiciones pendientes

Lo que un ADR deja para más adelante.

| ADR | Consecuencia o condición | Estado | Evidencia |
| --- | --- | --- | --- |
| ADR-NNNN | «cuando entre…, habrá que…» | Hecha · Pendiente (aún no toca) · Toca y no se ha hecho | |

### 8.4 Restos de ADR sustituidos

| ADR antiguo | Sustituido por | ¿Queda algo en el código? | Evidencia |
| --- | --- | --- | --- |

### 8.5 Decisiones técnicas sin ADR

| Decisión | Dónde | Tipo | ADR que debería existir |
| --- | --- | --- | --- |

### 8.6 ADR nuevos desde la revisión anterior

En la primera revisión, «Nada».

| ADR | Tipo | Parte técnica | Comprobado en el código |
| --- | --- | --- | --- |

### 8.7 ADR de producto pendientes de comprobar en el móvil

No se verifican aquí (es comportamiento, no estructura): se listan para que no se pierdan.

| ADR | Qué falta comprobar |
| --- | --- |

## 9. Puntos sensibles y de compromiso

- **Puntos sensibles:** partes de la estructura de las que depende mucho un atributo de calidad (testabilidad, cambio de proveedor, rendimiento). Un cambio pequeño ahí tiene mucho efecto.
- **Puntos de compromiso:** decisiones que mejoran un atributo a costa de otro (p. ej. puertos implícitos: menos código ahora, más coste al cambiar de adaptador).

## 10. Orden de mejora

Los tres a cinco cambios estructurales de más impacto, en orden.

1. **ARQ-NNN** — **Objetivo:** … **Por qué primero:** …

## 11. Sin verificar

Lo que no se pudo comprobar y cómo comprobarlo.

## 12. Comandos ejecutados

| Comando | Resultado |
| --- | --- |


