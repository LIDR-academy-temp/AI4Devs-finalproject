import { describe, expect, it } from 'vitest'
import { claveDeDireccion } from './http'

/**
 * H-20 · La clave del rate limit a partir de la dirección que llega en
 * cabecera. Revisión adversarial del bloque S14: una IPv6 mal formada en
 * `X-Forwarded-For` hacía `Array(-1)` y el acceso respondía 500.
 */
describe('claveDeDireccion', () => {
  it.each([
    ['203.0.113.7', '203.0.113.7'],
    ['203.0.113.7:5678', '203.0.113.7'],
    ['2001:db8:0:1::a', '2001:db8:0:1::/64'],
    ['2001:DB8:0:1::B', '2001:db8:0:1::/64'],
    ['2001:0db8:0000:0001:aaaa:bbbb:cccc:dddd', '2001:db8:0:1::/64'],
    ['fe80::1%eth0', 'fe80:0:0:0::/64'],
    ['[2001:db8::1]:443', '2001:db8:0:0::/64'],
    ['::1', '0:0:0:0::/64'],
    ['::ffff:1.2.3.4', '1.2.3.4'],
    ['::ffff:102:304', '1.2.3.4'],
  ])('%s cuenta como %s', (entrada, clave) => {
    expect(claveDeDireccion(entrada)).toBe(clave)
  })

  it.each(['1:2:3:4:5:6:7:8::9', 'no-es-una-ip', '', '2001:db8::1::2'])(
    '%s no revienta: va al cubo de las inválidas',
    (entrada) => {
      expect(claveDeDireccion(entrada)).toBe('direccion-invalida')
    },
  )
})
