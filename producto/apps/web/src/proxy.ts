import { NextResponse, type NextRequest } from 'next/server'
import { politicaDeContenido } from '@/lib/csp'

/**
 * Un nonce nuevo por petición de página y la CSP que lo lleva (H-24). Next
 * lee el nonce de la cabecera `Content-Security-Policy` de la petición y se
 * lo pone a sus scripts; por eso va en la petición y en la respuesta. Solo
 * funciona con páginas dinámicas: lo son todas (`app/layout.tsx`).
 */
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const politica = politicaDeContenido({
    nonce,
    desarrollo: process.env.NODE_ENV === 'development',
    https: (process.env.AUTH_URL ?? '').startsWith('https://'),
  })
  const cabeceras = new Headers(request.headers)
  cabeceras.set('x-nonce', nonce)
  cabeceras.set('Content-Security-Policy', politica)
  const respuesta = NextResponse.next({ request: { headers: cabeceras } })
  respuesta.headers.set('Content-Security-Policy', politica)
  return respuesta
}

// Las páginas, sin la API (lleva su propia política en next.config.ts), los
// estáticos ni las peticiones de prefetch.
export const config = {
  matcher: [
    {
      source: '/((?!api|_next/static|_next/image|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
}
