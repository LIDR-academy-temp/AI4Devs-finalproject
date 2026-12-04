# Matriz de seguridad de DaSpot

Esta matriz —la malla de seguridad del proyecto— recoge cómo se han aplicado las reglas de trabajo en los 15 commits revisados. No es una auditoría nueva: es la fotografía que salió de la revisión del 1 de diciembre de 2026 y sirve para saber qué hay que volver a comprobar cuando cambie el árbol.

## Qué he medido

- **Rango:** `ca4c8db..c2eb196` en `develop` (15 commits: 8 normales y 7 merges).
- **Reglas:** las que aparecen en `CLAUDE.md`, `AGENTS.md`, `docs/harness.md`, los README de documentación y la skill de cierre de sesión.
- **Evidencias:** historial y diferencias de Git, `docs/prompts.md`, revisiones adversariales y las comprobaciones `npx tsc --noEmit`, `npx expo lint` y `npm test`.
- **Límite:** una conversación, una prueba en el móvil o un comando sin huella en Git se marca como «No verificable».

## Resultado

| Estado | En los 15 commits | Estado después de aplicar los cambios |
| --- | ---: | ---: |
| Funciona | 25 | 33 |
| Parcial | 10 | 1 |
| **Falla** | **3** | **0** |
| Arreglada, sin probar | — | 5 |
| Sustituida | — | 1 |
| Sin uso | 6 | 6 |
| No verificable | 5 | 4 |
| **Total** | **49** | **50** |

La columna «Ahora» incluye H4, la regla que impide dejar referencias automáticas a una IA. En esa actualización no quedó ninguna regla marcada como fallo.

## Huecos que encontró la revisión

1. Se tocó el flujo de permisos o almacenamiento y no se actualizó `docs/seguridad/` en el mismo cambio.
2. Se modificó por dentro un ADR ya fusionado, en vez de crear una decisión nueva.
3. Los commits posteriores al cierre de sesión no tenían todavía su petición registrada en `docs/prompts.md`.

La revisión también aclaró H3: si no hay un desarrollo abierto, incluso un cambio que parezca pequeño empieza en una rama nueva. La regla no depende de adivinar el tamaño del cambio.

## Qué quedó aplicado

- H3 exige una rama nueva por desarrollo y mantiene el trabajo en local.
- H4 evita referencias automáticas a una IA en la entrega.
- `cerrar-sesion` tiene pasos para registrar cambios posteriores y proponer la revisión OWASP cuando se tocan permisos, red, almacenamiento, enlaces o dependencias.
- La matriz se vuelve a revisar después de aplicar las correcciones, no solo al detectar el problema.

## Relación con la revisión OWASP

La matriz de reglas y la revisión OWASP cubren cosas distintas y se complementan:

- la matriz comprueba si se han seguido las reglas de trabajo y de entrega;
- OWASP comprueba controles técnicos de la app, privacidad, dependencias, enlaces, permisos y datos;
- los hallazgos que impiden publicar se mantienen en [antes de producción](antes-de-produccion.md).

El criterio de seguridad elegido para la app es **OWASP MASVS v2.1, MAS-L1 más privacidad**, con Mobile Top 10 2024. La revisión completa se hace como máximo cada 15 días y entre medias se revisan solo los grupos afectados por los ficheros cambiados.

## Referencias de origen

- `dspot-app/docs/matriz_seguridad.md` (matriz completa y evidencias de cada regla).
- `dspot-app/docs/prompts.md`, §§17.5 y 19.3 (revisión OWASP y creación de la matriz).
- `dspot-app/docs/prompts-aux.md`, §§10.3 y W5 (prompts reutilizables de seguridad y cierre).
- [Seguridad y prompts trasladados](seguridad/README.md).
