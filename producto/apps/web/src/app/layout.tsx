import type { Metadata, Viewport } from 'next'
import './globals.css'

// Todas las páginas se renderizan por petición: la CSP lleva un nonce nuevo
// cada vez (`src/proxy.ts`), y una página estática saldría sin él, con sus
// scripts bloqueados.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'RepoGitHubMind',
  description: 'Tu biblioteca personal y buscable de repositorios de GitHub',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fafafa' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0f17' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  )
}
