import { expect, test } from '@playwright/test';
import { catalogs, findLayoutProblems, setLocalePreference } from './support';

const WIDTHS = [360, 768, 1280];

for (const width of WIDTHS) {
  for (const locale of ['es', 'en'] as const) {
    test(`a ${width} px en ${locale} se ve completa y sin desplazamiento horizontal`, async ({
      page,
      context,
      baseURL,
    }) => {
      await setLocalePreference(context, baseURL, locale);
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');

      await expect(page.getByText(catalogs[locale].home.message)).toBeVisible();
      expect(await findLayoutProblems(page)).toEqual([]);
    });
  }
}

// Se usa una página estática: en la real, React puede retirar lo insertado al hidratarla.
for (const [problem, content] of [
  ['se sale de la pantalla', '<div style="width: 2000px">ancho</div>'],
  [
    'recorta su contenido',
    '<div style="width: 100px; overflow: hidden"><p style="width: 500px">ancho</p></div>',
  ],
] as const) {
  test(`la comprobación detecta un elemento que ${problem}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.setContent(`<main>${content}</main>`);

    expect(await findLayoutProblems(page)).toContainEqual(expect.stringContaining(problem));
  });
}
