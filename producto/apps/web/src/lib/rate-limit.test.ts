import { afterEach, describe, expect, it } from 'vitest'
import { checkRateLimit, configureRateLimit, rateLimitSize } from './rate-limit'

/**
 * H-20 · Una clave nueva por petición (una IPv6 distinta, un email
 * distinto) dejaba un contador que no se borraba nunca: el proceso web
 * crecía sin límite.
 */
describe('rate limit', () => {
  afterEach(() => configureRateLimit({ max: 10, windowMs: 60_000 }))

  it('los contadores vencidos se borran', async () => {
    configureRateLimit({ max: 10, windowMs: 20 })
    for (let i = 0; i < 100; i++) checkRateLimit(`clave-${i}`)
    expect(rateLimitSize()).toBe(100)
    await new Promise((r) => setTimeout(r, 40))
    checkRateLimit('otra')
    expect(rateLimitSize()).toBe(1)
  })
})
