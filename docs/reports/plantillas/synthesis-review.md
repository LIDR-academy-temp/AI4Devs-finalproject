# Síntesis de la revisión n.º <N> — <AAAA-MM-DD>

<!-- Prólogo de cada revisión. Lo escribe el agente adversarial-synthesis-verifier, independiente del revisor, después de contrastar con el código los dos informes de adversarial-code-architecture-reviewer. Se copia a docs/reports/<carpeta>/synthesis-review.md; <carpeta> es la fecha de la revisión (AAAA-MM-DD, con -2, -3… si hay otra el mismo día), la misma que la de sus dos informes. Es el punto de entrada para corregir: la tabla «Estado de la corrección» se actualiza con cada arreglo, hasta que la siguiente revisión la sustituya. El resto no se reescribe. No se quita ninguna sección: si no hay nada, «Nada». -->

| Campo | Valor |
| --- | --- |
| Revisión | n.º <N> |
| Fecha | <AAAA-MM-DD> |
| Estado | Vigente · o · Sustituida por la [n.º <N+1>](../<carpeta siguiente>/synthesis-review.md) |
| Commit | `<hash corto>` en `<rama>` (<n> ficheros sin commit) |
| Informes | [Código n.º <N>](code-review.md) · [Arquitectura n.º <N>](architecture-review.md) |
| Anterior | [n.º <N-1> · <fecha>](../<carpeta anterior>/synthesis-review.md) · o · Ninguna (primera revisión) |
| Siguiente | Ninguna todavía · o · [n.º <N+1> · <fecha>](../<carpeta siguiente>/synthesis-review.md) |
| Corrección | <n> de <n> hallazgos corregidos · última actualización <AAAA-MM-DD> |

## 1. Veredictos

| Informe | Veredicto | Críticos | Altos | Medios | Bajos | Anterior |
| --- | --- | --- | --- | --- | --- | --- |
| Código | | | | | | |
| Arquitectura | | | | | | |

Una o dos frases que unan los dos informes: qué problema de fondo explica la mayoría de los hallazgos.

**ADR** (sección 8 del informe de arquitectura, contrastada):

| Técnicos vigentes | Cumplen | En parte | No cumplen | Consecuencias que tocan y no se han hecho | Decisiones sin ADR | Producto pendiente de móvil |
| --- | --- | --- | --- | --- | --- | --- |
| | | | | | | |

Una frase: lo decidido que no se ha hecho y lo hecho sin decidir que más pesa.

## 2. Lo que se pidió verificar

Las hipótesis o afirmaciones que se le dieron al agente para comprobar, y qué salió.

| Afirmación | Fuente | Resultado | Evidencia |
| --- | --- | --- | --- |
| | `docs/…:línea` | Cierta · Falsa · En parte | |

## 3. Contraste con el código

Lo que comprobó el verificador por su cuenta, con sus propios comandos, para no dar los informes por buenos: todos los Críticos y Altos, todas las cifras de las cabeceras, al menos un tercio de los Medios y Bajos, lo que se da por corregido y lo de «Fuera de alcance».

Resumen: <n> confirmados, <n> discrepan, <n> sin contrastar, <n> hallazgos descartados.

| Dato del informe | Comprobación | Resultado |
| --- | --- | --- |
| | comando o `fichero:línea` | Confirmado · Discrepa (cómo) · Sin contrastar |

## 4. Lo más grave

Los cinco problemas de más peso. Si el mismo problema sale en los dos informes, va una vez, con los dos ID.

1. **COD-NNN / ARQ-NNN (gravedad):** …

## 5. Cambios desde la revisión anterior

Qué se corrigió de la síntesis anterior, qué sigue y qué es nuevo. En la primera revisión, «Nada».

## 6. Plan de corrección

Las etapas, en orden. Cada una dice qué hallazgos cierra y por qué va en ese puesto.

| Etapa | Objetivo | Hallazgos | Por qué en este orden |
| --- | --- | --- | --- |

## 7. Estado de la corrección

Todos los hallazgos de los dos informes, sin saltarse ninguno. **Esta tabla se actualiza con cada arreglo.**

| ID | Pareja | Gravedad | Título | Etapa | Estado | Commit | ADR |
| --- | --- | --- | --- | --- | --- | --- | --- |
| COD-NNN | ARQ-NNN | | | | Pendiente · En curso · Corregido · Deuda aceptada · Descartado (falso, ver sección 3) | | |

## 8. Decisiones pendientes del usuario

Lo que no se puede corregir sin que el usuario elija (diseño, H1; o cambiar el PRD, que manda).

| Decisión | Opciones | Bloquea |
| --- | --- | --- |

## 9. Fuera de alcance

Fallos de lógica, seguridad o datos que vio el agente de paso, para el `adversarial-revisor`.

| Dónde | Qué | Contrastado |
| --- | --- | --- |

## 10. Sin verificar

Lo que no pudieron comprobar ni el revisor ni el verificador, y cómo comprobarlo. También lo que el verificador vio y el revisor no recoge, para la próxima revisión (sin ID).


