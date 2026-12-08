import { sql } from 'drizzle-orm'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { closeDb, getDb, repositorySnapshots } from '@rgm/db'
import { FakeGitHubProvider, setGitHubProvider } from '@rgm/github'
import { GET as list, POST as save } from '@/app/api/v1/repositories/route'
import { GET as detail } from '@/app/api/v1/repositories/[id]/route'
import { GET as search } from '@/app/api/v1/search/route'
import { configureRateLimit } from '@/lib/rate-limit'
import { cuentaConSesion, jsonRequest, limpiarBase } from './helpers'

/**
 * specs/discovery · «Estrellas ganadas»: la biblioteca, el detalle y la
 * búsqueda dicen cuántas estrellas ganó cada repositorio en la última semana,
 * con las fotos diarias guardadas. Sin dos días de fotos, null.
 */
type Repo = { id: string; fullName: string; starsGained: { stars: number; days: number } | null }
type Item = { id: string; repository: Repo }

describe('estrellas ganadas', () => {
  beforeAll(async () => {
    await limpiarBase()
    configureRateLimit({ max: 1000, windowMs: 60_000 })
    setGitHubProvider(new FakeGitHubProvider())
  })
  afterAll(async () => {
    setGitHubProvider(null)
    await closeDb()
  })

  const guardar = async (cookie: string, url: string): Promise<Item> => {
    const res = await save(
      jsonRequest('/api/v1/repositories', { method: 'POST', body: { url }, cookie }),
      {},
    )
    return ((await res.json()) as { data: Item }).data
  }

  it('la biblioteca, el detalle y la búsqueda dicen las estrellas ganadas en la última semana', async () => {
    const ada = await cuentaConSesion('ada')
    const pgvector = await guardar(ada.cookie, 'https://github.com/pgvector/pgvector')
    const kilo = await guardar(ada.cookie, 'https://github.com/antirez/kilo')
    // El alta dejó la foto de hoy (19 400). La de hace una semana la habría
    // dejado el refresco de aquel día.
    await getDb()
      .insert(repositorySnapshots)
      .values({
        repositoryId: pgvector.repository.id,
        capturedOn: sql`current_date - 7`,
        stars: 19_000,
        forks: 950,
        openIssues: 40,
      })
    const esperado = { stars: 400, days: 7 }

    const lista = (await (
      await list(jsonRequest('/api/v1/repositories', { cookie: ada.cookie }), {})
    ).json()) as { data: Item[] }
    const ganadas = Object.fromEntries(
      lista.data.map((i) => [i.repository.fullName, i.repository.starsGained]),
    )
    expect(ganadas).toEqual({ 'pgvector/pgvector': esperado, 'antirez/kilo': null })

    const ctx = { params: Promise.resolve({ id: pgvector.id }) }
    const ficha = (await (
      await detail(jsonRequest(`/api/v1/repositories/${pgvector.id}`, { cookie: ada.cookie }), ctx)
    ).json()) as { data: Item }
    expect(ficha.data.repository.starsGained).toEqual(esperado)

    const busqueda = (await (
      await search(jsonRequest('/api/v1/search?q=pgvector', { cookie: ada.cookie }), {})
    ).json()) as { data: Item[] }
    const resultado = busqueda.data.find((r) => r.repository.fullName === 'pgvector/pgvector')
    expect(resultado?.repository.starsGained).toEqual(esperado)
    expect(kilo.repository.starsGained).toBeNull()
  })
})
