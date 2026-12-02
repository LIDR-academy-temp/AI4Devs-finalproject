import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  FakeAIProvider,
  FakeEmbeddingProvider,
  getEmbeddingProvider,
  setAIProvider,
  setEmbeddingProvider,
} from '@rgm/ai'
import { closeDb, getDb } from '@rgm/db'
import { setGitHubProvider, type GitHubProvider, type GitHubRepositoryData } from '@rgm/github'
import { lexicalCandidates, lexicalTerms, semanticCandidates, type SearchScope } from '@rgm/search'
import { RepositoryNotFoundError, resetEnvCache, type SearchResult } from '@rgm/shared'
import { POST as save } from '@/app/api/v1/repositories/route'
import { GET as search } from '@/app/api/v1/search/route'
import { configureRateLimit } from '@/lib/rate-limit'
import { processNextJob } from '../../worker/src/jobs'
import { CONSULTAS, CORPUS, type EntradaCorpus } from './evaluacion/corpus'
import { cuentaConSesion, jsonRequest, limpiarBase } from './helpers'

/**
 * S15 · Evaluación de la búsqueda híbrida: recall@k sobre un conjunto fijo
 * de 16 consultas y 24 repositorios (`evaluacion/corpus.ts`), por el camino
 * de verdad: guardar por la API, analizar y vectorizar en el worker, y buscar
 * por la ruta. Los proveedores son los falsos, así que el canal semántico es
 * el de trigramas de `FakeEmbeddingProvider` y no el de un modelo: la cifra
 * mide sobre todo la parte léxica y la fusión, y lo dice
 * `docs/ai-architecture.md`.
 *
 * Además de la búsqueda tal cual, compara variantes de la fusión (solo
 * texto, solo vectores, otras `k` de RRF, otros pesos) con las mismas listas
 * de candidatos. Es lo que justifica la configuración en
 * `docs/ai-architecture.md`.
 */

const LIMITE = 10

function datosDeGitHub(e: EntradaCorpus, indice: number): GitHubRepositoryData {
  const [owner = '', name = ''] = e.fullName.split('/')
  return {
    githubRepositoryId: 900_000 + indice,
    fullName: e.fullName,
    owner,
    name,
    url: `https://github.com/${e.fullName}`,
    description: e.description,
    homepage: null,
    primaryLanguage: e.language,
    license: 'MIT',
    topics: e.topics,
    languages: { [e.language]: 1000 },
    stars: 1000,
    forks: 10,
    openIssues: 1,
    archived: false,
    fork: false,
    defaultBranch: 'main',
    readme: `# ${name}\n\n${e.description}\n`,
    latestRelease: null,
    githubCreatedAt: new Date('2020-01-01T00:00:00Z'),
    githubUpdatedAt: new Date('2026-11-01T00:00:00Z'),
    githubPushedAt: new Date('2026-11-01T00:00:00Z'),
    latestReleaseAt: null,
  }
}

class GitHubDelCorpus implements GitHubProvider {
  async fetchRepository(owner: string, name: string): Promise<GitHubRepositoryData> {
    const indice = CORPUS.findIndex((e) => e.fullName === `${owner}/${name}`.toLowerCase())
    if (indice < 0) throw new RepositoryNotFoundError()
    return datosDeGitHub(CORPUS[indice]!, indice)
  }
}

/** El análisis del corpus, con la forma que valida `packages/ai/src/schema.ts`. */
const analisis = (e: EntradaCorpus) =>
  JSON.stringify({
    summary: e.resumen,
    purpose: e.proposito,
    mainUseCases: e.casos,
    categories: [],
    tags: e.topics,
    installationSummary: '',
    deploymentType: [],
    frameworks: [],
    maturity: 'estable',
    advantages: [],
    limitations: [],
    targetUsers: [],
    activityAssessment: 'Activo.',
    abandonmentRisk: 'LOW',
    aiConfidence: 0.8,
  })

/** Recall@k medio: de lo que debería salir, qué parte sale entre los k primeros. */
function recall(resultados: string[][], k: number): number {
  const porConsulta = CONSULTAS.map(({ esperados }, i) => {
    const primeros = resultados[i]!.slice(0, k)
    return esperados.filter((e) => primeros.includes(e)).length / esperados.length
  })
  return porConsulta.reduce((a, b) => a + b, 0) / porConsulta.length
}

/** RRF con un peso por lista: cada id suma `peso / (k + puesto)`. */
function fusionar(listas: string[][], k: number, pesos: number[]): string[] {
  const puntos = new Map<string, number>()
  listas.forEach((lista, i) =>
    lista.forEach((id, puesto) =>
      puntos.set(id, (puntos.get(id) ?? 0) + pesos[i]! / (k + puesto + 1)),
    ),
  )
  return [...puntos.entries()]
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .map(([id]) => id)
}

describe('evaluación de la búsqueda híbrida', () => {
  let cookie = ''
  let userId = ''
  const nombrePorId = new Map<string, string>()

  beforeAll(async () => {
    await limpiarBase()
    configureRateLimit({ max: 10_000, windowMs: 60_000 })
    Object.assign(process.env, { AI_ANALYSIS_ENABLED: 'true' })
    resetEnvCache()
    setGitHubProvider(new GitHubDelCorpus())
    setEmbeddingProvider(new FakeEmbeddingProvider())
    const cuenta = await cuentaConSesion('evaluacion')
    cookie = cuenta.cookie
    userId = cuenta.id
    for (const e of CORPUS) {
      setAIProvider(new FakeAIProvider({ responses: [analisis(e)] }))
      const res = await save(
        jsonRequest('/api/v1/repositories', {
          method: 'POST',
          body: { url: `https://github.com/${e.fullName}` },
          cookie,
        }),
        {},
      )
      expect(res.status).toBe(201)
      while (await processNextJob());
    }
  }, 120_000)

  afterAll(async () => {
    Object.assign(process.env, { AI_ANALYSIS_ENABLED: 'false' })
    resetEnvCache()
    setAIProvider(null)
    setEmbeddingProvider(null)
    setGitHubProvider(null)
    await closeDb()
  })

  const buscar = async (q: string) => {
    const res = await search(
      jsonRequest(`/api/v1/search?q=${encodeURIComponent(q)}&limit=${LIMITE}`, { cookie }),
      {},
    )
    expect(res.status).toBe(200)
    const { data } = (await res.json()) as { data: SearchResult[] }
    for (const r of data) nombrePorId.set(r.repository.id, r.repository.fullName)
    return data.map((r) => r.repository.fullName)
  }

  it('la búsqueda tal cual encuentra lo esperado: recall@5 y recall@10 por encima del umbral', async () => {
    const resultados = []
    for (const { consulta } of CONSULTAS) resultados.push(await buscar(consulta))
    const r3 = recall(resultados, 3)
    const r5 = recall(resultados, 5)
    const r10 = recall(resultados, 10)
    console.log(
      `búsqueda híbrida: recall@3 ${r3.toFixed(3)}, recall@5 ${r5.toFixed(3)}, recall@10 ${r10.toFixed(3)}`,
    )
    expect(r5).toBeGreaterThanOrEqual(UMBRAL_5)
    expect(r10).toBeGreaterThanOrEqual(UMBRAL_10)
  })

  it('compara la fusión con otras k de RRF, otros pesos y cada canal por separado', async () => {
    const db = getDb()
    const scope: SearchScope = { scope: 'library', userId }
    const proveedor = getEmbeddingProvider()
    const listas: { lexica: string[]; semantica: string[] }[] = []
    for (const { consulta } of CONSULTAS) {
      const { vectors } = await proveedor.embed([consulta])
      const [lexica, semantica] = await Promise.all([
        lexicalCandidates(db, scope, lexicalTerms(consulta)),
        semanticCandidates(db, scope, {
          vector: vectors[0]!,
          model: proveedor.model,
          minSimilarity: proveedor.minSimilarity,
        }),
      ])
      listas.push({ lexica: lexica.map((c) => c.id), semantica: semantica.map((c) => c.id) })
    }
    const nombres = (ids: string[]) => ids.map((id) => nombrePorId.get(id) ?? id)
    const variantes: [string, (l: (typeof listas)[number]) => string[]][] = [
      ['solo texto', (l) => l.lexica],
      ['solo vectores', (l) => l.semantica],
      ['RRF k=10, 1:1', (l) => fusionar([l.lexica, l.semantica], 10, [1, 1])],
      ['RRF k=30, 1:1', (l) => fusionar([l.lexica, l.semantica], 30, [1, 1])],
      ['RRF k=60, 1:1 (la de producción)', (l) => fusionar([l.lexica, l.semantica], 60, [1, 1])],
      ['RRF k=100, 1:1', (l) => fusionar([l.lexica, l.semantica], 100, [1, 1])],
      ['RRF k=60, texto 2:1', (l) => fusionar([l.lexica, l.semantica], 60, [2, 1])],
      ['RRF k=60, vectores 1:2', (l) => fusionar([l.lexica, l.semantica], 60, [1, 2])],
    ]
    const tabla = variantes.map(([nombre, ordenar]) => {
      const resultados = listas.map((l) => nombres(ordenar(l)))
      return {
        variante: nombre,
        'recall@3': recall(resultados, 3),
        'recall@5': recall(resultados, 5),
        'recall@10': recall(resultados, 10),
      }
    })
    console.table(tabla)

    // La variante de producción, recalculada aquí, da lo mismo que la ruta:
    // si no, esta tabla compararía otra cosa que la búsqueda de verdad.
    const produccion = tabla.find((t) => t.variante.includes('producción'))!
    const resultados = []
    for (const { consulta } of CONSULTAS) resultados.push(await buscar(consulta))
    expect(produccion['recall@10']).toBeCloseTo(recall(resultados, 10), 5)
  })
})

/**
 * Umbrales. Medido el 2026-12-01 en cinco ejecuciones: recall@3 entre 0,844
 * y 0,875, recall@5 entre 0,938 y 1, y recall@10 siempre 1. Varía porque
 * los empates de rango se deshacen por el id, que es un UUID nuevo en cada
 * ejecución. Los umbrales quedan por debajo de esa variación, y por encima
 * de lo que da cada canal solo: solo texto da 0,9375 en recall@10, así que
 * perder el canal de vectores lo pone en rojo (mutación `busqueda-sin-vectores`).
 * Se revisan, con su motivo, cuando cambie el corpus o la búsqueda.
 */
const UMBRAL_5 = 0.9
const UMBRAL_10 = 0.95
