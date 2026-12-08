import { describe, expect, it } from 'vitest'
import { POLITICA_API, politicaDeContenido } from './csp'

const directivas = (politica: string) =>
  Object.fromEntries(
    politica.split(';').map((d) => {
      const [nombre = '', ...valores] = d.trim().split(/\s+/)
      return [nombre, valores.join(' ')]
    }),
  )

/** H-24 · Sin CSP, una inyección en una página no tenía segunda barrera. */
describe('Content Security Policy', () => {
  it('en producción: scripts solo con el nonce, sin eval ni en línea, y nada se enmarca', () => {
    const d = directivas(politicaDeContenido({ nonce: 'abc123', desarrollo: false, https: true }))
    expect(d['script-src']).toBe("'self' 'nonce-abc123' 'strict-dynamic'")
    expect(d['style-src']).toBe("'self' 'nonce-abc123'")
    expect(d['frame-ancestors']).toBe("'none'")
    expect(d['object-src']).toBe("'none'")
    expect(d['base-uri']).toBe("'self'")
    expect(d['form-action']).toBe("'self'")
    expect(d).toHaveProperty('upgrade-insecure-requests')
  })

  it('unsafe-eval solo en desarrollo, y upgrade-insecure-requests solo bajo https', () => {
    expect(politicaDeContenido({ nonce: 'n', desarrollo: true, https: false })).toContain(
      "'unsafe-eval'",
    )
    expect(politicaDeContenido({ nonce: 'n', desarrollo: false, https: false })).not.toMatch(
      /unsafe-eval|upgrade-insecure-requests/,
    )
  })

  it('la de la API no deja cargar nada', () => {
    expect(directivas(POLITICA_API)).toEqual({
      'default-src': "'none'",
      'frame-ancestors': "'none'",
    })
  })
})
