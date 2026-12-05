'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { Star } from 'lucide-react'
import type { GitHubConnection } from '@rgm/shared'
import { ApiError, api } from '@/lib/api'
import { AnalysisPoller } from '@/components/analysis-status'
import { relativeTime } from '@/components/repository-card'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

/**
 * «Tus estrellas de GitHub» (specs/discovery · «Importar mis estrellas de
 * GitHub»). Sin conexión, pide el usuario; conectada, dice cuántas estrellas
 * hay y cuántas entraron nuevas, que las nuevas entran solas cada día (el
 * refresco diario del worker), y deja sincronizar o desconectar. Mientras
 * la sincronización está en cola o en curso, la página se vuelve a leer sola
 * y las tarjetas aparecen sin recargar.
 */
export function GitHubStarsPanel({ connection }: { connection: GitHubConnection | null }) {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function run(action: () => Promise<unknown>) {
    setBusy(true)
    setError(null)
    try {
      await action()
      router.refresh()
    } catch (err) {
      setError(
        err instanceof ApiError
          ? (err.fieldErrors.username ?? err.message)
          : 'Algo falló. Inténtalo de nuevo.',
      )
    } finally {
      setBusy(false)
    }
  }

  function connect(e: FormEvent) {
    e.preventDefault()
    if (!username.trim()) {
      setError('Escribe tu usuario de GitHub')
      return
    }
    void run(async () => {
      await api.connectGitHub({ username: username.trim() })
      setUsername('')
    })
  }

  if (!connection) {
    return (
      <Card className="mb-6">
        <form
          onSubmit={connect}
          noValidate
          className="flex flex-col gap-2 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <Input
              label="Importa tus estrellas de GitHub"
              name="username"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="tu-usuario"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              error={error ?? undefined}
            />
          </div>
          <Button type="submit" disabled={busy} variant="ghost" className="gap-2">
            <Star size={16} aria-hidden /> {busy ? 'Conectando…' : 'Importar'}
          </Button>
        </form>
        <p className="mt-2 text-sm text-muted">
          Sin contraseña: solo se lee tu lista pública de estrellas.
        </p>
      </Card>
    )
  }

  const syncing = connection.status === 'QUEUED' || connection.status === 'SYNCING'
  return (
    <Card className="mb-6">
      <AnalysisPoller pending={syncing} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-medium">
            <Star size={16} aria-hidden className="shrink-0 text-accent" />
            <span className="truncate">Estrellas de @{connection.username}</span>
          </p>
          <p role="status" className="text-sm text-muted">
            {syncing
              ? 'Importando tus estrellas…'
              : connection.status === 'FAILED'
                ? 'No se pudo sincronizar. Se reintentará; también puedes sincronizar ahora.'
                : `${connection.starredCount ?? 0} ${connection.starredCount === 1 ? 'estrella' : 'estrellas'} · ${connection.importedCount ?? 0} ${connection.importedCount === 1 ? 'nueva' : 'nuevas'} en tu biblioteca · sincronizado ${relativeTime(connection.lastSyncedAt)}`}
          </p>
          {connection.status === 'SYNCED' ? (
            <p className="text-sm text-muted">Las estrellas nuevas entran solas una vez al día.</p>
          ) : null}
          {connection.truncated && !syncing ? (
            <p className="text-sm text-muted">
              Tienes más de {connection.starredCount} estrellas: se importan las más recientes.
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 gap-2">
          <Button
            type="button"
            variant="ghost"
            disabled={busy || syncing}
            onClick={() => void run(() => api.connectGitHub({ username: connection.username }))}
          >
            Sincronizar ahora
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            onClick={() => void run(() => api.disconnectGitHub())}
          >
            Desconectar
          </Button>
        </div>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </Card>
  )
}
