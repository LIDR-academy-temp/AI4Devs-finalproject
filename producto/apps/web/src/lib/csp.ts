/**
 * La Content Security Policy de las páginas (H-24). La aplica `src/proxy.ts`
 * con un nonce nuevo en cada petición; Next lo lee de la cabecera y se lo
 * pone a sus scripts. Las rutas de `/api` llevan una política cerrada fija,
 * en `next.config.ts`.
 *
 * - `script-src` solo con el nonce y `'strict-dynamic'`: ningún script en
 *   línea ni de otro origen. `'unsafe-eval'` solo en desarrollo, donde React
 *   lo usa para reconstruir pilas; en producción no.
 * - `img-src` admite cualquier https: los README de GitHub enlazan imágenes e
 *   insignias de cualquier sitio. Ese sitio ve la IP de quien abre el
 *   detalle; `Referrer-Policy` no le da la ruta.
 * - `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'` y
 *   `form-action 'self'`, siempre.
 * - `upgrade-insecure-requests` solo bajo https: en local, sobre http,
 *   pediría los recursos por https y la página no cargaría.
 */
export function politicaDeContenido(opciones: {
  nonce: string
  desarrollo: boolean
  https: boolean
}): string {
  const { nonce, desarrollo, https } = opciones
  const directivas = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${desarrollo ? " 'unsafe-eval'" : ''}`,
    // En desarrollo la capa de errores de Next pone estilos en línea, y un
    // nonce en la directiva anula `'unsafe-inline'`.
    desarrollo ? "style-src 'self' 'unsafe-inline'" : `style-src 'self' 'nonce-${nonce}'`,
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    desarrollo ? "connect-src 'self' ws: wss:" : "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(https ? ['upgrade-insecure-requests'] : []),
  ]
  return directivas.join('; ')
}

/** La de las respuestas de `/api`: JSON, nada que cargar ni que enmarcar. */
export const POLITICA_API = "default-src 'none'; frame-ancestors 'none'"
