# Tickets de trabajo

Un ticket concreta una unidad de trabajo verificable: qué hay que hacer, cómo se acepta y cómo se valida (ADR-0158). No define el comportamiento de la app: eso está en su RF (`docs/requisitos/`).

- **Un fichero por ticket:** `doc-<área>-<NN>-<descripción>.md`, con el título `# DOC-<ÁREA>-<NN> — <qué>`.
- **Su RF, solo en el ticket:** `- **RF:**` enlaza el RF o los RF a los que sirve, o dice `Transversal` si afecta a varias capacidades o a la entrega. Los RF que no forman parte de esta copia enlazan al repositorio de la app.
- **Su estado, con una de estas palabras:** `pendiente`, `en curso`, `hecho` o `descartado`, y si hace falta, tras « — », lo que falta.
- **Lo que impide publicar** no se copia aquí: está en [antes-de-produccion.md](../antes-de-produccion.md), y el ticket enlaza su fila en «Origen».

| Ticket | Qué | RF | Estado |
| --- | --- | --- | --- |
| [DOC-BE-01](doc-be-01-backend-de-mini-webs.md) | Backend de mini webs | [RF-12](../requisitos/rf-12-publicar-una-mini-web.md), [RF-13](../requisitos/rf-13-gestionar-lo-publicado.md), [RF-14](../requisitos/rf-14-ver-la-mini-web-sin-instalar.md), [RF-15](../requisitos/rf-15-subida-que-no-se-pierde.md) | pendiente |
| [DOC-DB-01](doc-db-01-migraciones-sqlite-recuperables.md) | Migraciones SQLite recuperables | Transversal | pendiente |
| [DOC-DEV-01](doc-dev-01-entorno-de-desarrollo-reproducible.md) | Entorno de desarrollo reproducible | Transversal | hecho |
| [DOC-FE-01](doc-fe-01-consentimiento-de-cerca-revocable.md) | Consentimiento de Cerca revocable | [RF-05](https://github.com/palices/daspot/blob/develop/docs/requisitos/rf-05-ver-los-spots-en-el-mapa.md) | pendiente |
| [DOC-FE-02](doc-fe-02-sincronizar-mapa-y-panel.md) | Sincronizar mapa y panel | [RF-03](../requisitos/rf-03-crear-spots.md), [RF-08](../requisitos/rf-08-crear-un-spot-desde-el-mapa.md) | en curso |
| [DOC-FE-03](doc-fe-03-actualizar-guardados-despues-de-cerca.md) | Actualizar Guardados después de Cerca | [RF-05](https://github.com/palices/daspot/blob/develop/docs/requisitos/rf-05-ver-los-spots-en-el-mapa.md) | en curso |
| [DOC-FE-04](doc-fe-04-hacer-coherente-la-navegacion-de-miniaturas.md) | Hacer coherente la navegación de miniaturas | [RF-05](https://github.com/palices/daspot/blob/develop/docs/requisitos/rf-05-ver-los-spots-en-el-mapa.md), [RF-16](../requisitos/rf-16-guardar-una-ruta.md) | hecho |
| [DOC-FE-05](doc-fe-05-coordinar-gestos-del-visor.md) | Coordinar gestos del visor | [RF-06](../requisitos/rf-06-historia-de-un-spot.md) | hecho |
| [DOC-FE-06](doc-fe-06-recolocar-el-foco-del-tutorial.md) | Recolocar el foco del tutorial | [RF-21](https://github.com/palices/daspot/blob/develop/docs/requisitos/rf-21-tutorial.md) | hecho |
| [DOC-FE-07](doc-fe-07-notificacion-fiable-de-la-marcha.md) | Notificación fiable de la marcha | [RF-18](../requisitos/rf-18-sigueme.md) | en curso |
| [DOC-FE-08](doc-fe-08-evitar-que-el-teclado-tape-ajustes.md) | Evitar que el teclado tape Ajustes | Transversal | descartado |
| [DOC-GPS-01](doc-gps-01-mostrar-perdida-de-senal-sin-perder-la-ruta.md) | Mostrar pérdida de señal sin perder la ruta | [RF-18](../requisitos/rf-18-sigueme.md) | en curso |
| [DOC-I18N-01](doc-i18n-01-mantener-el-idioma-en-avisos-y-errores.md) | Mantener el idioma en avisos y errores | Transversal | en curso |
| [DOC-PERF-01](doc-perf-01-medir-memoria-de-global-en-release.md) | Medir memoria de Global en release | [RF-02](../requisitos/rf-02-global-en-el-mapa.md), [RF-06](../requisitos/rf-06-historia-de-un-spot.md) | en curso |
| [DOC-QA-01](doc-qa-01-cerrar-diagnosticos-de-ubicacion-de-medios.md) | Cerrar diagnósticos de ubicación de medios | [RF-02](../requisitos/rf-02-global-en-el-mapa.md) | en curso |
