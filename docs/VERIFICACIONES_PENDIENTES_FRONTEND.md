# Verificaciones pendientes — Frontend VES

**Estado de origen:** revisión documental sin ejecutar código, builds, dependencias, audit, pruebas, accesos de red, ni comprobar la rama real. Ninguna de las 18 verificaciones originales se considera resuelta por esta actualización.

## 1. Propósito y política de continuidad

Este documento es un registro de observaciones técnicas y verificaciones diferidas. No constituye una lista de prerrequisitos obligatorios para cada historia de usuario ni una instrucción de detener globalmente OpenSpec.

- Las observaciones son informativas y no bloqueantes por defecto. Evaluar únicamente las que tengan relación directa con el cambio y la etapa actual.
- Continuar automáticamente con diseño, implementación, compilación y pruebas locales autorizadas. No solicitar aprobación adicional por cada actividad ordinaria comprendida en la historia y en los permisos vigentes.
- Si falta evidencia, diferir la verificación a la etapa correspondiente. Bloquear únicamente la actividad directamente afectada cuando continuar implique introducir un comportamiento incorrecto, vulnerar un control o incumplir una restricción obligatoria.
- Consultar primero código, configuración efectiva, contratos, dependencias instaladas y pruebas existentes. No exigir corroborar toda la documentación antes de desarrollar.
- Mantener los controles institucionales obligatorios y las restricciones de mayor precedencia. Este archivo no concede permisos de infraestructura ni amplía permisos de herramientas.

## 2. Política específica para desarrollo y pruebas locales

El tratamiento simplificado aplica cuando el destino efectivo de las operaciones es un entorno autorizado, aislado y con datos de prueba desechables. Una UI servida en localhost no garantiza que sus APIs, MAPIs, proveedor GAUDI o bases de datos sean locales. Comprobar los destinos efectivos al inicio y cuando cambie la configuración; no exigir confirmaciones repetidas si no cambian las condiciones.

### Actividades permitidas sin aprobación individual adicional

- Ejecutar el servidor de desarrollo, compilaciones locales sin efectos de publicación o versionado, lint, comprobaciones de tipos, pruebas unitarias, de componentes, integración local y accesibilidad con las herramientas disponibles y aprobadas del proyecto.
- Crear pantallas, componentes, formularios, rutas y estados de UI dentro del alcance aprobado, reutilizando el sistema de diseño vigente. Comparar visualmente en navegador local sin esperar una revisión global de los documentos de diseño.
- Utilizar fixtures, datos sintéticos, mocks de API/MAPI, respuestas de error y estados de sesión o permisos simulados exclusivamente en pruebas o prototipos aislados. No incorporar bypasses de autenticación o autorización al código distribuible ni presentar mocks como evidencia de autorización real.
- Probar altas, modificaciones y eliminaciones desde la UI, incluyendo operaciones INSERT, UPDATE y DELETE indirectas a través de APIs/MAPIs de pruebas autorizadas. Los registros desechables pueden permanecer modificados o eliminados; no se exige respaldo, rollback ni restauración individual, salvo que una prueba necesite reiniciar sus fixtures para ser reproducible.
- Crear o eliminar artefactos generados, capturas y archivos temporales propios de pruebas en directorios autorizados. No eliminar archivos fuente ni datos ajenos fuera del alcance de la historia.
- Verificar estados de botones, formularios, mensajes de error, navegación, contraste, teclado y comportamiento responsive sin exigir certificación integral WCAG para cada cambio. Los criterios de accesibilidad aplicables a la historia siguen siendo obligatorios.
- Inspeccionar package.json, lockfile y scripts; ejecutar comandos locales autorizados según los estándares vigentes. Las auditorías que consultan servicios externos requieren acceso autorizado; si no está disponible, registrar y diferir la consulta sin detener tareas independientes.

### Límites que se mantienen

- No realizar operaciones destructivas sobre destinos compartidos, productivos o no identificados. En caso de incertidumbre, usar fixtures o mocks aislados y continuar con el trabajo independiente.
- No desactivar autenticación, autorización, validación de certificados ni controles de backend para hacer pasar pruebas. Ocultar o mostrar botones no constituye autorización del servidor.
- No exponer secretos, credenciales ni tokens reales en código, navegador, logs, capturas o fixtures. No usar claves reales para simular sesiones.
- No migrar dependencias mayores, ejecutar npm audit fix, sustituir sistemas de temas o modificar contratos fuera del alcance aprobado. No ejecutar scripts con publicación, incrementos de versión u otros efectos no autorizados; preferir una alternativa local segura.
- No publicar, desplegar ni modificar Azure DevOps fuera de las autorizaciones vigentes. Mantener los gates aplicables de seguridad, calidad e integración.

## 3. Inventario original de verificaciones

Las columnas de corroboración y regla provisional se conservan como registro histórico. Se interpretan junto con las secciones 1, 2 y 4: describen la evidencia necesaria para resolver cada observación, no un requisito universal de inicio. En particular, la prohibición de simular autorizaciones de V-07 se refiere a representar una autorización simulada como real o incorporar bypasses; no prohíbe mocks aislados de pruebas.

| ID | Punto | Evidencia documental | Corroboración requerida | Regla provisional |
|---|---|---|---|---|
| **V-01** — Material UI en diseño y código | DESIGN-SYSTEM.md especifica MUI v5/v6; frontend-standards.md MUI v7. | Comprobar package.json, lockfile, temaVes.js y overrides del proyecto. | No migrar tokens ni ejemplos de MUI automáticamente. |
| **V-02** — Handoff y diseño exportado | DESIGN-HANDOFF declara fuente de verdad visual; el HTML y el manifiesto existen en el repositorio, pero su correspondencia con la UI actual no está verificada. | Inspeccionar DESIGN-MANIFEST.json y data-load-design-system.html y comparar contra UI. | No sustituir componentes actuales ni inventar pantallas. |
| **V-03** — Login de prototipo vs autenticación real | LOGIN-SPEC incluye tiempos simulados y estado OpenID ilustrativo. | Comparar prototipo contra Autenticacion.jsx, LandingGaudi.jsx y config GAUDI. | No copiar retardos simulados ni cambios de autenticación. |
| **V-04** — Usabilidad y WCAG | USABILIDAD afirma cumplimiento basado en feature/cambios-visuales-ui (agosto 2026). | Validación de rama actual, teclado, contrastes y pruebas A11y reales. | No afirmar conformidad WCAG actual. |
| **V-05** — Auditoría npm caducidad temporal | Pendientes-npm-audit proviene de 2026-08-26; versions/advisories pueden haber cambiado. | Leer package.json/lock y correr auditoría de solo consulta si autorizado; cotejar advisories. | No hacer npm audit fix ni upgrade directo. |
| **V-06** — ENCRYPTION_KEY y exposición a navegador | README documenta ENCRYPTION_KEY en .env; riesgo/uso actual sin verificar. | Comprobar archivos .env ignorados, vite.config.mjs, uso de la clave y pipeline. | No copiar claves ni exponerlas en __APP_CONFIG__. |
| **V-07** — Permisos y botonera | frontend-standards describe Botonera y opciones reales por usuario. | Verificar Botonera, contrato API, controles por acción en backend y BD de pruebas. | No simular autorizaciones ni confundir ocultar botón con autorización backend. |
| **V-08** — Efectos laterales de scripts de build | Deploy describe incrementos de versión en build:pruebas/produccion. | Inspeccionar scripts package.json, construirAmbiente.mjs y pipeline. | No ejecutar builds de pruebas/producción durante análisis. |
| **V-09** — Rutas y enlaces a artefactos ausentes | DESIGN-MANIFEST.json, data-load-design-system.html, mui-theme.js y AGENT.md existen en el repositorio; deben revisarse sus referencias y correspondencia. | Comprobar rutas, referencias y correspondencia con la implementación actual. | No crear reemplazos ficticios ni declarar equivalencia funcional sin evidencia. |
| **V-10** — Versiones React Router y deuda | Frontend usa React Router DOM 6; nota de auditoría propone migración mayor v7. | Consultar dependencias y riesgos de rutas, callback GAUDI y pruebas actuales. | No migrar por limpieza documental. |
| **V-11** — Sincronización base con backend consolidado | El base-standards recién adjuntado incorpora regla 0.1.1 ausente en copia previa del paquete backend. | Revisar diff de base compartido y aprobar única versión de base-standards para UI/API/MAPI. | No sobreescribir automáticamente el paquete backend ya entregado. |
| **V-12** — Coexistencia de estilos CSS/MUI/Bootstrap | Estándar UI, USABILIDAD y DESIGN-SYSTEM tienen descripciones y tokens de momentos distintos. | Comprobar temaVes, AplicadorDeTema, estilos y variantes real. | No sustituir sistema de temas sin prueba visual. |
| **V-13** — Contraste y dimensión objetivos de toque | DESIGN-SYSTEM propone WCAG contraste y tamaños de tap target; no hay medida real reciente. | Medir tokens, temas y componentes en navegador; verificar accesibilidad. | No afirmar cumplimiento universal. |
| **V-14** — Configuración y directorios desplegados | Deploy incluye URLs/rutas por ambiente y NODE_CONFIG_ENV en tiempo de build. | Comparar config JSON, vite.config.mjs y pipelines reales por ambiente. | No publicar ni asumir que los hosts/proxies son los vigentes. |
| **V-15** — Credenciales/controles de prototipo | Login spec incluye recordar sesión y reenvíos, que no verifican sesión real. | Inspeccionar estrategia de sesión y backend de autorización. | No hacer bypass de autenticación. |
| **V-16** — Carga automática del harness | Front matter globs/alwaysApply no garantiza que VS Code/Copilot aplique estas reglas. | Inspeccionar AGENTS.md, .github/instructions, settings de Copilot, referencias y workspace. | No afirmar que Copilot carga archivos automáticamente. |
| **V-17** — Alcance real de prueba E2E y cobertura | Los documentos dicen Vitest/RTL, no Cypress/Jest; no se adjuntó el repositorio. | Comprobar package.json, scripts, suites y evidencias existentes. | No declarar tests pasados ni introducir Cypress. |
| **V-18** — Estado de módulos y documentación | SPEC/DEVELOPMENT/README enumeran módulos y componentes, con posibles diferencias de fecha. | Verificar rutas y módulos del árbol src actual. | No eliminar módulos o declarar funcionalidad terminada sin prueba. |

## 4. Tratamiento de cada observación durante el desarrollo local

| ID | Tratamiento operativo y alcance |
|---|---|
| V-01 | Usar versiones y tema efectivos del proyecto; diferir reconciliación documental y migraciones ajenas. |
| V-02 | Implementar según alcance y patrones disponibles; comparar localmente los componentes afectados, sin exigir validar todo el handoff. |
| V-03 | Probar estados visuales y sesión con fixtures aislados; verificar autenticación real cuando sea criterio de la historia. |
| V-04 | Ejecutar comprobaciones A11y aplicables; diferir auditoría global sin declarar conformidad general. |
| V-05 | Inspeccionar dependencias; diferir auditoría externa si no está disponible. No ignorar vulnerabilidades relevantes ni gates obligatorios. |
| V-06 | Usar valores ficticios no sensibles; no exponer claves. Diferir inspección de pipeline si no afecta el cambio local. |
| V-07 | Probar botonera con permisos simulados en tests y CRUD sobre datos desechables autorizados; validar autorización real del servidor cuando corresponda. |
| V-08 | Inspeccionar scripts y ejecutar únicamente builds locales seguros; diferir builds con versionado o publicación. |
| V-09 | Comprobar referencias necesarias para la historia; diferir revisión global de artefactos. |
| V-10 | Mantener versión efectiva de React Router; no exigir migración para continuar. |
| V-11 | Aplicar estándar vigente verificable; diferir consolidación global sin sobrescribir otros paquetes. Escalar contradicción material aplicable. |
| V-12 | Reutilizar estilos y tema existentes; realizar pruebas visuales locales del cambio, sin sustituir el sistema de temas. |
| V-13 | Medir contraste y objetivos de toque de componentes afectados; diferir auditoría global. |
| V-14 | Verificar destinos efectivos locales; diferir comprobación de hosts y pipelines de otros ambientes. |
| V-15 | Usar cuentas de prueba autorizadas o mocks aislados de sesión; no hacer bypass ni afirmar validación de sesión real. |
| V-16 | Leer explícitamente instrucciones accesibles si es necesario; diferir comprobación de carga automática sin afirmar que funciona. |
| V-17 | Ejecutar suites disponibles con el stack vigente; no exigir introducir Cypress ni afirmar E2E o cobertura no ejecutados. |
| V-18 | Consultar rutas y módulos afectados; diferir reconciliación global de documentación, sin eliminar módulos ajenos. |

## 5. Aprobación, evidencia y trazabilidad

- Distinguir entre completar una tarea local y resolver una observación transversal. Una tarea puede marcarse completa si satisface todos sus criterios y controles aplicables; una prueba local no acredita por sí sola una validación de QA o producción.
- Si una tarea incluye validación externa obligatoria no realizada, mantenerla pendiente. Cuando la planificación lo permita, separar implementación local y validación externa de forma trazable, sin reducir criterios de aceptación ni alterar artificialmente el avance.
- Para cerrar una V, obtener fuentes del proyecto real, evidencia pertinente y aprobaciones cuando correspondan según el tipo de cambio: documentación, código/pruebas, dependencias o Azure DevOps. No exigir una nueva aprobación por cada actividad local ordinaria ya autorizada. Las notas editoriales no constituyen verificación técnica.
- Registrar el ID, aplicabilidad, etapa, evidencia obtenida, evidencia faltante, tarea afectada y responsable cuando corresponda. Distinguir pruebas reales, simuladas, no ejecutadas y diferidas.
- Consolidar consultas pendientes y continuar con tareas independientes. Solicitar intervención cuando sea necesaria una decisión funcional, autorización explícita o evidencia sin la cual no exista una alternativa segura para la actividad afectada.
- No integrar, desplegar ni archivar como completo un cambio con obligaciones aplicables pendientes que impidan esa etapa según los controles vigentes.

**Regla final para los agentes:** continuar por defecto con el trabajo autorizado; verificar lo aplicable; permitir operaciones y pruebas locales sobre datos desechables sin restauración obligatoria; diferir verificaciones de otros ambientes; limitar los bloqueos a la actividad afectada y no declarar resultados ni aprobaciones sin evidencia.
