import { and, asc, eq } from 'drizzle-orm'
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  backgroundJobs,
  closeDb,
  databaseUrlForEnv,
  getDb,
  githubConnections,
  repositories,
  repositoryAnalyses,
  userRepositories,
  users,
  type Job,
} from '@rgm/db'
import { truncateAllTables } from '@rgm/db/migrate'
import { FakeGitHubProvider, FIXTURES, setGitHubProvider } from '@rgm/github'
import { GitHubRateLimitError, resetEnvCache } from '@rgm/shared'
import { GITHUB_STAR_SOURCE, importRepositoryJob, syncGitHubStarsJob } from '../src/stars'

/**
 * specs/discovery · «Importar mis estrellas de GitHub»: la sincronización mete
 * en la biblioteca de **la cuenta conectada** sus estrellas, sin duplicar, sin
 * pedir a GitHub uno por uno lo que el listado ya trae, y deja para la cola
 * la metadata completa y el análisis de lo que el sistema no conocía.
 */
describe('estrellas de GitHub', () => {
  let github: FakeGitHubProvider
  const aiEnabled = process.env.AI_ANALYSIS_ENABLED

  const cuenta = async (email: string) => {
    const [row] = await getDb()
      .insert(users)
      .values({ email, passwordHash: 'x' })
      .returning({ id: users.id })
    return row!.id
  }
  const conectar = (userId: string, username: string) =>
    getDb().insert(githubConnections).values({ userId, username })
  const trabajo = (payload: Record<string, unknown>, repositoryId: string | null = null) =>
    ({ id: 'x', type: 'SYNC_GITHUB_STARS', repositoryId, payload }) as unknown as Job
  const biblioteca = (userId: string) =>
    getDb()
      .select({ fullName: repositories.fullName, source: userRepositories.source })
      .from(userRepositories)
      .innerJoin(repositories, eq(repositories.id, userRepositories.repositoryId))
      .where(eq(userRepositories.userId, userId))
      .orderBy(asc(userRepositories.savedAt))
  const importaciones = () =>
    getDb()
      .select({ repositoryId: backgroundJobs.repositoryId })
      .from(backgroundJobs)
      .where(eq(backgroundJobs.type, 'IMPORT_REPOSITORY'))

  beforeEach(async () => {
    await truncateAllTables(databaseUrlForEnv())
    github = new FakeGitHubProvider()
    setGitHubProvider(github)
  })
  afterEach(() => {
    process.env.AI_ANALYSIS_ENABLED = aiEnabled
    resetEnvCache()
  })
  afterAll(async () => {
    setGitHubProvider(null)
    await closeDb()
  })

  it('mete las estrellas en la biblioteca de la cuenta, de la más antigua a la más reciente', async () => {
    const ada = await cuenta('ada@example.com')
    const grace = await cuenta('grace@example.com')
    await conectar(ada, 'Ada-GH')

    expect(await syncGitHubStarsJob(trabajo({ userId: ada }))).toBe('synced')

    expect(await biblioteca(ada)).toEqual([
      { fullName: 'antirez/kilo', source: GITHUB_STAR_SOURCE },
      { fullName: 'pgvector/pgvector', source: GITHUB_STAR_SOURCE },
      { fullName: 'langchain-ai/langgraph', source: GITHUB_STAR_SOURCE },
    ])
    expect(await biblioteca(grace)).toEqual([])
    const [conexion] = await getDb().select().from(githubConnections)
    expect(conexion).toMatchObject({
      status: 'SYNCED',
      starredCount: 3,
      importedCount: 3,
      truncated: false,
      lastError: null,
    })
    expect(conexion!.lastSyncedAt).toBeInstanceOf(Date)
  })

  it('no pide a GitHub repositorio por repositorio: encola la metadata completa de los que no conocía', async () => {
    const ada = await cuenta('ada@example.com')
    await getDb()
      .insert(repositories)
      .values({ ...FIXTURES['pgvector/pgvector']!, metadataRefreshedAt: new Date() })
    await conectar(ada, 'Ada-GH')

    await syncGitHubStarsJob(trabajo({ userId: ada }))

    expect(github.calls).toEqual([])
    expect(github.starredCalls).toEqual(['ada-gh'])
    const nuevos = await getDb()
      .select({ fullName: repositories.fullName, readme: repositories.readme })
      .from(repositories)
      .innerJoin(backgroundJobs, eq(backgroundJobs.repositoryId, repositories.id))
      .where(eq(backgroundJobs.type, 'IMPORT_REPOSITORY'))
      .orderBy(asc(repositories.fullName))
    expect(nuevos).toEqual([
      { fullName: 'antirez/kilo', readme: null },
      { fullName: 'langchain-ai/langgraph', readme: null },
    ])
    const [pgvector] = await getDb()
      .select({ readme: repositories.readme })
      .from(repositories)
      .where(eq(repositories.fullName, 'pgvector/pgvector'))
    expect(pgvector!.readme).toContain('# pgvector')
  })

  it('sincronizar otra vez no duplica nada y no cuenta como nuevas las que ya entraron', async () => {
    const ada = await cuenta('ada@example.com')
    await conectar(ada, 'Ada-GH')
    await syncGitHubStarsJob(trabajo({ userId: ada }))
    await getDb().delete(backgroundJobs)

    await syncGitHubStarsJob(trabajo({ userId: ada }))

    expect(await biblioteca(ada)).toHaveLength(3)
    expect(await importaciones()).toEqual([])
    const [conexion] = await getDb().select().from(githubConnections)
    expect(conexion).toMatchObject({ starredCount: 3, importedCount: 0 })
  })

  it('sin conexión, porque la cuenta desconectó, no importa nada', async () => {
    const ada = await cuenta('ada@example.com')
    expect(await syncGitHubStarsJob(trabajo({ userId: ada }))).toBe('missing')
    expect(await biblioteca(ada)).toEqual([])
    expect(github.starredCalls).toEqual([])
  })

  it('si GitHub limita, la conexión queda FAILED y el error sube a la cola con su ventana', async () => {
    const ada = await cuenta('ada@example.com')
    await conectar(ada, 'limite')
    await expect(syncGitHubStarsJob(trabajo({ userId: ada }))).rejects.toBeInstanceOf(
      GitHubRateLimitError,
    )
    const [conexion] = await getDb().select().from(githubConnections)
    expect(conexion!.status).toBe('FAILED')
    expect(await biblioteca(ada)).toEqual([])
  })

  describe('IMPORT_REPOSITORY', () => {
    const delListado = async (fullName: string) => {
      const {
        readme: _r,
        languages: _l,
        latestRelease: _lr,
        latestReleaseAt: _la,
        ...rest
      } = FIXTURES[fullName]!
      const [row] = await getDb()
        .insert(repositories)
        .values({ ...rest, metadataRefreshedAt: new Date() })
        .returning({ id: repositories.id })
      return row!.id
    }
    const importar = (repositoryId: string) => importRepositoryJob(trabajo({}, repositoryId))

    it('completa README y lenguajes; con la IA apagada el análisis queda DISABLED sin encolar', async () => {
      const id = await delListado('pgvector/pgvector')
      expect(await importar(id)).toBe('imported')
      const [row] = await getDb().select().from(repositories).where(eq(repositories.id, id))
      expect(row!.readme).toContain('# pgvector')
      expect(row!.languages).toMatchObject({ C: 412000 })
      const [analysis] = await getDb()
        .select({ status: repositoryAnalyses.status })
        .from(repositoryAnalyses)
        .where(eq(repositoryAnalyses.repositoryId, id))
      expect(analysis!.status).toBe('DISABLED')
      expect(await getDb().select().from(backgroundJobs)).toEqual([])
    })

    it('con la IA activa, deja el análisis PENDING y encola ANALYZE_REPOSITORY', async () => {
      process.env.AI_ANALYSIS_ENABLED = 'true'
      resetEnvCache()
      const id = await delListado('pgvector/pgvector')
      await importar(id)
      const jobs = await getDb()
        .select({ type: backgroundJobs.type })
        .from(backgroundJobs)
        .where(and(eq(backgroundJobs.repositoryId, id)))
      expect(jobs).toEqual([{ type: 'ANALYZE_REPOSITORY' }])
      const [analysis] = await getDb()
        .select({ status: repositoryAnalyses.status })
        .from(repositoryAnalyses)
        .where(eq(repositoryAnalyses.repositoryId, id))
      expect(analysis!.status).toBe('PENDING')
    })

    it('un repositorio que GitHub ya no conoce se queda con lo del listado y el trabajo termina', async () => {
      const id = await delListado('pgvector/pgvector')
      await getDb()
        .update(repositories)
        .set({ owner: 'borrado', name: 'borrado', fullName: 'borrado/borrado' })
        .where(eq(repositories.id, id))
      expect(await importar(id)).toBe('gone')
    })
  })
})
