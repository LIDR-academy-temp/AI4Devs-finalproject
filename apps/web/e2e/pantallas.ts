import { expect, type Page } from '@playwright/test'

/**
 * Las pantallas clave de S12, con datos: login, inicio con el buscador (la
 * biblioteca), detalle y búsqueda. La cuenta y el repositorio se crean por la
 * API, que comparte cookies con la página, para que la prueba mire la
 * pantalla y no el camino hasta ella (ese ya lo recorre `flujo.e2e.ts`).
 */
export const PANTALLAS = [
  { nombre: 'login', ruta: () => '/login', conSesion: false },
  { nombre: 'inicio', ruta: () => '/library', conSesion: true },
  { nombre: 'detalle', ruta: (id: string) => `/repositories/${id}`, conSesion: true },
  { nombre: 'busqueda', ruta: () => '/search?q=vectores%20en%20postgres', conSesion: true },
] as const

let contador = 0

/** Una cuenta nueva con `pgvector/pgvector` guardado y su análisis de IA completado. */
export async function cuentaConRepositorio(page: Page, prefijo: string): Promise<{ id: string }> {
  contador += 1
  const email = `${prefijo}-${Date.now()}-${contador}@example.com`
  const alta = await page.request.post('/api/v1/auth/register', {
    data: { email, password: 'secreto123', passwordConfirmation: 'secreto123' },
  })
  expect(alta.status()).toBe(201)
  const guardado = await page.request.post('/api/v1/repositories', {
    data: { url: 'https://github.com/pgvector/pgvector' },
  })
  expect([200, 201]).toContain(guardado.status())
  const { data } = (await guardado.json()) as { data: { id: string } }
  // El análisis llega por la cola, con el proveedor falso: sin él, la
  // pantalla cambia según cuándo se mire.
  await expect
    .poll(
      async () => {
        const res = await page.request.get(`/api/v1/repositories/${data.id}`)
        const cuerpo = (await res.json()) as {
          data: { repository: { analysis: { status: string } } }
        }
        return cuerpo.data.repository.analysis.status
      },
      { timeout: 30_000 },
    )
    .toBe('COMPLETED')
  return { id: data.id }
}
