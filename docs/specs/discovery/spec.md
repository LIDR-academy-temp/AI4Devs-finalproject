# discovery Specification

## Purpose

Llena la biblioteca y la mantiene viva sin pegar URLs: importa las estrellas de la cuenta de GitHub de cada persona y, con las historias siguientes, sigue cuántas estrellas ganan los repositorios y propone los que están en tendencia en sus temas. Es la capability que responde «¿qué me interesó en GitHub, y qué está pasando en lo que sigo?».

Historias: RGM-15 (importar estrellas), RGM-16 (refresco diario) y RGM-17 (tendencias por temática), adelantadas de R2 por [ADR-0014](../../adr/0014-descubrimiento-adelantado-sin-oauth.md). Hoy está construida RGM-15.

## Requirements

### Requirement: Importar mis estrellas de GitHub

El sistema SHALL aceptar en `PUT /api/v1/github-connection` un usuario de GitHub (`octocat`, `@octocat` o `https://github.com/octocat`), SHALL comprobar con GitHub que existe antes de guardar nada, y SHALL responder `202` con la conexión en estado `QUEUED` y el login tal como lo escribe GitHub, sin esperar a importar. Las estrellas públicas de ese usuario SHALL entrar en la biblioteca de la cuenta de la sesión con origen `github-star`, de la más antigua a la más reciente, y NO SHALL pedirse ninguna contraseña ni credencial de GitHub a la persona.

#### Scenario: Conectar

- **WHEN** se envía `PUT /api/v1/github-connection` con `{"username": "@ada-gh"}` y sesión
- **THEN** la respuesta es `202` con `{"data": {"username": "Ada-GH", "status": "QUEUED", "starredCount": null, "importedCount": null, "truncated": false, "lastSyncedAt": null}}`, y hay una sola sincronización en cola aunque se repita la petición

#### Scenario: La sincronización llena la biblioteca

- **WHEN** termina la sincronización de una cuenta conectada a un usuario con tres estrellas
- **THEN** la biblioteca de esa cuenta tiene los tres repositorios con origen `github-star`, la conexión pasa a `SYNCED` con `starredCount` 3, `importedCount` 3 y `lastSyncedAt`, y la biblioteca de las demás cuentas no cambia

#### Scenario: Sincronizar otra vez

- **WHEN** se sincroniza de nuevo sin estrellas nuevas
- **THEN** no se duplica ninguna entrada y `importedCount` es 0

#### Scenario: Usuario que GitHub no conoce

- **WHEN** se envía un usuario que no existe en GitHub
- **THEN** la respuesta es `404` con `{"errors": [{"message": "GitHub no conoce ese usuario"}]}`, y no se guarda ni se encola nada

#### Scenario: Nombre que GitHub no admite

- **WHEN** se envía `{"username": "ada/../repos"}`
- **THEN** la respuesta es `422` sobre `username`, y no se llama a GitHub

#### Scenario: GitHub limita

- **WHEN** GitHub responde por límite de peticiones al conectar
- **THEN** la respuesta es `429`; si ocurre durante la sincronización, la conexión queda `FAILED` y el trabajo no se reintenta antes de que pase la ventana que declaró GitHub

### Requirement: La conexión es de la cuenta

El sistema SHALL devolver en `GET /api/v1/github-connection` únicamente la conexión de la cuenta de la sesión, o `null`, y NO SHALL exponer el usuario de GitHub ni el estado de la sincronización de otra cuenta. `DELETE /api/v1/github-connection` SHALL borrar solo la conexión de la cuenta de la sesión y responder `204`; sin conexión, `404`. Lo que ya entró en la biblioteca SHALL quedarse al desconectar.

#### Scenario: Otra cuenta

- **WHEN** Ada conectó `ada-gh` y Grace pide `GET /api/v1/github-connection` o `DELETE`
- **THEN** Grace lee `{"data": null}`, su `DELETE` es `404`, y la conexión de Ada sigue igual

#### Scenario: Desconectar

- **WHEN** Ada envía `DELETE /api/v1/github-connection`
- **THEN** la respuesta es `204`, la lectura siguiente es `{"data": null}` y un segundo `DELETE` es `404`

#### Scenario: Sin sesión

- **WHEN** cualquiera de las tres operaciones llega sin sesión
- **THEN** la respuesta es `401` y ningún dato

### Requirement: El corpus no pide a GitHub lo que ya tiene

La sincronización SHALL usar los datos del listado de estrellas para crear o actualizar el repositorio global, sin una petición por repositorio, y SHALL encolar la metadata completa (README, lenguajes, release) y el análisis de IA solo de los repositorios que el sistema no conocía. Se SHALL importar como máximo las 1 000 estrellas más recientes, y la conexión SHALL decirlo con `truncated: true`.

#### Scenario: Repositorio ya conocido

- **WHEN** una de las estrellas es un repositorio que ya está en el corpus
- **THEN** no se encola su importación ni su análisis, y conserva su README

#### Scenario: Repositorio nuevo

- **WHEN** una estrella es un repositorio que el sistema no conocía
- **THEN** se encola su importación; al completarse tiene README y lenguajes, y su análisis queda `PENDING` y en cola con la IA activa, o `DISABLED` con la IA apagada

#### Scenario: Repositorio que ya no existe

- **WHEN** GitHub ya no conoce un repositorio encolado para importar
- **THEN** se queda con los datos del listado y el trabajo termina sin error

### Requirement: La pantalla de estrellas

La interfaz SHALL ofrecer en la biblioteca un campo «Importa tus estrellas de GitHub» que diga que no se pide contraseña. Con la conexión hecha SHALL mostrar el usuario, el número de estrellas, cuántas entraron nuevas y cuándo se sincronizó, SHALL actualizarse sola mientras la sincronización esté en cola o en curso, y SHALL permitir «Sincronizar ahora» y «Desconectar».

#### Scenario: Importar desde la pantalla

- **WHEN** la persona escribe su usuario y pulsa «Importar»
- **THEN** ve «Importando tus estrellas…», y al terminar «N estrellas · M nuevas en tu biblioteca · sincronizado hoy» y las tarjetas en la lista, sin recargar
