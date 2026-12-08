# Capability: `discovery`

Importa las estrellas de GitHub de cada persona a su biblioteca, sin contraseña: escribe su usuario, el worker lee su lista pública de estrellas y las tarjetas aparecen solas (RGM-15). Cada día pone al día lo guardado, sincroniza otra vez las estrellas y dice cuántas ganó cada repositorio en la última semana (RGM-16). Con RGM-17 llegarán las tendencias por temática ([ADR-0014](../../adr/0014-descubrimiento-adelantado-sin-oauth.md)).

> **Dónde está la verdad.** Las reglas viven en [`docs/specs/discovery/spec.md`](../../specs/discovery/spec.md) y este README no las repite: enlaza a cada una y dice dónde está implementada. Si algo de aquí y la spec no concuerdan, manda la spec.

## Route Handlers

En `apps/web/src/app/api/v1/github-connection/route.ts`, envueltos en `handle()`. Contrato en [`docs/api/openapi.json`](../../api/openapi.json).

| Método y ruta                      | Entrada                                                                                         | Devuelve                                                                              | Sesión |
| ---------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------ |
| `GET /api/v1/github-connection`    | -                                                                                               | `200 { data: GitHubConnection \| null }`                                              | sí     |
| `PUT /api/v1/github-connection`    | `githubConnectionBodySchema`: `username` (`octocat`, `@octocat` o `https://github.com/octocat`) | `202 { data: GitHubConnection }` en `QUEUED`; `404` usuario desconocido; `422`; `429` | sí     |
| `DELETE /api/v1/github-connection` | -                                                                                               | `204`; `404` sin conexión                                                             | sí     |

`PUT` valida el cuerpo, pasa por el rate limit (`github-connection:<userId>`) y solo entonces pregunta a GitHub por el usuario. Volver a enviarlo con el mismo usuario es «sincronizar ahora»; con otro, cambia la conexión.

`GET /api/v1/repositories`, `GET /api/v1/repositories/:id` y `GET /api/v1/search` llevan además `repository.starsGained` (`starsGainedSchema`): `{ stars, days }` o `null`. Lo calcula `starsGained` de `@rgm/db` para toda la página en una consulta.

## Server Actions

Ninguna. La pantalla llama a `api.connectGitHub` y `api.disconnectGitHub` (`src/lib/api.ts`).

## Trabajos del worker

| Tipo                 | Lo encola                                           | Dónde                                                 | Qué hace                                                                                                                                                                                                                                |
| -------------------- | --------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SYNC_GITHUB_STARS`  | `connectGitHub`, uno por cuenta mientras espere     | `apps/worker/src/stars.ts` · `syncGitHubStarsJob`     | Lista hasta 1 000 estrellas (`listStarred`, páginas de 100 por `Link`), crea o actualiza cada repositorio global con los datos del listado y lo añade a la biblioteca con `source = 'github-star'`, de la más antigua a la más reciente |
| `IMPORT_REPOSITORY`  | `syncGitHubStarsJob`, solo para repositorios nuevos | `apps/worker/src/stars.ts` · `importRepositoryJob`    | Pide la metadata completa (README, lenguajes, release), actualiza `search_vector` y deja el análisis `PENDING` con `ANALYZE_REPOSITORY` en cola, o `DISABLED` con la IA apagada                                                         |
| `REFRESH_REPOSITORY` | `scheduleRefresh`                                   | `apps/worker/src/refresh.ts` · `refreshRepositoryJob` | Una llamada a GitHub (`fetchRepositorySummary`); README, lenguajes y release solo si hubo push. Deja la foto del día, actualiza `search_vector` y, si hubo push, encola `GENERATE_EMBEDDING`. No pide análisis de IA                    |

**El programador** (`scheduleRefresh`, en el mismo fichero) corre en el bucle del worker cada diez minutos, y no corre sin `GITHUB_TOKEN` salvo con `GITHUB_FAKE=1`. Cada pasada encola hasta 20 `REFRESH_REPOSITORY` de repositorios que alguien guarda y llevan más de un día sin datos, y hasta 2 `SYNC_GITHUB_STARS` de conexiones `SYNCED` o `FAILED` que llevan más de un día sin tocarse. Las cuentas del cupo están junto a `REFRESH_PER_PASS`.

## Pantallas

| Ruta                            | Fichero                                                                                                          | Qué hace                                                                                                                                                                                                                                                                       |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/library`                      | `components/github-stars-panel.tsx`                                                                              | Sin conexión, el campo «Importa tus estrellas de GitHub»; con ella, usuario, estrellas, nuevas y última sincronización, que las nuevas entran solas una vez al día, con «Sincronizar ahora» y «Desconectar». Se relee sola mientras está en cola o en curso (`AnalysisPoller`) |
| `/library`, `/repositories/:id` | `components/repository-card.tsx` (`starsGainedText`, `starsGainedClass`), `app/(app)/repositories/[id]/page.tsx` | «+N estrellas en D días» bajo las estrellas en la tarjeta y junto a ellas en el detalle; en el color de acento si crecen y atenuado si no; nada si `starsGained` es `null`                                                                                                     |

## Reglas que no se ven en el contrato

| Regla                                                                                              | Requisito de la spec                       | Dónde vive                                                    | Prueba                                                                                                                                                                                                                                                 |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| La conexión se lee, se cambia y se borra solo por el `userId` de la sesión                         | La conexión es de la cuenta                | `modules/discovery/github-connection.ts`                      | `github-connection.test.ts` · «la conexión es de la cuenta: otra cuenta lee null y no puede desconectarla»; mutación `ADR-0014`                                                                                                                        |
| La sincronización escribe solo en la biblioteca de la cuenta del trabajo                           | La sincronización llena la biblioteca      | `syncGitHubStarsJob` (`payload.userId`)                       | `estrellas.test.ts` · «mete las estrellas en la biblioteca de la cuenta, de la más antigua a la más reciente»                                                                                                                                          |
| No se encola una segunda sincronización mientras otra espera                                       | Conectar                                   | `connectGitHub` (`payload->>'userId'` en `QUEUED`)            | `github-connection.test.ts` · «conectar responde 202 con el login de GitHub y encola una sola sincronización»                                                                                                                                          |
| El nombre se valida antes de llamar a GitHub                                                       | Nombre que GitHub no admite                | `githubConnectionBodySchema` + `parseBody`                    | `github-connection.test.ts` · «un nombre que GitHub no admite es 422 sobre username, antes de llamar a GitHub»; `schemas.test.ts`                                                                                                                      |
| Sin petición por repositorio; README, lenguajes y análisis solo para lo que el corpus no conocía   | El corpus no pide a GitHub lo que ya tiene | `syncGitHubStarsJob` (`upsertRepository` devuelve `inserted`) | `estrellas.test.ts` · «no pide a GitHub repositorio por repositorio...», «sincronizar otra vez no duplica nada...»                                                                                                                                     |
| El límite de GitHub deja la conexión `FAILED` y la cola no reintenta antes de la ventana declarada | GitHub limita                              | `GitHubRateLimitError.retryAfter`, `failJob`                  | `estrellas.test.ts` · «si GitHub limita...»; `rest.test.ts` · «el límite lleva la fecha en que acaba su ventana, para que la cola no reintente antes»; `cola.test.ts` · «un error con retryAfter (la ventana de GitHub) fija esa fecha, no el backoff» |
| Paginación por la cabecera `Link` y recorte a 1 000 con `truncated`                                | El corpus no pide a GitHub lo que ya tiene | `RestGitHubProvider.listStarred`                              | `rest.test.ts` · `RestGitHubProvider · estrellas`                                                                                                                                                                                                      |
| Sin push nuevo, el refresco es una llamada y no toca el README                                     | Refresco diario                            | `refreshRepositoryJob`                                        | `refresco.test.ts` · «sin push nuevo, una sola llamada a GitHub...»; `rest.test.ts` · «el resumen para el refresco diario es una sola llamada...»; mutación `RGM-16-una-llamada`                                                                       |
| El refresco no gasta IA                                                                            | Refresco diario                            | `refreshRepositoryJob`                                        | `refresco.test.ts` · «con un push nuevo trae README y lenguajes y encola el embedding, sin pedir análisis de IA»                                                                                                                                       |
| Solo se refresca lo que alguien guarda, del más atrasado al más reciente y hasta el cupo           | El cupo de GitHub                          | `scheduleRefresh`                                             | `refresco.test.ts` · «encola lo que alguien guarda...»; mutación `RGM-16-solo-lo-guardado`                                                                                                                                                             |
| Lo intentado en las últimas 24 horas no se vuelve a pedir, aunque GitHub no lo encontrara          | El cupo de GitHub                          | `scheduleRefresh`                                             | `refresco.test.ts` · «lo que se intentó en las últimas 24 horas...»; mutación `RGM-16-una-vez-al-dia`                                                                                                                                                  |
| Las estrellas ganadas son de la última semana con datos de hoy o de ayer, nunca de otra            | Estrellas ganadas                          | `starsGained` (`@rgm/db`)                                     | `fotos.test.ts` (4); `estrellas-ganadas.test.ts` por la API; mutación `RGM-16-fotos-viejas`                                                                                                                                                            |

Desconectar no borra lo importado: ya es de la biblioteca. No se guarda ninguna credencial de la persona; las llamadas usan el `GITHUB_TOKEN` del servidor.

## Ejecutar y probar

```bash
docker compose -f docker/docker-compose.yml up -d postgres
pnpm test -- github-connection estrellas   # integración con dos cuentas contra la base de pruebas
pnpm test -- rest schemas                  # proveedor con fetch grabado y validación del usuario
pnpm test -- refresco fotos estrellas-ganadas   # refresco, programador y estrellas ganadas
```

Con `GITHUB_FAKE=1`, el proveedor falso conoce al usuario `ada-gh` (tres estrellas), responde `404` a cualquier otro y límite a `limite`. Una prueba puede darle otros datos (`new FakeGitHubProvider(fixtures)`) para simular que un repositorio ganó estrellas o recibió un push.
