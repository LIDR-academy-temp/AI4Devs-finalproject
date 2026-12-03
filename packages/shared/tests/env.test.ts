import { describe, expect, it } from 'vitest'
import { readEnv } from '../src/env'

const BASE = {
  DATABASE_URL: 'postgres://rgm:rgm@localhost:5434/repogithubmind',
  AUTH_SECRET: 'x'.repeat(32),
}

/**
 * H-19 · La cookie de sesión lleva `Secure` si `AUTH_URL` es https. En
 * producción detrás de un proxy (`TRUST_PROXY=true`, Cloudflare Tunnel), el
 * navegador habla https aunque la web escuche en http: un `AUTH_URL` en http
 * ahí sacaría la cookie sin `Secure`, y se rechaza al arrancar.
 */
describe('readEnv', () => {
  it('en producción detrás de un proxy, AUTH_URL en http no arranca', () => {
    expect(() =>
      readEnv({
        ...BASE,
        NODE_ENV: 'production',
        TRUST_PROXY: 'true',
        AUTH_URL: 'http://app.example.com',
      }),
    ).toThrow(/AUTH_URL/)
  })

  it('en https, o sin proxy, o fuera de producción, arranca', () => {
    for (const env of [
      { NODE_ENV: 'production', TRUST_PROXY: 'true', AUTH_URL: 'https://app.example.com' },
      { NODE_ENV: 'production', TRUST_PROXY: 'false', AUTH_URL: 'http://localhost:3000' },
      { NODE_ENV: 'test', TRUST_PROXY: 'true', AUTH_URL: 'http://localhost:3001' },
    ]) {
      expect(() => readEnv({ ...BASE, ...env })).not.toThrow()
    }
  })
})
