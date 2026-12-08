import { and, eq } from 'drizzle-orm'
import { refreshSearchVector } from '@rgm/search'
import {
  enqueueJob,
  getDb,
  githubConnections,
  repositories,
  repositoryAnalyses,
  upsertRepository,
  userRepositories,
  type Database,
  type Job,
} from '@rgm/db'
import { getGitHubProvider } from '@rgm/github'
import { RepositoryNotFoundError, readEnv } from '@rgm/shared'

/** Cuántas estrellas se importan como mucho por sincronización: diez páginas de GitHub. */
export const STARRED_MAX = 1000

/** Lo que marca en mi biblioteca un repositorio que entró por mis estrellas de GitHub. */
export const GITHUB_STAR_SOURCE = 'github-star'

export type StarsJobResult = 'missing' | 'synced'

/**
 * `SYNC_GITHUB_STARS` (specs/discovery · «Importar mis estrellas de
 * GitHub»). Lista las estrellas públicas del usuario conectado y mete en la
 * biblioteca de **esa** cuenta las que no estaban. Idempotente: repetirla no
 * duplica nada, y una estrella ya importada no cuenta como nueva.
 *
 * - Se importa de la más antigua a la más reciente, para que la biblioteca,
 *   ordenada por fecha de guardado, empiece por la última estrella.
 * - Un repositorio que el sistema no conocía entra con la metadata del
 *   listado, buscable ya por nombre, descripción y topics, y se encola
 *   `IMPORT_REPOSITORY` para traer README, lenguajes y release, que es lo que
 *   necesita el análisis. No se pide a GitHub uno por uno aquí.
 * - Si la cuenta cambió de usuario o desconectó mientras tanto, el resultado
 *   no se escribe sobre la conexión nueva.
 * - Si falla, la conexión queda `FAILED` y el error sube a la cola, que
 *   reintenta con su backoff o respeta la ventana de GitHub.
 */
export async function syncGitHubStarsJob(
  job: Job,
  db: Database = getDb(),
): Promise<StarsJobResult> {
  const userId = typeof job.payload.userId === 'string' ? job.payload.userId : null
  if (!userId) return 'missing'
  const [connection] = await db
    .select({ username: githubConnections.username })
    .from(githubConnections)
    .where(eq(githubConnections.userId, userId))
    .limit(1)
  if (!connection) return 'missing'
  const same = and(
    eq(githubConnections.userId, userId),
    eq(githubConnections.username, connection.username),
  )
  await db.update(githubConnections).set({ status: 'SYNCING', updatedAt: new Date() }).where(same)

  try {
    const list = await getGitHubProvider().listStarred(connection.username, STARRED_MAX)
    let imported = 0
    for (const repo of [...list.repositories].reverse()) {
      const { id, inserted } = await upsertRepository(db, repo)
      if (inserted) {
        await refreshSearchVector(db, id)
        await enqueueJob('IMPORT_REPOSITORY', id, {}, db)
      }
      const added = await db
        .insert(userRepositories)
        .values({ userId, repositoryId: id, source: GITHUB_STAR_SOURCE, sourceText: repo.url })
        .onConflictDoNothing()
        .returning({ id: userRepositories.id })
      imported += added.length
    }
    await db
      .update(githubConnections)
      .set({
        status: 'SYNCED',
        starredCount: list.repositories.length,
        importedCount: imported,
        truncated: list.truncated,
        lastError: null,
        lastSyncedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(same)
    return 'synced'
  } catch (error) {
    await db
      .update(githubConnections)
      .set({
        status: 'FAILED',
        lastError: error instanceof Error ? error.message : String(error),
        updatedAt: new Date(),
      })
      .where(same)
    throw error
  }
}

export type ImportJobResult = 'missing' | 'gone' | 'imported'

/**
 * `IMPORT_REPOSITORY`: la metadata completa de un repositorio que entró por
 * un listado (README, lenguajes, release), su documento de búsqueda al día y
 * su análisis pedido. Si GitHub ya no lo conoce (borrado o privado desde que
 * se listó), se queda con la metadata del listado y el trabajo termina: no
 * hay nada que reintentar.
 *
 * El análisis se encola sin mirar la caché: `ANALYZE_REPOSITORY` la mira
 * antes de llamar al proveedor (ADR-0009), y un análisis ya completado no se
 * toca.
 */
export async function importRepositoryJob(
  job: Job,
  db: Database = getDb(),
): Promise<ImportJobResult> {
  const repositoryId = job.repositoryId
  if (!repositoryId) return 'missing'
  const [repo] = await db
    .select({ owner: repositories.owner, name: repositories.name })
    .from(repositories)
    .where(eq(repositories.id, repositoryId))
    .limit(1)
  if (!repo) return 'missing'
  try {
    await upsertRepository(db, await getGitHubProvider().fetchRepository(repo.owner, repo.name))
  } catch (error) {
    if (error instanceof RepositoryNotFoundError) return 'gone'
    throw error
  }
  await refreshSearchVector(db, repositoryId)
  const enabled = readEnv().AI_ANALYSIS_ENABLED
  await db
    .insert(repositoryAnalyses)
    .values({ repositoryId, status: enabled ? 'PENDING' : 'DISABLED' })
    .onConflictDoNothing()
  if (enabled) await enqueueJob('ANALYZE_REPOSITORY', repositoryId, {}, db)
  return 'imported'
}
