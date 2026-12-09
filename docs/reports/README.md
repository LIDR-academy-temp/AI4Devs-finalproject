# Informes de código y arquitectura

Revisión independiente y crítica del código y de la arquitectura de DaSpot: comprueba si el código cumple los principios de diseño (SOLID, KISS, DRY, YAGNI…) y si la arquitectura declarada en el PRD y en ADR-0011 se conserva.

## Cómo se lanza

Con la skill **`revision-codigo-arquitectura`** (`.claude/skills/revision-codigo-arquitectura/SKILL.md`; argumento opcional `desde <commit>`). Lanza dos agentes **independientes**, uno detrás de otro, que no comparten contexto:

1. **`adversarial-code-architecture-reviewer`** (`.claude/agents/adversarial-code-architecture-reviewer.md`) revisa el código y la arquitectura y escribe los dos informes;
2. **`adversarial-synthesis-verifier`** (`.claude/agents/adversarial-synthesis-verifier.md`) solo ve esos dos ficheros y el código. Contrasta los datos del revisor con sus propios comandos, descarta lo que no sea cierto y escribe la síntesis.

Después, la sesión que la lanzó te cuenta el resultado y te pregunta las decisiones pendientes. No corrige nada hasta que se lo pidas.

## Por dónde empezar

**Por la síntesis de la última revisión** (la fila de arriba del índice). Es el prólogo: une los dos informes, dice qué se comprobó, lo más grave, el plan de corrección por etapas y el estado de cada hallazgo. Las correcciones se hacen a partir de ella.

## Cómo se guardan (como los ADR)

- **Una revisión, una carpeta con su fecha** (`docs/reports/<AAAA-MM-DD>/`) y tres ficheros dentro:

  ```
  docs/reports/
  ├── README.md            (este índice)
  ├── plantillas/
  ├── 2026-11-20/          (revisión n.º 1)
  │   ├── synthesis-review.md
  │   ├── code-review.md
  │   └── architecture-review.md
  ├── 2026-11-22/          (revisión n.º 2)
  │   └── …
  └── 2026-12-03/          (revisión n.º 3)
      └── …
  ```

  - `synthesis-review.md`: **la síntesis (prólogo)**. La escribe el agente `adversarial-synthesis-verifier`, independiente del revisor, después de contrastar sus dos informes con el código. Tiene los veredictos, lo que se pidió verificar, el contraste con el código, lo más grave, el plan de corrección, el estado de la corrección, las decisiones pendientes del usuario, lo fuera de alcance y lo que queda sin verificar;
  - `code-review.md`: principios, métricas y hallazgos `COD-NNN`. Lo escribe el revisor (`adversarial-code-architecture-reviewer`);
  - `architecture-review.md`: capas declaradas frente a las reales, reglas R1–R16, los ADR frente al código y hallazgos `ARQ-NNN`. Lo escribe el revisor (`adversarial-code-architecture-reviewer`).
    - **ADR:** clasifica todos los ADR del índice por tipo (Arquitectura, Librería, Datos, Compilación, Convención, Mixto o Producto). Comprueba en el código los técnicos vigentes y busca restos de los sustituidos. También revisa las consecuencias que ya tocaba hacer y las decisiones técnicas sin ADR. Los de producto pendientes de comprobar en el móvil solo se listan. Cada revisión parte de la clasificación de la anterior.

  Si hay dos revisiones el mismo día, la segunda carpeta es `<AAAA-MM-DD>-2`, la tercera `-3`… Los enlaces entre ficheros de la misma revisión llevan solo el nombre (`code-review.md`); a otra revisión, `../<carpeta>/<fichero>.md`.
- **Número de revisión:** n.º 1, 2, 3…, el mismo en los tres ficheros de la carpeta. No se reutiliza.
- **No se reescriben:** cada informe es el histórico de su fecha. De un informe anterior solo cambian `Estado` (de `Vigente` a `Sustituida por la n.º <N>`) y `Siguiente`, como un ADR sustituido.
- **Lo único vivo:** la tabla «Estado de la corrección» de la síntesis vigente. Se actualiza con cada arreglo (estado, commit y ADR), como el estado de los hallazgos en `docs/revision-adversarial/`, junto con la línea `Corrección` de su cabecera y la columna «Corregidos de esta» del índice. Lo hace la sesión que corrige. Cuando llega la revisión siguiente, su síntesis recoge lo que siga abierto y la anterior se queda como estaba.
- **Encadenados:** cada informe enlaza al `Anterior` y al `Siguiente` del mismo tipo, a su `Pareja` (el otro informe del agente) y a su `Síntesis`.
- **Seguimiento:** cada informe dice qué se corrigió de la revisión anterior y en qué commit, qué sigue, qué empeora y qué es nuevo, y cómo cambian las métricas y las reglas.
- **ID de hallazgo:** `COD-NNN` y `ARQ-NNN`, incrementales entre revisiones. Un hallazgo abierto conserva su ID de una revisión a otra; si es el mismo problema en los dos informes, se citan entre sí.
- **Plantillas:** `plantillas/synthesis-review.md`, `plantillas/code-review.md` y `plantillas/architecture-review.md`.
- **Umbrales de las métricas** (decididos por el usuario el 2026-12-03, [ADR-0152](../adr/0152-capas-reales-y-puertos-implicitos-hasta-publicar.md)): un fichero, aviso a partir de 400 líneas y alarma a partir de 800; un componente, como mucho 10 `useState` y 5 `useEffect`.
- **Capas y puertos:** las que se revisan son las de ADR-0152 (con la presentación pura y los puertos implícitos aceptados hasta publicar), no las de ADR-0011.

## Índice

La más reciente arriba. En «Código» y «Arquitectura», el veredicto enlazado a su informe. «Corregidos» se actualiza junto con la síntesis.

| N.º | Fecha | Commit | Estado | Síntesis | Código | Arquitectura | Hallazgos de código (C/A/M/B) | Hallazgos de arquitectura (C/A/M/B) | Corregidos desde la anterior | Corregidos de esta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 3 | 2026-12-03 | `f35fec3` (con cambios sin commit) | Vigente | [Síntesis n.º 3](2026-12-03/synthesis-review.md) | [RECHAZADO](2026-12-03/code-review.md) | [ROTA](2026-12-03/architecture-review.md) | 1/7/11/11 | 1/3/8/4 | 0 de 41 | 3 de 46 (y 1 en parte) |
| 2 | 2026-11-22 | `d7dfa9f` | Sustituida por la n.º 3 | [Síntesis n.º 2](2026-11-22/synthesis-review.md) | [RECHAZADO](2026-11-22/code-review.md) | [ROTA](2026-11-22/architecture-review.md) | 1/6/8/11 | 1/3/7/4 | 0 de 36 | 0 de 41 |
| 1 | 2026-11-20 | `6e547fb` (con cambios sin commit) | Sustituida por la n.º 2 | [Síntesis n.º 1](2026-11-20/synthesis-review.md) | [RECHAZADO](2026-11-20/code-review.md) | [ROTA](2026-11-20/architecture-review.md) | 1/6/8/8 | 1/3/7/2 | — (primera revisión) | 0 de 36 |


