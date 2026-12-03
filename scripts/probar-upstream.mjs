#!/usr/bin/env node
/**
 * El repositorio upstream del revisor adversarial existe (R-14).
 *
 * `.github/workflows/revision-adversarial.yml` busca los PR en `UPSTREAM`
 * antes que en este repositorio. Cuando la organización del curso pasó de
 * `LIDR-academy` a `LIDR-academy-temp`, la antigua empezó a responder 404, y
 * el revisor salía en rojo en el primer PR con credencial: «Could not resolve
 * to a Repository». Hasta entonces nadie lo vio, porque los PR de Dependabot
 * no reciben secretos y la puerta se omite.
 *
 * Lee `UPSTREAM` del workflow y pregunta a la API de GitHub. Con
 * `GITHUB_TOKEN` o `GH_TOKEN` en el entorno, autenticado. Sale con 1 si el
 * repositorio no existe, y también si no se pudo comprobar: una comprobación
 * que no corre no es un verde.
 *
 * Uso: node scripts/probar-upstream.mjs
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const workflow = readFileSync(
  join(RAIZ, '.github', 'workflows', 'revision-adversarial.yml'),
  'utf8',
)
const upstream = workflow.match(/^\s*UPSTREAM:\s*'([\w.-]+\/[\w.-]+)'\s*$/m)?.[1]

async function comprobar() {
  if (!upstream) return 'FALLA: revision-adversarial.yml no declara UPSTREAM'
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN
  let respuesta
  try {
    respuesta = await fetch(`https://api.github.com/repos/${upstream}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
  } catch (error) {
    return `FALLA: no se pudo comprobar el upstream ${upstream}: ${error.message}`
  }
  // El cuerpo se lee siempre: con la conexión a medias, salir en Windows
  // rompe libuv y el proceso sale con 127 en vez de 1.
  const cuerpo = await respuesta.json().catch(() => ({}))
  if (respuesta.status === 404)
    return `FALLA: el upstream del revisor no existe: ${upstream} responde 404`
  if (!respuesta.ok)
    return `FALLA: no se pudo comprobar el upstream ${upstream}: HTTP ${respuesta.status}`
  return `ok: el upstream del revisor existe: ${cuerpo.full_name}`
}

const resultado = await comprobar()
console.log(resultado)
process.exitCode = resultado.startsWith('FALLA') ? 1 : 0
