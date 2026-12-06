# Tickets de trabajo

Cada ticket tiene su propio fichero dentro de [tickets/](tickets/). El ticket concreta el trabajo, la validación y la evidencia; debajo del RF de cada spec queda enlazado cuando existe una relación directa. Los tickets transversales se mantienen fuera de una historia concreta.

| ID | Ticket | Historia relacionada | Fichero |
| --- | --- | --- | --- |
| DOC-BE-01 | Backend de mini webs | Transversal | [Abrir ticket](tickets/doc-be-01-backend-de-mini-webs.md) |
| DOC-FE-01 | Consentimiento de Cerca revocable | Transversal | [Abrir ticket](tickets/doc-fe-01-consentimiento-de-cerca-revocable.md) |
| DOC-DB-01 | Migraciones SQLite recuperables | [HU-01](historias/hu-01-ver-global-en-el-mapa.md), [HU-02](historias/hu-02-crear-y-completar-un-spot.md) | [Abrir ticket](tickets/doc-db-01-migraciones-sqlite-recuperables.md) |
| DOC-FE-02 | Sincronizar mapa y panel | [HU-02](historias/hu-02-crear-y-completar-un-spot.md), [HU-04](historias/hu-04-mantener-mapa-y-panel-sincronizados.md) | [Abrir ticket](tickets/doc-fe-02-sincronizar-mapa-y-panel.md) |
| DOC-FE-03 | Actualizar Guardados después de Cerca | [HU-04](historias/hu-04-mantener-mapa-y-panel-sincronizados.md), [HU-05](historias/hu-05-ver-inmediatamente-lo-guardado-desde-cerca.md) | [Abrir ticket](tickets/doc-fe-03-actualizar-guardados-despues-de-cerca.md) |
| DOC-GPS-01 | Mostrar pérdida de señal sin perder la ruta | [HU-03](historias/hu-03-registrar-una-salida.md), [HU-06](historias/hu-06-entender-una-ruta-con-perdida-de-senal-gps.md) | [Abrir ticket](tickets/doc-gps-01-mostrar-perdida-de-senal-sin-perder-la-ruta.md) |
| DOC-FE-04 | Hacer coherente la navegación de miniaturas | [HU-07](historias/hu-07-interactuar-con-miniaturas-y-recorridos.md) | [Abrir ticket](tickets/doc-fe-04-hacer-coherente-la-navegacion-de-miniaturas.md) |
| DOC-FE-05 | Coordinar gestos del visor | [HU-08](historias/hu-08-ampliar-una-foto-en-el-visor.md) | [Abrir ticket](tickets/doc-fe-05-coordinar-gestos-del-visor.md) |
| DOC-FE-06 | Recolocar el foco del tutorial | [HU-09](historias/hu-09-seguir-un-tutorial-bien-colocado.md) | [Abrir ticket](tickets/doc-fe-06-recolocar-el-foco-del-tutorial.md) |
| DOC-I18N-01 | Mantener el idioma en avisos y errores | [HU-10](historias/hu-10-recibir-avisos-en-el-idioma-elegido.md) | [Abrir ticket](tickets/doc-i18n-01-mantener-el-idioma-en-avisos-y-errores.md) |
| DOC-FE-07 | Notificación fiable de la marcha | [HU-11](historias/hu-11-ver-y-recuperar-el-estado-de-una-marcha.md) | [Abrir ticket](tickets/doc-fe-07-notificacion-fiable-de-la-marcha.md) |
| DOC-FE-08 | Evitar que el teclado tape Ajustes | Transversal | [Abrir ticket](tickets/doc-fe-08-evitar-que-el-teclado-tape-ajustes.md) |
| DOC-PERF-01 | Medir memoria de Global en release | [HU-01](historias/hu-01-ver-global-en-el-mapa.md) | [Abrir ticket](tickets/doc-perf-01-medir-memoria-de-global-en-release.md) |
| DOC-QA-01 | Cerrar diagnósticos de ubicación de medios | [HU-01](historias/hu-01-ver-global-en-el-mapa.md) | [Abrir ticket](tickets/doc-qa-01-cerrar-diagnosticos-de-ubicacion-de-medios.md) |
| DOC-DEV-01 | Entorno de desarrollo reproducible | Transversal | [Abrir ticket](tickets/doc-dev-01-entorno-de-desarrollo-reproducible.md) |

Los tickets transversales no se fuerzan dentro de una historia: se validan contra el PRD, las specs, los ADR y los tests que correspondan.
