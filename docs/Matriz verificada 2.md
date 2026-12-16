# Matriz verificada 2 — Plan controlado de resolución VES

Fecha de preparación: 2026-10-28

## Alcance y reglas de control

Este documento organiza los 61 hallazgos de
[MATRIZ_VERIFICACIONES_VES.md](./MATRIZ_VERIFICACIONES_VES.md) sin cerrarlos ni
autorizar cambios. Conserva los identificadores originales y separa:

- **Estado auditoría:** clasificación preliminar de la evidencia disponible.
- **Estado resolución:** estado operativo del seguimiento; todos comienzan como
  `Pendiente`.
- **Tipo de intervención:** acción mínima que podría ser necesaria.

La clasificación de auditoría no convierte una inferencia en un hecho. Ninguna
corrección propuesta se considera autorizada por aparecer en esta matriz.

## Resumen de los 61 hallazgos

| Grupo | IDs | Cantidad | Estado auditoría preliminar | Tipo dominante |
|---|---|---:|---|---|
| Autenticación, JWT y mTLS | CR-01, CR-02, CR-03, CR-13, CR-16, V-03, V-06, V-15, V-T03 | 9 | Parcialmente confirmado / confirmado / bloqueado | SEC |
| Contratos API, OpenAPI y health checks | CR-05, CR-16, CR-21, V-T01, V-T02, V-T04, V-T05, V-T06, V-T11 | 9 | Parcialmente confirmado / confirmado | CODE, SEC, DOC, TEST |
| SQL Server, SP y modelo documental | CR-07, CR-11, CR-12, CR-14, CR-17, CR-18, CR-19, CR-20, CR-22, V-DAT-01..V-DAT-10 | 19 | Parcialmente confirmado / descartado / bloqueado | DBA, OPS, TEST |
| UI, permisos y experiencia | V-01..V-04, V-07, V-12, V-13, V-18 | 8 | Confirmado / parcialmente confirmado / bloqueado | CODE, SEC, DOC, TEST |
| Dependencias, build y despliegue | CR-06, CR-08, CR-09, CR-10, V-05, V-08, V-10, V-11, V-14, V-16, V-17, V-T07, V-T08 | 13 | Confirmado / parcialmente confirmado / bloqueado | OPS, TEST, DOC |
| Documentación histórica y legado | CR-04, CR-15, V-09, V-T09, V-T10 | 5 | Descartado / parcialmente confirmado / bloqueado | DOC, OPS |
| **Total** |  | **61** |  |  |

## Grupos de resolución y dependencias

### G1 — Seguridad y perímetro de confianza

```text
CR-01 + CR-02 + V-T03
          |
          v
CR-03 + CR-13 + CR-16
          |
          v
V-03 + V-06 + V-15 + V-07 + V-DAT-08
```

**Decisión previa:** definir la política de autenticación por ambiente y el
perímetro de confianza antes de modificar código o configuración.

**Intervención mínima:** documentar primero la matriz de comportamiento; solo
después corregir handler, configuración, mTLS o autorización si las pruebas lo
demuestran.

### G2 — Contratos API, MAPI y OpenAPI

Incluye CR-05, V-T01, V-T02, V-T04, V-T05, V-T06 y V-T11.

**Dependencia:** G1 para autenticación y V-DAT-04 para contratos SQL.

**Intervención mínima:** comparar Controller, abstracciones, SG, MAPI, UI y
`docs/api-spec.yml`; actualizar documentación solamente después de fijar el
contrato vigente.

### G3 — SQL Server y modelo documental

Incluye CR-07, CR-11, CR-12, CR-14, CR-17, CR-18, CR-19, CR-20, CR-22 y
V-DAT-01..V-DAT-10.

**Responsable externo:** DBA para DDL, SP, bases, permisos y datos.

**Intervención mínima:** no modificar SQL ni generar migraciones; obtener
evidencia versionada y reproducible de la base autorizada.

### G4 — UI, botonera y accesibilidad

Incluye V-01..V-04, V-07, V-12, V-13 y V-18.

**Dependencia:** G1 para permisos y G2 para contratos.

**Intervención mínima:** corregir primero documentación histórica; modificar
componentes solo si una prueba visual, funcional o de autorización demuestra una
deficiencia.

### G5 — Dependencias, build, instrucciones y despliegue

Incluye CR-06, CR-08, CR-09, CR-10, V-05, V-08, V-10, V-11, V-14, V-16,
V-17, V-T07 y V-T08.

**Intervención mínima:** verificar versiones, pipelines, configuración efectiva
y carga de instrucciones; no actualizar paquetes ni pipelines durante la
resolución documental inicial.

### G6 — Documentación histórica y legado

Incluye CR-04, CR-15, V-09, V-T09 y V-T10.

**Intervención mínima:** identificar la fuente vigente y corregir únicamente
referencias comprobadas; no reemplazar pantallas ni eliminar documentación
histórica sin decisión arquitectónica.

## Matriz completa de acciones

| ID | Estado auditoría | Estado resolución | Tipo de intervención | Evidencia conservada | Archivos/componentes | Acción mínima | Pruebas o evidencia de cierre | Requiere aprobación |
|---|---|---|---|---|---|---|---|---|
| CR-01 | PARCIALMENTE CONFIRMADO | Pendiente | SEC | Handler usa `RequiereJwt`; hay discrepancia documental entre `IsDevelopment()` y `!IsProduction()`; falta configuración efectiva. | `AutenticacionJwtSinValidarHandler.cs`, `Startup.cs`, settings | Definir política única por ambiente. | Casos sin JWT, JWT inválido y expirado en todos los ambientes. | Seguridad y configuración |
| CR-02 | PARCIALMENTE CONFIRMADO | Pendiente | SEC | El handler no valida firma, issuer, audience ni expiración; no está probado el perímetro confiable. | `AutenticacionJwtSinValidarHandler.cs`, `SPEC.md` | Validar JWT en una capa confiable o demostrar el perímetro. | Pruebas de token manipulado y acceso directo. | Seguridad |
| CR-03 | PARCIALMENTE CONFIRMADO | Pendiente | SEC | Hay decoradores de certificado y configuración mTLS; falta verificar fuera de Development. | `Startup.cs`, `RequestsHandlerSinCertificadoCliente.cs`, `Deploy.md` | Restringir y demostrar el bypass solo en Development. | Pruebas con y sin certificado por ambiente. | Seguridad, certificados y despliegue |
| CR-04 | BLOQUEADO | Pendiente | DOC | “Quitar security” no identifica nodo, error ni causa reproducible. | `Deploy.md`, release notes | Identificar la instrucción y el error exactos. | Reproducción autorizada y referencia concreta. | Seguridad |
| CR-05 | PARCIALMENTE CONFIRMADO | Pendiente | CODE | Controllers, interfaces, DTO y versionado existen; falta reconciliar consumidores. | Controllers API/MAPI, abstracciones, UI, `docs/api-spec.yml` | Comparar rutas, DTO, headers, errores y serialización. | Contract tests y respuestas HTTP completas. | API y documentación |
| CR-06 | PARCIALMENTE CONFIRMADO | Pendiente | TEST | Hay MSTest, Moq/NSubstitute y pipeline; Quality Gate no verificado. | `.csproj`, solución, pipeline API/MAPI | Consolidar frameworks, runners, cobertura y Quality Gate. | Ejecución autorizada y reporte de cobertura. | CI/CD |
| CR-07 | PARCIALMENTE CONFIRMADO | Pendiente | DBA | Versiones en proyectos; propietarios DBA y contratos vivos no disponibles. | `.csproj`, `SCHEMA.md`, paquetes | Registrar versión y propietario de cada SP/esquema. | Evidencia DBA versionada. | DBA y dependencias |
| CR-08 | BLOQUEADO | Pendiente | OPS | Pipeline referencia `main`; no demuestra permisos ni políticas. | `azure-pipelines-1.yml`, repositorio Azure DevOps | Consultar políticas, permisos y flujo de despliegue. | Evidencia de configuración Azure DevOps. | Azure DevOps |
| CR-09 | PARCIALMENTE CONFIRMADO | Pendiente | OPS | Existen `AGENT.md` e instrucciones; carga efectiva no verificada. | `AGENT.md`, `.github/instructions`, settings | Validar precedencia y activación. | Prueba controlada de carga. | Herramientas |
| CR-10 | BLOQUEADO | Pendiente | OPS | Redis, certificados y placeholders documentados; configuración efectiva desconocida. | `Deploy.md`, settings, infraestructura | Comparar despliegue real con documentación. | Inspección autorizada por ambiente. | Infraestructura y seguridad |
| CR-11 | DESCARTADO | Pendiente | NONE | El DA usa `FromSqlInterpolated`; no se observó concatenación directa. | `DocumentoConsultaDA.cs` | No modificar por este motivo. | SAST o evidencia equivalente si se desea cerrar. | No para cambio |
| CR-12 | DESCARTADO | Pendiente | NONE | No se observó `Task.Run` en el flujo documental; se usa `ToListAsync`. | `DocumentoConsultaDA.cs` | No modificar en este alcance. | Revisión completa si se requiere cierre formal. | No |
| CR-13 | PARCIALMENTE CONFIRMADO | Pendiente | SEC | Hay rutas MAPI `[AllowAnonymous]` y ejemplos con certificado comentado; red/mTLS no probados. | Controllers MAPI, `ComoImplementarUnMAPI.md` | Revisar autorización por ruta y acceso directo. | Pruebas con/sin certificado y acceso directo. | Seguridad |
| CR-14 | BLOQUEADO | Pendiente | DBA | Documentación contradictoria sobre documentos caducados; SP y datos no verificados. | `SCHEMA.md`, `data-model.md`, OpenSpec | Definir comportamiento aprobado y verificar SQL. | Datos sintéticos y pruebas de listado/apertura. | Producto, DBA y documentación |
| CR-15 | BLOQUEADO | Pendiente | DOC | No se sabe si “security” en API y MAPI es el mismo control. | `Deploy.md`, release notes | Separar controles antes de documentar o corregir. | Reproducción del problema de despliegue. | Seguridad y despliegue |
| CR-16 | PARCIALMENTE CONFIRMADO | Pendiente | SEC | `HealthcheckVESController` es anónimo y ejecuta checks; exposición de red no verificada. | `HealthcheckVESController.cs`, `Startup.cs` | Limitar alcance o reducir información del payload. | Revisión de payload y prueba de red. | Seguridad e infraestructura |
| CR-17 | BLOQUEADO | Pendiente | OPS | El check de directorio puede escribir temporalmente; no se ejecutó. | `VerificacionEntorno.md`, HealthChecks | Revisar necesidad y permisos mínimos. | Ejecución controlada en ambiente autorizado. | Operaciones |
| CR-18 | BLOQUEADO | Pendiente | DBA | Firma y semántica de `storedprocedureSerie_LT_TOTAL_F` no verificadas. | `SCHEMA.md`, SP SQL | Obtener definición versionada y decidir `''`/`NULL`. | Prueba SQL y regresión. | DBA |
| CR-19 | BLOQUEADO | Pendiente | DBA | Información atribuida al DBA sin informe independiente trazable. | `SCHEMA.md`, `data-model.md` | Obtener informe con ambiente, fecha y versión. | Comparación del informe con el ambiente. | DBA |
| CR-20 | DESCARTADO | Pendiente | NONE | El orden editorial de filas no demuestra contradicción técnica. | `SCHEMA.md` | No modificar por este motivo. | Revisión editorial si se desea cerrar. | No para técnica |
| CR-21 | PARCIALMENTE CONFIRMADO | Pendiente | TEST | Coexisten health checks institucionales y propio; colisión no demostrada. | `HealthcheckVESController.cs`, monitoreo | Documentar rutas, tags, estados y ownership. | Pruebas de endpoints y regresión. | API y operaciones |
| CR-22 | BLOQUEADO | Pendiente | DBA | Nombres de bases/SP cruzados sin conexión ni catálogos vivos. | `SCHEMA.md`, settings MAPI | Validar bases, esquemas, conexiones y propietarios. | Metadata SQL y prueba de conexión. | DBA e infraestructura |
| V-01 | CONFIRMADO | Pendiente | DOC | Código usa MUI 7; diseño histórico menciona MUI 5/6. | `package.json`, `DESIGN-SYSTEM.md` | Alinear documentación con versión efectiva. | Revisión visual y de APIs. | Documentación/UI |
| V-02 | PARCIALMENTE CONFIRMADO | Pendiente | TEST | Manifest y HTML existen; correspondencia con UI no verificada. | `DESIGN-HANDOFF.md`, manifest, HTML | Comparar pantallas, tokens e interacciones. | Revisión visual y Playwright. | UI |
| V-03 | PARCIALMENTE CONFIRMADO | Pendiente | SEC | Prototipo tiene comportamiento ilustrativo; UI usa GAUDI real. | `LOGIN-SPEC.md`, `Autenticacion.jsx`, `LandingGaudi.jsx` | Separar prototipo de autenticación productiva. | Login, callback, expiración y logout. | Seguridad/UI |
| V-04 | BLOQUEADO | Pendiente | TEST | La conformidad histórica WCAG no tiene medición actual. | `USABILIDAD.md`, UI actual | Auditar teclado, contraste y lector. | axe/Playwright y pruebas manuales. | UX |
| V-05 | BLOQUEADO | Pendiente | TEST | Auditoría npm documentada es histórica; no hay auditoría actual. | `Pendientes-npm-audit.md`, `package-lock.json` | Ejecutar auditoría solo consulta. | `npm audit --json`, sin `fix`. | Dependencias |
| V-06 | CONFIRMADO | Pendiente | SEC | Existe `ENCRYPTION_KEY` en `.env`; falta determinar exposición efectiva. | `.env`, `vite.config.mjs`, pipeline | Retirar secreto del repositorio y bundle. | Revisión de uso, historial y bundle. | Seguridad y CI/CD |
| V-07 | PARCIALMENTE CONFIRMADO | Pendiente | SEC | Botonera consulta opciones; API usa `[Authorize]`; BD no verificada. | `Botonera.jsx`, `DocumentosController.cs`, seguridad | Probar autorización server-side permitida/denegada. | Usuarios reales autorizados y no autorizados. | Seguridad |
| V-08 | CONFIRMADO | Pendiente | OPS | Builds de pruebas/producción incrementan versión. | `package.json`, scripts, pipeline | Documentar efecto y separar build reproducible. | Build controlado en CI/copia. | CI/CD |
| V-09 | DESCARTADO | Pendiente | NONE | Los artefactos citados existen; la ausencia histórica no aplica. | Manifest, HTML, `mui-theme.js`, `AGENT.md` | No crear reemplazos; actualizar referencia si corresponde. | Verificación de enlaces. | No para técnica |
| V-10 | CONFIRMADO | Pendiente | TEST | `react-router-dom` es v6; migración v7 es deuda, no vulnerabilidad demostrada. | `package.json`, `Pendientes-npm-audit.md` | Evaluar migración sin aplicarla automáticamente. | Navegación, callback GAUDI y advisories. | Dependencias/UI |
| V-11 | BLOQUEADO | Pendiente | DOC | Hay copias de `base-standards.md`; falta fuente normativa única. | `docs/base-standards.md`, `docs1/` | Comparar diferencias y declarar ownership. | Revisión de diffs y consumidores. | Gobernanza |
| V-12 | PARCIALMENTE CONFIRMADO | Pendiente | DOC | Coexisten MUI, Bootstrap y CSS; conflicto visual no demostrado. | `temaVes.js`, `ves-tokens.css`, `package.json` | Documentar ownership sin migración global. | Regresión visual. | UI |
| V-13 | BLOQUEADO | Pendiente | TEST | No hay medición actual de contraste ni touch targets. | `DESIGN-SYSTEM.md`, temas, componentes | Medir objetivos WCAG. | axe, contraste y viewport matrix. | UX |
| V-14 | PARCIALMENTE CONFIRMADO | Pendiente | OPS | `vite.config.mjs` usa `NODE_CONFIG_ENV`; valores desplegados no verificados. | `vite.config.mjs`, `config/*.json`, `Deploy.md` | Comparar configuración CI/CD por ambiente. | Build y artefacto publicado. | Despliegue |
| V-15 | PARCIALMENTE CONFIRMADO | Pendiente | SEC | Prototipo describe sesión; autorización real depende de GAUDI/API. | `LOGIN-SPEC.md`, `Autenticacion.jsx`, `UsuarioController.cs` | Documentar expiración, logout y sesión real. | Token expirado y sesión invalidada. | Seguridad |
| V-16 | BLOQUEADO | Pendiente | OPS | No se verificó carga automática de instrucciones. | `AGENT.md`, `.github/instructions`, settings | Validar precedencia y activación. | Prueba controlada del agente. | Herramientas |
| V-17 | PARCIALMENTE CONFIRMADO | Pendiente | TEST | Hay Vitest/RTL; no hay evidencia de E2E completa ni ejecución reciente. | `package.json`, tests UI | Ejecutar pruebas focalizadas y documentar cobertura. | Vitest, cobertura y Playwright. | Pruebas |
| V-18 | PARCIALMENTE CONFIRMADO | Pendiente | DOC | Módulos existen; documentación mezcla fechas y alcances. | `src/`, `SPEC.md`, README UI | Actualizar inventario contra árbol actual. | Revisión de rutas y módulos. | Documentación |
| V-DAT-01 | BLOQUEADO | Pendiente | DBA | Caducidad documentada, pero SP y datos no verificados. | `DocumentoConsultaDA.cs`, `data-model.md`, SQL | Confirmar listado y apertura. | Datos sintéticos y API/MAPI. | Producto/DBA |
| V-DAT-02 | PARCIALMENTE CONFIRMADO | Pendiente | DBA | Tipos, nulabilidad, FK y longitudes documentados; falta DDL vivo. | `data-model.md`, `SCHEMA.md` | Comparar documentación con DDL. | Metadata SQL autorizada. | DBA |
| V-DAT-03 | PARCIALMENTE CONFIRMADO | Pendiente | TEST | DTO y mapeos existen; serialización y consumidores completos no verificados. | Controllers, abstracciones, SG, UI | Generar contrato verificable. | Contract tests y JSON snapshots. | API/UI |
| V-DAT-04 | PARCIALMENTE CONFIRMADO | Pendiente | DBA | DA invoca los cuatro SP documentales; versión/firma efectiva no probadas. | `DocumentoConsultaDA.cs`, `SCHEMA.md` | Verificar SP en la BD autorizada. | Consulta DBA e integración. | DBA |
| V-DAT-05 | BLOQUEADO | Pendiente | DBA | `ARCHIVO_ADJUNTO` y `Estado` aparecen como conceptos históricos. | Documentación legacy, `SCHEMA.md` | Separar histórico de vigente. | Diseño y DDL. | Producto/DBA |
| V-DAT-06 | BLOQUEADO | Pendiente | DBA | No se confirmó `BDSupen`, `BSSupen` y variantes por ambiente. | Settings MAPI, `SCHEMA.md` | Confirmar bases y connection strings. | Configuración y conexión. | Infraestructura/DBA |
| V-DAT-07 | PARCIALMENTE CONFIRMADO | Pendiente | DBA | API limita 10 MB y extensiones; persistencia requiere DDL. | `DocumentosController.cs`, `data-model.md` | Alinear DB, API, preview y descarga. | Archivos por tamaño y MIME. | Producto/DBA |
| V-DAT-08 | PARCIALMENTE CONFIRMADO | Pendiente | SEC | UI consulta opciones y API exige autorización; BD no verificada. | `Botonera.jsx`, controllers, legacy | Probar matriz de permisos. | Usuarios permitidos y denegados. | Seguridad |
| V-DAT-09 | BLOQUEADO | Pendiente | DBA | No hay metadata viva de relaciones y perfiles de seguridad. | Legacy, `SCHEMA.md` | Obtener modelo y propietario. | Consulta DBA. | DBA |
| V-DAT-10 | BLOQUEADO | Pendiente | DBA | Semántica de `@codigoFondo=''` frente a `NULL` no verificada. | `SCHEMA.md`, SP | Confirmar contrato y regresión. | Prueba SQL autorizada. | DBA |
| V-T01 | PARCIALMENTE CONFIRMADO | Pendiente | CODE | Controller usa GET/query; otras fuentes describen otra ruta/método. | `UsuarioController.cs`, `api-spec.yml` | Elegir contrato único y sincronizar consumidores. | HTTP real y contract test. | API |
| V-T02 | CONFIRMADO | Pendiente | CODE | Endpoint define extensiones, MIME y 10 MB; preview/descarga/carga no están separadas formalmente. | `DocumentosController.cs`, `api-spec.yml` | Definir límites por operación. | MIME, tamaños y headers. | Producto/seguridad |
| V-T03 | PARCIALMENTE CONFIRMADO | Pendiente | SEC | Handler, settings y `[Authorize]` observables; ambientes efectivos no. | Handler, Startup, settings, `SPEC.md` | Crear matriz de autenticación. | Pruebas por ambiente. | Seguridad |
| V-T04 | PARCIALMENTE CONFIRMADO | Pendiente | TEST | Existe `/healthcheckVES`, versión 1.0 y 200/503; ruta desplegada no verificada. | `HealthcheckVESController.cs`, versionado | Documentar ruta, query, payload y estados. | HTTP del servicio. | Operaciones |
| V-T05 | PARCIALMENTE CONFIRMADO | Pendiente | DBA | DTO/SP documentados; estados de BD y caducidad siguen pendientes. | `data-model.md`, `SCHEMA.md` | Consolidar contrato vigente. | Contract tests y datos controlados. | API/DBA |
| V-T06 | PARCIALMENTE CONFIRMADO | Pendiente | DOC | `api-spec.yml` cubre rutas principales; cobertura total no verificada. | `api-spec.yml`, controllers | Comparar OpenAPI con runtime. | Validación OpenAPI y contracts. | Documentación API |
| V-T07 | PARCIALMENTE CONFIRMADO | Pendiente | DOC | READMEs, package, `.csproj`, scripts y AGENT existen; comandos/ramas no completos. | `development_guide.md`, READMEs, scripts | Consolidar guía vigente. | Validación en entorno limpio. | Documentación |
| V-T08 | PARCIALMENTE CONFIRMADO | Pendiente | TEST | OpenSpec y Playwright disponibles; aliases y ejecución integral faltan. | `openspec/`, `openspec-tasks-mandatory-steps.md` | Documentar comandos y restricciones. | `openspec validate`, Playwright. | Tooling |
| V-T09 | BLOQUEADO | Pendiente | DOC | Solución WebForms histórica y correspondencia React no verificadas. | `READMEVES-webforms.md`, legado | Localizar legado y declarar alcance. | Revisión de solución legacy. | Arquitectura |
| V-T10 | PARCIALMENTE CONFIRMADO | Pendiente | DOC | Varias referencias existen; otras externas requieren validación. | `documentation-standards.md`, prototipo, docs | Corregir enlaces comprobados. | Verificación de enlaces. | Documentación |
| V-T11 | PARCIALMENTE CONFIRMADO | Pendiente | CODE | API define autorización, nombre, MIME, binario y tamaño; UX de descarga incompleta. | `DocumentosController.cs`, `Botonera.jsx`, OpenSpec HU-04 | Completar contrato y pruebas de descarga. | UI, API, MAPI y PF-04. | Producto/seguridad |

## Matriz de acciones documentales

| Grupo | IDs | Acción exclusivamente documental | Archivos potencialmente afectados | Condición para aplicar |
|---|---|---|---|---|
| Contratos | CR-05, V-T01, V-T06, V-T07 | Alinear rutas, DTOs, errores, OpenAPI y guía técnica después de confirmar runtime. | `docs/api-spec.yml`, `docs/data-model.md`, `ComoCrearUnNuevoEndpoint.md`, READMEs | Contrato aprobado y evidencia de API/MAPI |
| Seguridad | CR-01, CR-02, CR-03, CR-16, V-T03 | Documentar matriz por ambiente, perímetro, mTLS y health checks. | `SPEC.md`, `Deploy.md`, `VerificacionEntorno.md` | Evidencia efectiva de ambiente |
| Modelo documental | CR-14, CR-18, CR-19, CR-20, V-DAT-01..V-DAT-10, V-T05 | Separar hechos de inferencias, registrar propietario DBA y versión. | `SCHEMA.md`, `data-model.md` | Confirmación DBA |
| UI | V-01, V-09, V-10, V-11, V-12, V-18 | Corregir referencias de versión, enlaces y alcance de módulos. | `DESIGN-SYSTEM.md`, `DESIGN-HANDOFF.md`, `USABILIDAD.md`, READMEs | Comparación con árbol actual |
| Operación | CR-04, CR-08, CR-15, V-08, V-14, V-16, V-T08, V-T10 | Corregir instrucciones, fuentes y referencias comprobadas. | `Deploy.md`, `development_guide.md`, documentación de tooling | Evidencia reproducible |

## Matriz de acciones técnicas

| Tipo | IDs | Intervención mínima | No hacer todavía |
|---|---|---|---|
| SEC | CR-01, CR-02, CR-03, CR-13, CR-16, V-03, V-06, V-07, V-08, V-15, V-DAT-08, V-T03, V-T11 | Verificar autenticación, certificados, secretos, permisos y perímetro; corregir solo el control demostrado. | No desactivar seguridad, no cambiar JWT ni usar bypass para probar. |
| CODE | CR-05, V-T01, V-T02, V-T11 | Ajustar controllers, contratos o UI únicamente si las pruebas confirman una incompatibilidad. | No iniciar implementación de HU-04 desde esta matriz. |
| DBA | CR-07, CR-14, CR-17, CR-18, CR-19, CR-22, V-DAT-01..V-DAT-07, V-DAT-09, V-DAT-10, V-T05 | Obtener DDL, SP, permisos, bases y datos de prueba; cualquier SQL debe ser del DBA. | No alterar esquema, SP ni generar migraciones EF. |
| OPS | CR-08, CR-09, CR-10, V-08, V-14, V-16 | Verificar pipelines, certificados, settings efectivos, ramas y carga de instrucciones. | No desplegar ni cambiar pipelines o configuración. |
| TEST | CR-06, CR-21, V-02, V-04, V-05, V-10, V-13, V-17, V-T04, V-T08 | Ejecutar pruebas focalizadas, contract tests, A11y, npm audit de consulta y Playwright según autorización. | No declarar pruebas verdes sin reporte reproducible. |
| NONE | CR-11, CR-12, CR-20, V-09 | Conservar evidencia y cerrar solo cuando se registre la corroboración suficiente. | No crear cambios artificiales para esos IDs. |

## Hallazgos descartados y condiciones de cierre

| ID | Motivo preliminar | Condición para cambiar a cerrado |
|---|---|---|
| CR-11 | `FromSqlInterpolated` parametriza los códigos del flujo documental. | Informe SAST o revisión equivalente que confirme ausencia de concatenación insegura. |
| CR-12 | No se observó `Task.Run`; se usan operaciones EF asíncronas. | Revisión completa del alcance de DA y evidencia de que no existe el patrón cuestionado. |
| CR-20 | El orden editorial de `SCHEMA.md` no demuestra defecto técnico. | Revisión documental que confirme que todas las entradas están presentes y trazables. |
| V-09 | Los artefactos antes considerados ausentes sí existen. | Verificación de enlaces y actualización de la afirmación histórica. |

Estos hallazgos no deben cerrarse únicamente por inferencia: el cierre requiere
registrar la evidencia en la matriz operativa original y conservar la referencia
de la revisión.

## Verificaciones bloqueadas y responsables

| Responsable de evidencia | IDs principales | Evidencia necesaria |
|---|---|---|
| Seguridad/arquitectura | CR-01, CR-02, CR-03, CR-13, CR-16, V-03, V-06, V-07, V-15, V-DAT-08, V-T03 | Política JWT, perímetro, mTLS, secretos, usuarios y pruebas negativas |
| DBA | CR-07, CR-14, CR-17, CR-18, CR-19, CR-22, V-DAT-01..V-DAT-07, V-DAT-09, V-DAT-10, V-T05 | DDL, SP, esquemas, bases, permisos, datos y versión |
| Operaciones/infraestructura | CR-08, CR-10, V-14, V-16 | Configuración efectiva, certificados, pipelines y settings por ambiente |
| QA/automatización | CR-06, CR-21, V-02, V-04, V-05, V-13, V-17, V-T04, V-T08 | Reportes de pruebas, A11y, npm audit, health checks y Playwright |
| Arquitectura/documentación | CR-04, CR-05, CR-09, CR-15, CR-20, V-01, V-09, V-10, V-11, V-12, V-18, V-T01, V-T06, V-T07, V-T09, V-T10 | Fuente normativa, contratos aprobados, enlaces y alcance histórico |

## Plan de ejecución por fases

| Fase | Objetivo | IDs | Salida esperada | Dependencias |
|---|---|---|---|---|
| 0 | Preparar trazabilidad | Todos | Responsables, ambiente, evidencia requerida y autorización separada. | Ninguna |
| 1 | Resolver seguridad crítica | CR-01, CR-02, CR-03, CR-13, CR-16, V-03, V-06, V-07, V-15, V-DAT-08, V-T03 | Matriz de autenticación, mTLS, secretos y permisos. | Seguridad/infraestructura |
| 2 | Confirmar SQL y modelo | CR-07, CR-14, CR-17, CR-18, CR-19, CR-22, V-DAT-01..V-DAT-07, V-DAT-09, V-DAT-10, V-T05 | Evidencia DBA y contrato documental vigente. | Fase 1 cuando afecte autorización |
| 3 | Reconciliar contratos | CR-05, V-T01, V-T02, V-T04, V-T06, V-T11 | Contrato API/MAPI/UI confirmado y OpenAPI alineado. | Fases 1 y 2 |
| 4 | Verificar UI y calidad | V-01..V-05, V-10, V-12, V-13, V-17, V-18, CR-06, CR-21, V-T08 | Reportes de tests, A11y, dependencias y health checks. | Fase 3 |
| 5 | Verificar operación y gobernanza | CR-04, CR-08, CR-09, CR-10, CR-15, V-08, V-11, V-14, V-16, V-T07, V-T09, V-T10 | Fuente documental única y configuración operativa trazable. | Fases 1-4 |
| 6 | Cerrar o mantener bloqueos | Todos | Estados actualizados solo con evidencia y aprobación. | Todas las fases aplicables |

## Archivos exactos potencialmente modificables

La lista identifica candidatos, no autoriza cambios:

- `docs/MATRIZ_VERIFICACIONES_VES.md`
- `docs/api-spec.yml`
- `docs/data-model.md`
- `docs/base-standards.md`
- `docs/backend-standards.md`
- `docs/frontend-standards.md`
- `docs/documentation-standards.md`
- `docs/development_guide.md`
- `docs/openspec-tasks-mandatory-steps.md`
- `VES/Bccr.Supen.Ves.Api/Codigo/API/Extensiones/AutenticacionJwtSinValidarHandler.cs`
- `VES/Bccr.Supen.Ves.Api/Codigo/API/Startup.cs`
- `VES/Bccr.Supen.Ves.Api/Codigo/API/Controllers/Version1/DocumentosController.cs`
- `VES/Bccr.Supen.Ves.Api/Codigo/API/Controllers/Version1/HealthcheckVESController.cs`
- `VES/Bccr.Supen.Ves.Api/Codigo/API/Controllers/Version1/UsuarioController.cs`
- `VES/Bccr.Supen.Ves.Api/Codigo/API/Extensiones/RequestsHandlerSinCertificadoCliente.cs`
- `VES/Bccr.Supen.Ves.Api/Documentacion/Deploy.md`
- `VES/Bccr.Supen.Ves.Mapi/Codigo/DA/DocumentoConsultaDA.cs`
- `VES/Bccr.Supen.Ves.Mapi/Documentacion/SCHEMA.md`
- `VES/Bccr.Supen.Ves.Mapi/Documentacion/VerificacionEntorno.md`
- `VES/Bccr.Supen.Ves.UI/Codigo/package.json`
- `VES/Bccr.Supen.Ves.UI/Codigo/package-lock.json`
- `VES/Bccr.Supen.Ves.UI/Codigo/vite.config.mjs`
- `VES/Bccr.Supen.Ves.UI/Codigo/src/componentes/botones/Botonera.jsx`
- `VES/Bccr.Supen.Ves.UI/Codigo/.env`
- `VES/Bccr.Supen.Ves.UI/Prototipo-UI/DESIGN-SYSTEM.md`
- `VES/Bccr.Supen.Ves.UI/Prototipo-UI/DESIGN-HANDOFF.md`
- `VES/Bccr.Supen.Ves.UI/Documentacion/USABILIDAD.md`
- `VES/Bccr.Supen.Ves.UI/Documentacion/Pendientes-npm-audit.md`

No se propone modificar SQL, certificados, pipelines, Azure Boards ni
configuración de ambientes dentro de este documento.

## Criterios de aceptación y validación

Un ID podrá pasar de `Pendiente` a un estado resuelto solamente cuando:

1. Conserva su identificador original y su evidencia histórica.
2. Tiene ambiente, fecha, responsable y fuente de evidencia identificados.
3. La resolución distingue documentación, código, seguridad, DBA, operaciones y
   pruebas.
4. Las pruebas requeridas producen un resultado reproducible.
5. Los contratos API/MAPI/UI y `docs/api-spec.yml` quedan consistentes cuando
   corresponda.
6. Las pruebas SQL no alteran esquema ni procedimientos sin autorización DBA.
7. Los cambios de seguridad no se validan mediante bypass.
8. Los estados de Azure Boards solo se actualizan con autorización específica y
   evidencia de cierre.
9. Los hallazgos parcialmente confirmados conservan explícitamente sus
   condiciones pendientes.
10. Los bloqueos permanecen abiertos si no se entrega la evidencia externa
    requerida.

## Estado de esta propuesta

Este documento es un plan de resolución y no ejecuta ninguna corrección. La
implementación de código, cambios de configuración, pruebas con efectos
secundarios, consultas SQL, modificaciones de Azure DevOps o cierre de
verificaciones requiere aprobación específica posterior.
