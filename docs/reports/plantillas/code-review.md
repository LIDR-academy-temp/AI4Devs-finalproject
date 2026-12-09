# Revisión de código n.º <N> — <AAAA-MM-DD>

<!-- Plantilla del agente adversarial-code-architecture-reviewer. Se copia a docs/reports/<carpeta>/code-review.md y se rellena; <carpeta> es la fecha de la revisión (AAAA-MM-DD, con -2, -3… si hay otra el mismo día). Una vez escrito no se reescribe: de él solo cambian después «Estado» y «Siguiente», como en los ADR. No se quita ninguna sección: si no hay nada, «Nada». -->

| Campo | Valor |
| --- | --- |
| Revisión | n.º <N> |
| Fecha | <AAAA-MM-DD> |
| Estado | Vigente · o · Sustituida por la [n.º <N+1>](../<carpeta siguiente>/code-review.md) |
| Commit | `<hash corto>` en `<rama>` (<n> ficheros sin commit) |
| Alcance | Todo el sistema · o · `desde <commit>` (<n> commits) |
| Anterior | [n.º <N-1> · <fecha>](../<carpeta anterior>/code-review.md) · o · Ninguna (primera revisión) |
| Siguiente | Ninguna todavía · o · [n.º <N+1> · <fecha>](../<carpeta siguiente>/code-review.md) |
| Pareja | [Arquitectura n.º <N>](architecture-review.md) |
| Síntesis | [Síntesis n.º <N>](synthesis-review.md): prólogo y estado de la corrección |
| Veredicto | **RECHAZADO** · **ACEPTADO CON RESERVAS** · **ACEPTADO** (anterior: <veredicto>) |
| Hallazgos | <n> críticos, <n> altos, <n> medios, <n> bajos |
| Desde la anterior | <n> corregidos, <n> siguen, <n> empeoran, <n> nuevos, <n> pasan a deuda aceptada |

## 1. Resumen

Tres a cinco frases: el estado del código frente a los principios, los problemas de más peso y si mejora o empeora respecto a la revisión anterior.

## 2. Cambios desde la revisión anterior

En la primera revisión, «Nada».

- **Rango revisado:** `<commit anterior>..<commit actual>` (<n> commits, <n> ficheros de `src/` y `tests/` cambiados).
- **Corregido:** hallazgos de la anterior que ya no están, con su commit (detalle en la sección 6).
- **Principios que cambian de estado:** p. ej. «SRP: Incumple → Parcial».
- **Métricas que cambian:** las de la sección 4, con el valor anterior y el actual.
- **Nuevo:** hallazgos que aparecen en esta revisión y el cambio que los trajo, si se sabe.

## 3. Principios

| Principio | Estado | Evidencia (fichero:línea o métrica) | Hallazgos | Tendencia |
| --- | --- | --- | --- | --- |
| SRP | Cumple · Parcial · Incumple · No aplica | | COD-NNN | ↑ mejora · = igual · ↓ empeora · nuevo |
| OCP | | | | |
| LSP | | | | |
| ISP | | | | |
| DIP | | | | |
| KISS | | | | |
| DRY | | | | |
| YAGNI | | | | |
| Ley de Demeter | | | | |
| Cohesión y acoplamiento | | | | |
| Funciones puras e inmutabilidad | | | | |
| Errores | | | | |
| Tipos | | | | |
| Nombres | | | | |
| Pruebas y testabilidad | | | | |
| React | | | | |
| Convenciones del proyecto | | | | |

## 4. Métricas

Cada métrica con su comando, para repetirla y comparar. «Anterior» sale de la revisión anterior.

| Métrica | Valor | Anterior | Comando | Umbral |
| --- | --- | --- | --- | --- |
| Líneas de `src/` (sin generados) | | | | — |
| Ficheros de más de 400 líneas | | | | 0 |
| Ficheros de más de 800 líneas | | | | 0 |
| Fichero más grande | `ruta` (n líneas) | | | ≤ 800 |
| Componente con más `useState` | `ruta` (n) | | | ≤ 10 |
| Componente con más `useEffect` | `ruta` (n) | | | ≤ 5 |
| `any` / `as` / `!` / `@ts-ignore` / `eslint-disable` | n / n / n / n / n | | | 0 sin justificar |
| `catch` vacíos o que solo registran | | | | 0 |
| Módulos con prueba / módulos por capa | dominio n/n · casos de uso n/n · adaptadores n/n | | | dominio 100 % |
| Pruebas (`npm test`) | n pasan, n fallan | | `npm test` | 0 fallan |
| `npx tsc --noEmit` | sin errores · n errores | | | 0 |
| `npx expo lint` | n errores, n avisos | | | 0 errores |

Ficheros de más de 400 líneas, de mayor a menor:

| Fichero | Líneas | Anterior | Capa |
| --- | --- | --- | --- |

## 5. Hallazgos

Del más grave al menos. ID `COD-NNN`, incremental entre revisiones; un hallazgo que sigue abierto conserva su ID. Aquí van los abiertos (nuevos, que siguen o que empeoran); los corregidos solo aparecen en la sección 6.

### COD-NNN · <título corto>

- **Gravedad:** Crítico · Alto · Medio · Bajo (anterior: <gravedad>, si cambia)
- **Principio:** SRP · OCP · … (uno principal; otros entre paréntesis)
- **Estado:** Nuevo · Sigue (desde la n.º <N>, <fecha>) · Empeora (desde la n.º <N>, <fecha>)
- **Relacionado:** `ARQ-NNN` (si es el mismo problema visto desde la arquitectura) · o · Nada
- **Dónde:** `ruta/fichero.ts:línea` (y otros sitios)
- **Qué falla:** una frase.
- **Evidencia:**
  ```ts
  // el trozo de código, o la salida del comando
  ```
- **Por qué importa:** el cambio concreto que encarece o impide (p. ej. «añadir la cámara propia de la fase 2 obliga a tocar N pantallas»).
- **Arreglo propuesto:** concreto y por pasos.
- **Superficie del cambio:** ficheros que tocaría el arreglo y riesgo (bajo · medio · alto).

## 6. Seguimiento de la revisión anterior

Todos los hallazgos abiertos de la [revisión n.º <N-1>](../<carpeta anterior>/code-review.md), sin saltarse ninguno. En la primera revisión, «Nada».

| ID | Título | Desde | Gravedad | Estado ahora | Corregido en | Evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| COD-NNN | | n.º <N> · <fecha> | | Corregido · Sigue · Empeora · Deuda aceptada | `<commit>` o — | `fichero:línea` |

## 7. Deuda reconocida

Desviaciones de un principio que un ADR o el PRD aceptan a propósito. No son hallazgos mientras su justificación siga en pie; si ya no, pasan a hallazgo.

| Desviación | ADR o PRD | ¿Sigue justificada? | Por qué |
| --- | --- | --- | --- |

## 8. Orden de mejora

Los tres a cinco arreglos de más impacto, en el orden en que conviene hacerlos.

1. **COD-NNN** — **Objetivo:** … **Por qué primero:** …

## 9. Fuera de alcance

Fallos de lógica, seguridad o datos vistos de paso, para el `adversarial-revisor`. Sin investigar.

## 10. Sin verificar

Lo que no se pudo comprobar y cómo comprobarlo.

## 11. Comandos ejecutados

| Comando | Resultado |
| --- | --- |


