import { RateLimitError } from '@rgm/shared'

/**
 * Rate limiting por clave en memoria, ventana fija. Suficiente para una
 * instancia (prompt maestro §41); con varias instancias iría a PostgreSQL,
 * y ese es un ADR que no hace falta todavía.
 *
 * Una vez por ventana se borran los contadores vencidos (H-20): con una clave
 * nueva por petición, sin barrido, el `Map` crecía sin límite.
 */
type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()
let config = { max: 10, windowMs: 60_000 }
let nextSweep = 0

export function checkRateLimit(key: string): void {
  const now = Date.now()
  if (now >= nextSweep) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k)
    nextSweep = now + config.windowMs
  }
  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + config.windowMs })
    return
  }
  bucket.count += 1
  if (bucket.count > config.max) throw new RateLimitError()
}

/** Solo para pruebas: cambiar el tope y limpiar las ventanas entre casos. */
export function configureRateLimit(next: Partial<typeof config>): void {
  config = { ...config, ...next }
  buckets.clear()
  nextSweep = 0
}

export function resetRateLimit(): void {
  buckets.clear()
}

export function rateLimitSize(): number {
  return buckets.size
}
