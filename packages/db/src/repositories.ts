import { sql } from 'drizzle-orm'
import type { Database } from './client'
import { repositories } from './schema'

/**
 * Lo que se sabe de un repositorio de GitHub: las columnas de `repositories`
 * menos las que gestiona la base. Lo que no llega no se toca al refrescar:
 * el listado de estrellas trae la metadata sin README, lenguajes ni release,
 * y no debe borrar los que ya había.
 */
export type RepositoryValues = Omit<
  typeof repositories.$inferInsert,
  'id' | 'metadataRefreshedAt' | 'searchVector' | 'createdAt' | 'updatedAt'
>

/**
 * Inserta o refresca un repositorio global por el id de GitHub, que es el
 * identificador estable: un repositorio renombrado sigue siendo el mismo
 * (ADR-0008). La carrera de dos altas a la vez la resuelve el índice único,
 * no el código.
 *
 * @returns el id y si la fila es nueva, para que quien importa sepa qué
 *   repositorios necesitan todavía su metadata completa.
 */
export async function upsertRepository(
  db: Pick<Database, 'insert'>,
  data: RepositoryValues,
): Promise<{ id: string; inserted: boolean }> {
  const now = new Date()
  const { githubRepositoryId, ...refresh } = data
  const [row] = await db
    .insert(repositories)
    .values({ ...data, metadataRefreshedAt: now })
    .onConflictDoUpdate({
      target: repositories.githubRepositoryId,
      set: { ...refresh, metadataRefreshedAt: now, updatedAt: now },
    })
    .returning({ id: repositories.id, inserted: sql<boolean>`(xmax = 0)` })
  if (!row) throw new Error(`el alta de ${githubRepositoryId} no devolvió la fila`)
  return row
}
