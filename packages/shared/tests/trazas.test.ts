import { describe, expect, it } from 'vitest'
import { SpanStatusCode } from '@opentelemetry/api'
import {
  BasicTracerProvider,
  InMemorySpanExporter,
  SimpleSpanProcessor,
} from '@opentelemetry/sdk-trace-node'
import { ExportadorSaneado, iniciarTrazas, sanearAtributos, sanearNombre } from '../src/trazas'

/**
 * S14 · OpenTelemetry. En las trazas nunca sale contenido de los usuarios ni
 * tokens: ni la consulta de una búsqueda en la URL, ni cabeceras, ni el
 * mensaje de un error, que puede llevar la sentencia SQL con sus valores.
 */
describe('trazas', () => {
  it('el nombre del span pierde la query y el fragmento', () => {
    expect(sanearNombre('GET /search?q=mis%20notas')).toBe('GET /search')
    expect(sanearNombre('GET /repositories/42#readme')).toBe('GET /repositories/42')
    expect(sanearNombre('job ANALYZE_REPOSITORY')).toBe('job ANALYZE_REPOSITORY')
  })

  it('solo salen los atributos de la lista, y las rutas sin query', () => {
    expect(
      sanearAtributos({
        'http.target': '/api/v1/search?q=postgres%20privado&scope=library',
        'http.method': 'GET',
        'http.status_code': 200,
        'next.route': '/api/v1/search',
        'next.span_name': 'GET /search?q=postgres%20privado',
        'rgm.job.type': 'ANALYZE_REPOSITORY',
        'rgm.search.query': 'postgres privado',
        'url.full': 'http://localhost:3000/api/v1/search?q=postgres%20privado',
        'url.query': 'q=postgres%20privado',
        'http.request.header.authorization': 'Bearer token-de-prueba',
        'http.request.header.cookie': 'rgm_session=sesion-de-prueba',
        'db.statement': "update user_repositories set notes = 'privado'",
      }),
    ).toEqual({
      'http.target': '/api/v1/search',
      'http.method': 'GET',
      'http.status_code': 200,
      'next.route': '/api/v1/search',
      'next.span_name': 'GET /search',
      'rgm.job.type': 'ANALYZE_REPOSITORY',
    })
  })

  it('un span real sale sin la consulta, sin eventos y sin el mensaje del error', async () => {
    const memoria = new InMemorySpanExporter()
    const proveedor = new BasicTracerProvider({
      spanProcessors: [new SimpleSpanProcessor(new ExportadorSaneado(memoria))],
    })
    const span = proveedor.getTracer('prueba').startSpan('GET /search?q=mis%20notas%20privadas', {
      attributes: {
        'http.target': '/search?q=mis%20notas%20privadas',
        'http.method': 'GET',
        'http.request.header.authorization': 'Bearer token-de-prueba',
      },
    })
    span.recordException(new Error("select * from user_repositories where notes = 'privadas'"))
    span.setStatus({ code: SpanStatusCode.ERROR, message: 'notas privadas' })
    span.end()
    await proveedor.forceFlush()

    const saneado = memoria.getFinishedSpans()[0]!
    expect(saneado.name).toBe('GET /search')
    expect(saneado.attributes).toEqual({ 'http.target': '/search', 'http.method': 'GET' })
    expect(saneado.events).toEqual([])
    expect(saneado.status).toEqual({ code: SpanStatusCode.ERROR })
    expect(saneado.spanContext().traceId).toMatch(/^[0-9a-f]{32}$/)
    const { name, attributes, events, status, links } = saneado
    expect(JSON.stringify({ name, attributes, events, status, links })).not.toMatch(
      /privadas|token-de-prueba/,
    )
  })

  it('sin endpoint no arranca nada', () => {
    expect(iniciarTrazas('prueba', undefined)).toBeNull()
    expect(iniciarTrazas('prueba', '')).toBeNull()
  })
})
