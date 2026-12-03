/**
 * `pnpm audit --audit-level=high`, con reintento solo cuando lo que falla es
 * la red.
 *
 * La auditoría consulta el registro de npm, así que un rojo puede ser un 503
 * del registro o un DNS que no responde, y no una vulnerabilidad. Relanzar a
 * mano el job entero cuesta diez minutos y enseña a relanzar sin leer. Aquí
 * se reintenta, con espera creciente, lo que es de red: un 5xx o un 429 del
 * registro y los errores de conexión de Node. Un aviso alto o crítico sale en
 * rojo a la primera: reintentarlo solo retrasaría la noticia.
 *
 * Uso: node scripts/auditar-dependencias.mjs
 * La prueba de la clasificación está en `scripts/probar-auditoria.mjs`.
 */
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const INTENTOS = 3
const ESPERA_MS = 15_000

// `ERR_PNPM_AUDIT_BAD_RESPONSE` cita el código de los dos endpoints que probó.
const ESTADO = /responded with (\d{3})/g
const CONEXION =
  /\b(ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|ECONNREFUSED|EPIPE|UND_ERR_[A-Z_]+)\b|socket hang up|network timeout/

/** Si la salida de `pnpm audit` es de un fallo de red y no de un aviso. */
export function esFalloDeRed(salida) {
  if (/vulnerabilit(y|ies) found/i.test(salida)) return false
  const estados = [...salida.matchAll(ESTADO)].map((m) => m[1])
  if (estados.length) return estados.some((e) => e === '429' || e.startsWith('5'))
  return CONEXION.test(salida)
}

function auditar() {
  const r = spawnSync('pnpm', ['audit', '--audit-level=high'], {
    encoding: 'utf8',
    shell: process.platform === 'win32',
  })
  const salida = `${r.stdout ?? ''}${r.stderr ?? ''}`
  process.stdout.write(salida)
  return { codigo: r.status ?? 1, salida }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (let intento = 1; ; intento++) {
    const { codigo, salida } = auditar()
    if (codigo === 0) process.exit(0)
    if (intento >= INTENTOS || !esFalloDeRed(salida)) process.exit(codigo)
    const espera = ESPERA_MS * intento
    console.log(
      `\nauditar-dependencias: fallo de red, reintento ${intento + 1} en ${espera / 1000} s`,
    )
    await new Promise((r) => setTimeout(r, espera))
  }
}
