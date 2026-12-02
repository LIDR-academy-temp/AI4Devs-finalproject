import { createElement, type ReactNode } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

/**
 * El README de GitHub como Markdown saneado (specs/library · «README
 * hostil», prompt maestro §43). `react-markdown` no interpreta HTML crudo, y
 * `skipHtml` lo descarta del todo: un `<script>` o un `<iframe>` no se
 * ejecuta ni se incrusta, y el resto del Markdown se ve. Los enlaces salen
 * con `rel="noopener noreferrer"` y en pestaña nueva.
 *
 * Sin JSX a propósito: así la prueba unitaria lo renderiza con
 * `react-dom/server` sin depender del `jsx: preserve` que Next exige en el
 * tsconfig de la web.
 */
export function Readme({ markdown }: { markdown: string }) {
  return createElement(
    'div',
    { className: 'readme text-sm leading-relaxed', 'data-testid': 'readme' },
    createElement(
      Markdown,
      {
        remarkPlugins: [remarkGfm],
        skipHtml: true,
        components: {
          a: ({ href, children }: { href?: string; children?: ReactNode }) =>
            createElement(
              'a',
              {
                href,
                target: '_blank',
                rel: 'noopener noreferrer',
                className: 'text-accent underline',
              },
              children,
            ),
          // Un bloque de código ancho hace scroll horizontal, y sin foco no se
          // recorre con el teclado (axe: scrollable-region-focusable).
          pre: ({ children }: { children?: ReactNode }) =>
            createElement('pre', { tabIndex: 0 }, children),
          // Los títulos del README bajan dos niveles: la página tiene su h1
          // (el repositorio) y la tarjeta del README su h2. Un `#` del README
          // como h1 dejaba dos h1 en el detalle.
          ...Object.fromEntries(
            (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const).map((tag, i) => [
              tag,
              ({ children }: { children?: ReactNode }) =>
                createElement(`h${Math.min(i + 3, 6)}`, null, children),
            ]),
          ),
        },
      },
      markdown,
    ),
  )
}
