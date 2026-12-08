import { eq, sql } from 'drizzle-orm'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import {
  closeDb,
  databaseUrlForEnv,
  getDb,
  repositorySnapshots,
  starsGained,
  upsertRepository,
  type RepositoryValues,
} from '../src'
import { truncateAllTables } from '../src/migrate'

/**
 * specs/discovery · «Estrellas ganadas»: cada lectura de GitHub deja la foto
 * del día, y las estrellas ganadas salen de comparar la última foto con la
 * más antigua de la semana anterior a ella.
 */
describe('fotos diarias y estrellas ganadas', () => {
  beforeEach(() => truncateAllTables(databaseUrlForEnv()))
  afterAll(() => closeDb())

  let siguiente = 1
  const repositorio = (stars: number): RepositoryValues => {
    siguiente += 1
    return {
      githubRepositoryId: siguiente,
      fullName: `ada/repo-${siguiente}`,
      owner: 'ada',
      name: `repo-${siguiente}`,
      url: `https://github.com/ada/repo-${siguiente}`,
      stars,
      forks: 3,
      openIssues: 1,
    }
  }
  /** Una foto de hace `dias` días, como la habría dejado el refresco de ese día. */
  const foto = (repositoryId: string, dias: number, stars: number) =>
    getDb()
      .insert(repositorySnapshots)
      .values({
        repositoryId,
        capturedOn: sql`current_date - ${dias}::int`,
        stars,
        forks: 3,
        openIssues: 1,
      })
  const fotos = (repositoryId: string) =>
    getDb()
      .select({ stars: repositorySnapshots.stars })
      .from(repositorySnapshots)
      .where(eq(repositorySnapshots.repositoryId, repositoryId))

  it('cada lectura de GitHub deja la foto del día, y la segunda del mismo día la sustituye', async () => {
    const datos = repositorio(100)
    const { id } = await upsertRepository(getDb(), datos)
    expect(await fotos(id)).toEqual([{ stars: 100 }])

    await upsertRepository(getDb(), { ...datos, stars: 104 })
    expect(await fotos(id)).toEqual([{ stars: 104 }])
  })

  it('las estrellas ganadas comparan la última foto con la más antigua de los siete días anteriores', async () => {
    const { id } = await upsertRepository(getDb(), repositorio(1400))
    await foto(id, 10, 900)
    await foto(id, 7, 1000)
    await foto(id, 3, 1200)

    expect((await starsGained(getDb(), [id])).get(id)).toEqual({ stars: 400, days: 7 })
  })

  it('también cuenta las que se pierden, y con dos días de fotos ya hay periodo', async () => {
    const { id } = await upsertRepository(getDb(), repositorio(95))
    await foto(id, 1, 100)

    expect((await starsGained(getDb(), [id])).get(id)).toEqual({ stars: -5, days: 1 })
  })

  it('sin dos días de fotos, o con la última de hace más de un día, no hay estrellas ganadas', async () => {
    const solo = await upsertRepository(getDb(), repositorio(50))
    const viejo = await upsertRepository(getDb(), repositorio(80))
    await getDb()
      .update(repositorySnapshots)
      .set({ capturedOn: sql`current_date - 3` })
      .where(eq(repositorySnapshots.repositoryId, viejo.id))
    await foto(viejo.id, 6, 60)

    const ganadas = await starsGained(getDb(), [solo.id, viejo.id])
    expect(ganadas.size).toBe(0)
  })
})
