import { githubConnectionBodySchema } from '@rgm/shared'
import { handle, ok, parseBody } from '@/lib/http'
import { checkRateLimit } from '@/lib/rate-limit'
import { getSessionUser } from '@/lib/session'
import {
  connectGitHub,
  disconnectGitHub,
  getGitHubConnection,
} from '@/modules/discovery/github-connection'

/** GET /api/v1/github-connection · con sesión · mi conexión con GitHub, o `data: null`. */
export const GET = handle(async (req) => {
  const user = await getSessionUser(req)
  return ok(await getGitHubConnection(user.id))
})

/**
 * PUT /api/v1/github-connection · con sesión · conectar un usuario de GitHub
 * y sincronizar sus estrellas. `202`: la importación va por la cola. Con
 * límite por cuenta, porque cada llamada pregunta a GitHub.
 */
export const PUT = handle(async (req) => {
  const user = await getSessionUser(req)
  const body = await parseBody(req, githubConnectionBodySchema)
  checkRateLimit(`github-connection:${user.id}`)
  return ok(await connectGitHub(user.id, body), { status: 202 })
})

/** DELETE /api/v1/github-connection · con sesión · dejar de sincronizar; la biblioteca no cambia. */
export const DELETE = handle(async (req) => {
  const user = await getSessionUser(req)
  await disconnectGitHub(user.id)
  return new Response(null, { status: 204 })
})
