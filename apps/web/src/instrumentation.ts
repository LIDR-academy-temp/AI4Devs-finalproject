/**
 * Next llama a `register` una vez al arrancar el servidor. Solo en el runtime
 * de Node y con `OTEL_EXPORTER_OTLP_ENDPOINT` definido se registran las
 * trazas: Next ya emite los spans de cada petición y ruta, y aquí solo se les
 * da un exportador que los sanea (`@rgm/shared/trazas`). Sin endpoint no se
 * carga nada.
 *
 * Se valida solo esta variable, con su campo del esquema de entorno, y no el
 * entorno entero: aquí una variable que falte tumbaría el arranque del
 * servidor, en vez de dar el 500 cerrado de la primera petición que la use.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const { envSchema } = await import('@rgm/shared')
  const endpoint = envSchema.shape.OTEL_EXPORTER_OTLP_ENDPOINT.parse(
    process.env.OTEL_EXPORTER_OTLP_ENDPOINT,
  )
  if (!endpoint) return
  const { iniciarTrazas } = await import('@rgm/shared/trazas')
  iniciarTrazas('repogithubmind-web', endpoint)
}
