import type { Attributes } from '@opentelemetry/api'
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http'
import { resourceFromAttributes } from '@opentelemetry/resources'
import {
  BatchSpanProcessor,
  NodeTracerProvider,
  type ReadableSpan,
  type SpanExporter,
} from '@opentelemetry/sdk-trace-node'

/**
 * Trazas de OpenTelemetry para la web y el worker (S14).
 *
 * Solo se exporta si `OTEL_EXPORTER_OTLP_ENDPOINT` está definido; sin él no
 * se registra nada y la API de OpenTelemetry queda en no-op.
 *
 * En las trazas nunca sale contenido de los usuarios ni tokens. Todo span
 * pasa por `ExportadorSaneado` antes de salir del proceso:
 *
 * - el nombre pierde la query: la búsqueda va en `?q=`;
 * - solo salen los atributos de `PERMITIDOS`, por lista blanca y no negra,
 *   para que un atributo nuevo, de una librería o propio, no se cuele por
 *   omisión. Los propios (`rgm.*`) también van uno a uno, y solo con
 *   identificadores. Las rutas y el nombre de Next salen sin query;
 * - los eventos no salen: `recordException` guarda el mensaje del error, que
 *   puede llevar la sentencia SQL con sus valores;
 * - el estado sale sin su mensaje, por lo mismo.
 */

const PERMITIDOS = new Set([
  'http.method',
  'http.request.method',
  'http.status_code',
  'http.response.status_code',
  'http.route',
  'http.target',
  'url.path',
  'next.span_name',
  'next.span_type',
  'next.route',
  'next.rsc',
  'error.type',
  // Los del worker (apps/worker/src/jobs.ts): ids, tipo, intento y resultado.
  'rgm.job.type',
  'rgm.job.id',
  'rgm.job.attempt',
  'rgm.job.outcome',
  'rgm.repository.id',
])
const CON_QUERY = new Set(['http.target', 'url.path', 'next.span_name'])

const sinQuery = (texto: string) => texto.replace(/[?#].*$/, '')

export function sanearNombre(nombre: string): string {
  return sinQuery(nombre)
}

export function sanearAtributos(atributos: Attributes): Attributes {
  const saneados: Attributes = {}
  for (const [clave, valor] of Object.entries(atributos)) {
    if (!PERMITIDOS.has(clave)) continue
    saneados[clave] = CON_QUERY.has(clave) && typeof valor === 'string' ? sinQuery(valor) : valor
  }
  return saneados
}

// Se construye campo a campo, contra la interfaz: copiar el span entero
// arrastraría sus internos, y un campo nuevo del SDK no saldría sin revisar.
function sanearSpan(span: ReadableSpan): ReadableSpan {
  const contexto = span.spanContext()
  return {
    name: sanearNombre(span.name),
    kind: span.kind,
    spanContext: () => contexto,
    parentSpanContext: span.parentSpanContext,
    startTime: span.startTime,
    endTime: span.endTime,
    duration: span.duration,
    ended: span.ended,
    status: { code: span.status.code },
    attributes: sanearAtributos(span.attributes),
    links: span.links.map((enlace) => ({
      context: enlace.context,
      attributes: sanearAtributos(enlace.attributes ?? {}),
    })),
    events: [],
    resource: span.resource,
    instrumentationScope: span.instrumentationScope,
    droppedAttributesCount: span.droppedAttributesCount,
    droppedEventsCount: span.droppedEventsCount,
    droppedLinksCount: span.droppedLinksCount,
  }
}

/** Envuelve un exportador y le pasa los spans saneados. */
export class ExportadorSaneado implements SpanExporter {
  constructor(private readonly destino: SpanExporter) {}

  export(spans: ReadableSpan[], alTerminar: Parameters<SpanExporter['export']>[1]): void {
    this.destino.export(spans.map(sanearSpan), alTerminar)
  }

  shutdown(): Promise<void> {
    return this.destino.shutdown()
  }

  forceFlush(): Promise<void> {
    return this.destino.forceFlush?.() ?? Promise.resolve()
  }
}

/**
 * Registra el proveedor de trazas global con exportación OTLP por HTTP al
 * endpoint dado. Sin endpoint no hace nada y devuelve `null`; con él, la
 * función que vacía y apaga el proveedor al salir.
 */
export function iniciarTrazas(
  servicio: string,
  endpoint: string | undefined,
): (() => Promise<void>) | null {
  if (!endpoint) return null
  const proveedor = new NodeTracerProvider({
    resource: resourceFromAttributes({ 'service.name': servicio }),
    spanProcessors: [
      new BatchSpanProcessor(
        new ExportadorSaneado(
          new OTLPTraceExporter({ url: `${endpoint.replace(/\/$/, '')}/v1/traces` }),
        ),
      ),
    ],
  })
  proveedor.register()
  return () => proveedor.shutdown()
}
