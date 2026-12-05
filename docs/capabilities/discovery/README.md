# Capability: `discovery`

Importa las estrellas de GitHub de cada persona a su biblioteca, sin contraseña: escribe su usuario, el worker lee su lista pública de estrellas y las tarjetas aparecen solas. Con RGM-16 y RGM-17 llegarán el refresco diario y las tendencias por temática ([ADR-0014](../../adr/0014-descubrimiento-adelantado-sin-oauth.md)).

> **Dónde está la verdad.** Las reglas viven en [`docs/specs/discovery/spec.md`](../../specs/discovery/spec.md) y este README no las repite: enlaza a cada una y dice dónde está implementada. Si algo de aquí y la spec no concuerdan, manda la spec.

## Route Handlers

En `apps/web/src/app/api/v1/github-connection/route.ts`, envueltos en `handle()`. Contrato en [`docs/api/openapi.json`](../../api/openapi.json).

| Método y ruta                      | Entrada                                                                                         | Devuelve                                                                              | Sesión |
| ---------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------ |
| `GET /api/v1/github-connection`    | -                                                                                               | `200 { data: GitHubConnection \| null }`                                              | sí     |
| `PUT /api/v1/github-connection`    | `githubConnectionBodySchema`: `username` (`octocat`, `@octocat` o `https://github.com/octocat`) | `202 { data: GitHubConnection }` en `QUEUED`; `404` usuario desconocido; `422`; `429` | sí     |
| `DELETE /api/v1/github-connection` | -                                                                                               | `204`; `404` sin conexión                                                             | sí     |

`PUT` valida el cuerpo, pasa por el rate limit (`github-connection:<userId>`) y solo entonces pregunta a GitHub por el usuario. Volver a enviarlo con el mismo usuario es «sincronizar ahora»; con otro, cambia la conexión.

## Server Actions

Ninguna. La pantalla llama a `api.connectGitHub` y `api.disconnectGitHub` (`src/lib/api.ts`).

## Trabajos del worker

| Tipo                | Lo encola                                           | Dónde                                              | Qué hace                                                                                                                                                                                                                                |
| ------------------- | --------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SYNC_GITHUB_STARS` | `connectGitHub`, uno por cuenta mientras espere     | `apps/worker/src/stars.ts` · `syncGitHubStarsJob`  | Lista hasta 1 000 estrellas (`listStarred`, páginas de 100 por `Link`), crea o actualiza cada repositorio global con los datos del listado y lo añade a la biblioteca con `source = 'github-star'`, de la más antigua a la más reciente |
| `IMPORT_REPOSITORY` | `syncGitHubStarsJob`, solo para repositorios nuevos | `apps/worker/src/stars.ts` · `importRepositoryJob` | Pide la metadata completa (README, lenguajes, release), actualiza `search_vector` y deja el análisis `PENDING` con `ANALYZE_REPOSITORY` en cola, o `DISABLED` con la IA apagada                                                         |

## Pantallas

| Ruta       | Fichero                             | Qué hace                                                                                                                                                                                                                           |
| ---------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/library` | `components/github-stars-panel.tsx` | Sin conexión, el campo «Importa tus estrellas de GitHub»; con ella, usuario, estrellas, nuevas y última sincronización, con «Sincronizar ahora» y «Desconectar». Se relee sola mientras está en cola o en curso (`AnalysisPoller`) |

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

Desconectar no borra lo importado: ya es de la biblioteca. No se guarda ninguna credencial de la persona; las llamadas usan el `GITHUB_TOKEN` del servidor.

## Ejecutar y probar

```bash
docker compose -f docker/docker-compose.yml up -d postgres
pnpm test -- github-connection estrellas   # integración con dos cuentas contra la base de pruebas
pnpm test -- rest schemas                  # proveedor con fetch grabado y validación del usuario
```

Con `GITHUB_FAKE=1`, el proveedor falso conoce al usuario `ada-gh` (tres estrellas), responde `404` a cualquier otro y límite a `limite`.
