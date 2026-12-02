import {
  AppError,
  INTERNAL_ERROR_BODY,
  NotFoundError,
  ValidationError,
  zodToErrors,
  readEnv,
} from '@rgm/shared'
import type { z } from 'zod'

type Handler<C> = (req: Request, ctx: C) => Promise<Response>

/**
 * El manejador de errores único (ADR-0004). Todo Route Handler pasa por aquí.
 *
 * Un `AppError` sale con su código y su forma. Cualquier otra excepción es un
 * 500 y sale con la forma cerrada, sin su mensaje: el `message` de un error
 * de base de datos es la sentencia SQL entera. El detalle va al log del
 * servidor con id de petición. Solo `DEBUG_HTTP_ERRORS=true`, booleano y a
 * propósito, añade el mensaje a la respuesta.
 */
export function handle<C = unknown>(fn: Handler<C>): Handler<C> {
  return async (req, ctx) => {
    try {
      return await fn(req, ctx)
    } catch (error) {
      if (error instanceof AppError) {
        return Response.json(error.toBody(), { status: error.status })
      }
      const requestId = crypto.randomUUID()
      console.error(`[${requestId}] ${req.method} ${new URL(req.url).pathname}`, paraElLog(error))
      const debug = readEnv().DEBUG_HTTP_ERRORS
      const body = debug
        ? { errors: [{ message: `[${requestId}] ${(error as Error)?.message ?? 'error'}` }] }
        : INTERNAL_ERROR_BODY
      return Response.json(body, { status: 500 })
    }
  }
}

/**
 * Lo que va al log de un error inesperado (H-22). Drizzle envuelve todo fallo
 * de consulta en `DrizzleQueryError`, con los parámetros en el mensaje:
 * `Failed query: … params: <token de sesión, notas, términos de búsqueda>`.
 * Al log van la sentencia, que es parametrizada, sin parámetros, la causa
 * con su código, y las líneas de la pila. Nunca los valores.
 */
function paraElLog(error: unknown): string {
  if (!(error instanceof Error)) return String(error)
  const consulta = 'query' in error && typeof error.query === 'string' ? error.query : null
  const mensaje = consulta ? `Failed query: ${consulta}` : error.message
  const causa =
    error.cause instanceof Error
      ? `\n  causa: ${error.cause.name}${'code' in error.cause ? ` ${String(error.cause.code)}` : ''}: ${error.cause.message}`
      : ''
  const pila = (error.stack ?? '')
    .split('\n')
    .filter((linea) => linea.trimStart().startsWith('at '))
    .join('\n')
  return `${error.name}: ${mensaje}${causa}\n${pila}`
}

/** Toda respuesta de éxito va envuelta en `{ data }`. */
export function ok<T>(data: T, init: ResponseInit = {}): Response {
  return Response.json({ data }, { status: 200, ...init })
}

/** El cuerpo más grande que acepta la API: el mayor real, notas de 4000 caracteres, cabe de sobra. */
const MAX_CUERPO = 64 * 1024

/**
 * El cuerpo JSON validado con Zod. Un cuerpo ilegible es un 422, no un 500.
 *
 * Solo con `Content-Type: application/json` (H-17). Un formulario de otro
 * sitio puede mandar `text/plain` con un cuerpo que es JSON válido, y la
 * cookie `SameSite=Lax` no lo para en el acceso, que no necesita cookie. Un
 * `application/json` entre orígenes exige una petición previa CORS que esta
 * API no autoriza. Y con más de 64 KB se corta antes de leerlo entero (H-21).
 */
export async function parseBody<S extends z.ZodType>(
  req: Request,
  schema: S,
): Promise<z.output<S>> {
  const tipo = req.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase()
  if (tipo !== 'application/json') {
    throw new ValidationError([
      { field: '_', rule: 'content-type', message: 'El cuerpo tiene que ser application/json' },
    ])
  }
  let raw: unknown
  const texto = await leerCuerpo(req)
  try {
    raw = JSON.parse(texto)
  } catch {
    throw new ValidationError([
      { field: '_', rule: 'json', message: 'El cuerpo no es JSON válido' },
    ])
  }
  const result = schema.safeParse(raw)
  if (!result.success) throw new ValidationError(zodToErrors(result.error))
  return result.data
}

const cuerpoGrande = () =>
  new ValidationError([
    { field: '_', rule: 'tamano', message: 'El cuerpo no puede pasar de 64 KB' },
  ])

/** Lee el cuerpo por trozos y corta en cuanto pasa del tope, sin fiarse de `Content-Length`. */
async function leerCuerpo(req: Request): Promise<string> {
  if (Number(req.headers.get('content-length') ?? 0) > MAX_CUERPO) throw cuerpoGrande()
  if (!req.body) return ''
  const lector = req.body.getReader()
  const trozos: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await lector.read()
    if (done) break
    total += value.byteLength
    if (total > MAX_CUERPO) {
      await lector.cancel()
      throw cuerpoGrande()
    }
    trozos.push(value)
  }
  return Buffer.concat(trozos).toString('utf8')
}

/** El error de un parámetro de query repetido; lo usan la API y las páginas que leen la URL. */
export function repeatedParam(field: string) {
  return { field, rule: 'repeated', message: 'Este parámetro solo puede venir una vez' }
}

/**
 * Los parámetros de la query validados con Zod. Un parámetro repetido es 422:
 * `?license=MIT&license=Apache-2.0` se quedaría en silencio con el último, y
 * un filtro que no filtra lo que dice no se acepta (H-08). Varias licencias
 * van en un solo parámetro, separadas por comas.
 */
export function parseQuery<S extends z.ZodType>(req: Request, schema: S): z.output<S> {
  const searchParams = new URL(req.url).searchParams
  const repeated = [...new Set(searchParams.keys())].filter(
    (key) => searchParams.getAll(key).length > 1,
  )
  if (repeated.length) throw new ValidationError(repeated.map(repeatedParam))
  const params = Object.fromEntries(searchParams.entries())
  const result = schema.safeParse(params)
  if (!result.success) throw new ValidationError(zodToErrors(result.error))
  return result.data
}

/**
 * Los parámetros de la ruta validados con Zod. Un id con forma inválida es
 * un 404, indistinguible de uno que no existe: no viene de un campo del
 * cuerpo, y decir «id mal formado» ya es decir algo (specs/library · «Id de
 * otra cuenta»).
 */
export function parseParams<S extends z.ZodType>(params: unknown, schema: S): z.output<S> {
  const result = schema.safeParse(params)
  if (!result.success) throw new NotFoundError()
  return result.data
}

/**
 * La dirección de quien pide, para el rate limiting. Las cabeceras
 * `cf-connecting-ip` y `x-forwarded-for` las escribe quien quiera si no hay
 * un proxy propio delante que las sobrescriba; por eso solo se leen con
 * `TRUST_PROXY=true` (H-07). Sin proxy, todas las peticiones comparten
 * clave: un Route Handler de Next no ve la dirección del socket.
 *
 * Una IPv6 cuenta por su /64 (H-20): quien tiene un bloque /64, que es lo
 * normal, puede salir con una dirección nueva en cada petición.
 */
export function clientAddress(req: Request): string {
  if (!readEnv().TRUST_PROXY) return 'sin-proxy'
  const direccion =
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'sin-proxy'
  return direccion.includes(':') ? prefijo64(direccion) : direccion
}

/** Los cuatro primeros grupos de una IPv6, con `::` expandido; una IPv4 mapeada queda como IPv4. */
function prefijo64(ipv6: string): string {
  const mapeada = ipv6.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i)
  if (mapeada?.[1]) return mapeada[1]
  const [izquierda = '', derecha] = ipv6.toLowerCase().split('::')
  const grupos = izquierda ? izquierda.split(':') : []
  if (derecha !== undefined) {
    const finales = derecha ? derecha.split(':') : []
    grupos.push(...Array<string>(8 - grupos.length - finales.length).fill('0'), ...finales)
  }
  return `${grupos
    .slice(0, 4)
    .map((g) => g.replace(/^0+(?=.)/, ''))
    .join(':')}::/64`
}
