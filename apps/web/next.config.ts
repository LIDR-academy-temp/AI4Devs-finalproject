import { fileURLToPath } from 'node:url'
import type { NextConfig } from 'next'
import { POLITICA_API } from './src/lib/csp'

const nextConfig: NextConfig = {
  // Los paquetes del workspace se consumen como TypeScript sin compilar.
  transpilePackages: ['@rgm/shared', '@rgm/db', '@rgm/github', '@rgm/ai', '@rgm/search'],
  // La imagen de producción (docker/Dockerfile.web) copia solo la salida
  // standalone. En un monorepo el trazado de dependencias parte de la raíz.
  output: 'standalone',
  outputFileTracingRoot: fileURLToPath(new URL('../..', import.meta.url)),
  poweredByHeader: false,
  // Cabeceras de seguridad (prompt maestro §41, H-24). La CSP de las páginas
  // lleva un nonce por petición y la pone `src/proxy.ts`; la de `/api` es fija.
  // HSTS sin `includeSubDomains`: el dominio puede tener otros subdominios que
  // no son de esta app. Sobre http el navegador la ignora.
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        source: '/api/:path*',
        headers: [{ key: 'Content-Security-Policy', value: POLITICA_API }],
      },
    ]
  },
}

export default nextConfig
