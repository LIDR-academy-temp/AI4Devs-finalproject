import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { PANTALLAS, cuentaConRepositorio } from './pantallas'

/**
 * S12 · Regresión visual de las pantallas clave, en claro y en oscuro, a
 * 375 px y en escritorio. Snapshots de Playwright, no Chromatic: sin
 * servicios ni secretos externos.
 *
 * Las líneas base son las de Linux en CI (`*-linux.png`): la fuente del
 * sistema cambia de una máquina a otra, y una línea base de otro sistema no
 * compara nada. En Windows y macOS la prueba se salta y lo dice. Para
 * renovarlas, el job de Playwright sube las capturas nuevas como artefacto y
 * se revisan a mano antes de fijarlas.
 *
 * Lo que cambia entre ejecuciones va tapado: el email de la cuenta, que es
 * único, las fechas relativas («hace 1 día»), que calcula el servidor con la
 * hora actual, y las fechas de hoy (cuándo se guardó, se leyó y se analizó).
 * El indicador de desarrollo de Next no sale: el E2E corre `next dev`.
 *
 * A 375 px, la barra de navegación fija sale a la altura de la pantalla en
 * la captura de página entera, no al final: es como Playwright compone
 * `fullPage`, y es igual en cada ejecución.
 */
const TAMANOS = [
  { nombre: '375', width: 375, height: 812 },
  { nombre: '1280', width: 1280, height: 800 },
] as const

test.skip(process.platform !== 'linux', 'las líneas base son las de Linux en CI')

const hoy = () =>
  new Date().toLocaleDateString('es', { year: 'numeric', month: 'short', day: 'numeric' })

const cambiante = (page: Page) => [
  page.getByTitle(/@example\.com$/),
  page.getByText(/hace \d+ (día|días|mes|meses|año|años)/),
  page.getByText(hoy()),
]

for (const esquema of ['light', 'dark'] as const) {
  for (const tamano of TAMANOS) {
    test(`pantallas clave · ${esquema} · ${tamano.nombre}`, async ({ page }, info) => {
      test.skip(info.project.name !== 'escritorio', 'cada caso fija su propio tamaño')
      await page.setViewportSize({ width: tamano.width, height: tamano.height })
      await page.emulateMedia({ colorScheme: esquema, reducedMotion: 'reduce' })
      const captura = (nombre: string) =>
        expect(page).toHaveScreenshot(`${nombre}-${esquema}-${tamano.nombre}.png`, {
          fullPage: true,
          mask: cambiante(page),
          stylePath: join(info.project.testDir, 'visual.css'),
        })

      for (const pantalla of PANTALLAS.filter((p) => !p.conSesion)) {
        await page.goto(pantalla.ruta())
        await captura(pantalla.nombre)
      }

      const { id } = await cuentaConRepositorio(page, `visual-${esquema}-${tamano.nombre}`)
      for (const pantalla of PANTALLAS.filter((p) => p.conSesion)) {
        await page.goto(pantalla.ruta(id))
        await page.waitForLoadState('networkidle')
        await captura(pantalla.nombre)
      }
    })
  }
}
