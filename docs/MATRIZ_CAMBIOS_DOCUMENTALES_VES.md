# Matriz de cambios documentales VES

Fecha de revisión: 2026-10-28

Esta matriz registra los ajustes documentales aplicados y el ajuste de
clasificación de los 61 hallazgos. No autoriza ni registra cambios de código,
configuración, dependencias, SQL, pruebas con efectos secundarios, OpenSpec
activo, infraestructura ni Azure DevOps.

## 1. Ajustes documentales aplicados

| # | Archivo | Corrección | Texto anterior | Texto nuevo | Tipo | Evidencia y límite |
|---:|---|---|---|---|---|---|
| 1 | `VES/Bccr.Supen.Ves.UI/Prototipo-UI/DESIGN-HANDOFF.md` | Actualizar la disponibilidad de los artefactos de diseño. | “El HTML y el `DESIGN-MANIFEST.json` citados no se adjuntaron a esta consolidación: verificar su existencia...” | “El HTML y el `DESIGN-MANIFEST.json` citados existen en este repositorio; su correspondencia con el tema y los componentes actuales debe comprobarse...” | DOC | Se confirmó la existencia de ambos archivos; no se afirmó equivalencia visual ni funcional. |
| 2 | `docs/frontend-standards.md` | Corregir referencias que describían como ausentes recursos existentes. | `data-load-design-system.html (recurso no adjuntado)` y `DESIGN-MANIFEST.json (recurso no adjuntado)`. | `data-load-design-system.html (recurso existente en el repositorio)` y `DESIGN-MANIFEST.json (recurso existente en el repositorio)`. | DOC | La existencia fue verificada en el repositorio; su correspondencia sigue pendiente. |
| 3 | `docs/openspec-tasks-mandatory-steps.md` | Alinear el paso obligatorio de revisión de diseño. | “existencia pendiente de verificar en repositorio”. | “existente en el repositorio; la correspondencia visual/con pantallas y componentes requiere verificación”. | DOC | Se elimina una afirmación obsoleta sin convertir el prototipo en evidencia de implementación. |
| 4 | `docs/VERIFICACIONES_PENDIENTES_FRONTEND.md` | Actualizar V-02 sin cerrarla. | “HTML/manifiesto no aportados”. | “HTML y manifiesto existen en el repositorio, pero su correspondencia con la UI actual no está verificada”. | DOC | V-02 permanece pendiente y parcialmente confirmada. |
| 5 | `docs/VERIFICACIONES_PENDIENTES_FRONTEND.md` | Actualizar V-09 con las rutas comprobadas. | “DESIGN-MANIFEST.json, data-load-design-system.html, mui-theme.js y AGENT.md no adjuntos”. | “...existen en el repositorio; deben revisarse sus referencias y correspondencia”. | DOC | V-09 conserva la advertencia de no declarar equivalencia funcional. |
| 6 | `docs/VERIFICACIONES_PENDIENTES_TRANSVERSALES.md` | Corregir V-T10 para distinguir existencia de correspondencia. | “Vínculos y archivos externos no adjuntados”. | “Vínculos y referencias ... que existen en el repositorio, pero cuya correspondencia debe verificarse”. | DOC | V-T10 permanece pendiente. |
| 7 | `docs/CONTEXTO_DOCUMENTAL_VES.md` | Retirar documento consolidado que no pertenece a la estructura documental solicitada. | Documento creado como contexto transversal independiente. | Archivo eliminado; la información queda distribuida en los documentos propietarios y esta matriz. | DOC | No era una fuente normativa ni se utilizaba como contrato. |

## 2. Ajuste de la matriz principal

| Archivo | Cambio | Propósito | Alcance |
|---|---|---|---|
| `docs/MATRIZ_VERIFICACIONES_VES.md` | Se conservaron los 61 IDs, la evidencia y las columnas de seguimiento; se agregaron `Estado auditoría`, `Estado documental`, `Clasificación documental`, `Tipo de evidencia`, `Afirmación documental` implícita en la evidencia, `Archivo documental afectado`, `Paso documental siguiente`, `Sugerencia futura no ejecutable`, `Evidencia faltante`, `Responsable de corroboración` y `Criterio de cierre`. | Separar lo que se sabe del código/documentación de lo que debe verificarse y de lo que podría proponerse en el futuro. | Solo trazabilidad documental; no implica cambios de software. |

### Clasificaciones documentales utilizadas

| Clasificación | Significado |
|---|---|
| `DOC_ACTUALIZAR` | La evidencia permite corregir una afirmación documental concreta sin cambiar software. |
| `DOC_ACLARAR` | La documentación debe separar implementación, política, historia, propuesta y pendiente. |
| `DOC_MANTENER_PENDIENTE` | La evidencia disponible no permite actualizar la afirmación con seguridad. |
| `DOC_SIN_CAMBIO` | No se propone corrección documental ahora; se conserva la evidencia para el cierre. |

## 3. Ajustes no aplicados

No se modificaron los siguientes documentos porque la evidencia revisada no
permite afirmar una corrección segura o porque requieren corroboración externa:

- `docs/base-standards.md`
- `docs/backend-standards.md`
- `docs/documentation-standards.md`
- `docs/data-model.md`
- `docs/api-spec.yml`
- `VES/Bccr.Supen.Ves.Mapi/Documentacion/SCHEMA.md`
- Código C#, JavaScript o JSX.
- `package.json`, lockfiles o proyectos `.csproj`.
- Pipelines, certificados, SQL, bases de datos o Azure DevOps.
- Artefactos OpenSpec existentes.

## 4. Verificaciones que permanecen pendientes

La actualización de texto no cierra verificaciones. Permanecen pendientes, entre
otras:

- configuración efectiva de JWT, mTLS y certificados;
- permisos y autorización real;
- estado vivo de SQL Server y procedimientos almacenados;
- configuración de QA, Staging y Production;
- resultados actuales de npm audit, tests, A11y y E2E;
- correspondencia visual entre prototipo y UI;
- cobertura completa de OpenAPI;
- carga efectiva de instrucciones de Copilot/VS Code.

## 5. Validación

- Se conservan los 61 identificadores originales.
- La matriz principal distingue estado de auditoría y estado documental.
- Las sugerencias futuras están marcadas como no ejecutables.
- No se modificó código ni infraestructura.
- Debe ejecutarse `git diff --check` antes de revisar o fusionar los cambios.
