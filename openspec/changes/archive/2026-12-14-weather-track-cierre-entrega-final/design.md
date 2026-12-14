# Design

## Context

Ver `proposal.md`, sección Why.

- El PR 14 (`LIDR-academy-temp/AI4Devs-finalproject#14`) sigue abierto desde `feature/entrega-2-PDN` del fork `dinannopabloguillermo/AI4Devs-finalproject-temp`, que es público. Cada push a la rama ya lo actualiza.
- En la rama, las pruebas negativas quedan salteadas: el pipeline las corre solo en los pull requests a `main`.
- En la computadora del responsable, el DNS del proveedor resuelve `files.pythonhosted.org` a `127.9.9.9`, así que no se pueden construir imágenes nuevas del backend.

## Goals / Non-Goals

**Goals:**

- Que un mentor que abre el README, `prompts.md` o el PR 14 encuentre el estado final, sin textos de la Entrega 2 que lo contradigan.
- Que la instalación llave en mano quede comprobada de punta a punta con el estado final.

**Non-Goals:**

- Cambiar la visibilidad del repositorio: queda para después de la evaluación.
- D6 y la línea B (Google Cloud): se deciden aparte.
- Reescribir las secciones 8 y 9 de `prompts.md`, que son historia de la Entrega 2.

## Decisions

### D1. El README conserva su historia y cambia solo lo que quedó viejo

Se cambian el encabezado, las promesas y los datos que ya no son ciertos. Las secciones que cuentan cómo se llegó, como los pull requests 1 y 2 o el plan de la Entrega 2, se mantienen como historia.

**Alternativa descartada:** reescribir el README entero. Sería más largo de revisar y perdería la trazabilidad que pidió la academia.

### D2. `prompts.md` con los prompts reales, en secciones nuevas

Se suma una sección 10, «Entrega final», con una subsección por cambio, en el mismo formato de las secciones 8 y 9: el prompt del responsable citado tal cual y una línea con lo que produjo. Los prompts salen de las conversaciones de las sesiones. Los mensajes del responsable que traen datos personales o privados se resumen en lugar de citarse.

### D3. El PR 14 se actualiza, no se reemplaza

Se cambian su título y su descripción con `gh pr edit`, solo con la aprobación del responsable. La descripción sigue la estructura actual (resumen, enlace, contacto, cómo probarlo y qué incluye), con el estado final. El bloque de contacto queda como lo escribió el responsable.

### D4. La instalación limpia la hace el responsable

Debe correrse en una red sin el bloqueo de DNS. Puede ser otra computadora o la misma con otro DNS, siguiendo solo la guía, sin ayuda del repositorio clonado antes. El asistente no puede hacerla de forma representativa en esta computadora. El mismo ambiente sirve para el simulacro de respaldo del manual (tarea 5.2 de `weather-track-manual-de-operacion`).

## Risks / Trade-offs

- **[Riesgo]** Las pruebas negativas no corren en la rama. → **Mitigación:** se revisa si el pipeline corre en el PR 14 del repositorio de LIDR. Si no corre, se ejecutan en local y el resultado se deja en la descripción del PR.
- **[Riesgo]** Un mensaje del responsable citado en `prompts.md` podría traer datos privados. → **Mitigación:** antes de citarlo se busca en el texto URL, correos y tokens, y el responsable revisa el archivo antes del commit.
