/**
 * Prueba de `scripts/auditar-dependencias.mjs`.
 *
 * La clasificación falla en silencio de dos formas: reintentando un aviso de
 * verdad, que entonces solo llega más tarde, o tratando como aviso un fallo
 * del registro, que vuelve a pedir relanzar a mano. Cada caso es una salida
 * de `pnpm audit` escrita con los mensajes de pnpm 10.34: `AUDIT_BAD_RESPONSE`
 * y `AUDIT_ENDPOINT_NOT_EXISTS` de su `audit`, y `request to … failed,
 * reason: …` del `node-fetch` que lleva dentro. Si pnpm cambia de cliente
 * HTTP, estos textos se vuelven a leer en su `dist/pnpm.cjs`.
 */
import { esFalloDeRed } from './auditar-dependencias.mjs'

const BAD_RESPONSE = (a, b) =>
  ` ERR_PNPM_AUDIT_BAD_RESPONSE  The audit endpoint (at https://registry.npmjs.org/-/npm/v1/security/audits/quick) responded with ${a}: <html>. Fallback endpoint (at https://registry.npmjs.org/-/npm/v1/security/audits) responded with ${b}: <html>`

const CASOS = [
  {
    nombre: 'un aviso alto no se reintenta',
    salida:
      '│ high │ next: Denial of Service │\n38 vulnerabilities found\nSeverity: 2 low | 22 moderate | 10 high | 4 critical',
    red: false,
  },
  {
    nombre: 'un aviso cuyo título habla de timeouts sigue siendo un aviso',
    salida: '│ high │ undici: ETIMEDOUT handling leaks sockets │\n1 vulnerability found',
    red: false,
  },
  { nombre: 'un 503 del registro se reintenta', salida: BAD_RESPONSE(503, 503), red: true },
  { nombre: 'un 429 del registro se reintenta', salida: BAD_RESPONSE(429, 502), red: true },
  { nombre: 'un 400 del registro no es de red', salida: BAD_RESPONSE(400, 400), red: false },
  {
    nombre: 'un endpoint que no existe no es de red',
    salida:
      " ERR_PNPM_AUDIT_ENDPOINT_NOT_EXISTS  The audit endpoint (at https://registry.npmjs.org/-/npm/v1/security/audits/quick) doesn't exist.",
    red: false,
  },
  {
    nombre: 'un DNS que no responde se reintenta',
    salida:
      'request to https://registry.npmjs.org/-/npm/v1/security/audits/quick failed, reason: getaddrinfo EAI_AGAIN registry.npmjs.org',
    red: true,
  },
  {
    nombre: 'una conexión cortada se reintenta',
    salida: 'request to https://registry.npmjs.org/ failed, reason: read ECONNRESET',
    red: true,
  },
  {
    nombre: 'un error cualquiera no se reintenta',
    salida: ' ERR_PNPM_LOCKFILE_BREAKING_CHANGE',
    red: false,
  },
]

let fallos = 0
for (const { nombre, salida, red } of CASOS) {
  const obtenido = esFalloDeRed(salida)
  if (obtenido === red) {
    console.log(`ok    ${nombre}`)
  } else {
    fallos += 1
    console.log(`FALLA ${nombre}: se esperaba ${red ? 'reintento' : 'rojo a la primera'}`)
  }
}
console.log(`${CASOS.length - fallos}/${CASOS.length} casos`)
process.exit(fallos ? 1 : 0)
