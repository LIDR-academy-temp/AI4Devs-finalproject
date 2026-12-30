import type { BrowserContext, Page } from '@playwright/test';
import en from '../messages/en.json' with { type: 'json' };
import es from '../messages/es.json' with { type: 'json' };

export const catalogs = { es, en };

export async function setLocalePreference(
  context: BrowserContext,
  baseURL: string | undefined,
  value: string,
): Promise<void> {
  await context.addCookies([{ name: 'NEXT_LOCALE', value, url: baseURL ?? '' }]);
}

/** Desplazamiento horizontal, elementos que se salen de la pantalla y contenido recortado. */
export async function findLayoutProblems(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const problems: string[] = [];
    const root = document.documentElement;
    if (root.scrollWidth > root.clientWidth) {
      problems.push(`desplazamiento horizontal: ${root.scrollWidth} > ${root.clientWidth}`);
    }

    for (const element of document.querySelectorAll<HTMLElement>('main, main *')) {
      const name = `<${element.tagName.toLowerCase()}>`;
      const box = element.getBoundingClientRect();
      if (box.left < -1 || box.right > root.clientWidth + 1) {
        problems.push(`${name} se sale de la pantalla`);
      }
      const style = getComputedStyle(element);
      const clipsX = style.overflowX === 'hidden' || style.overflowX === 'clip';
      const clipsY = style.overflowY === 'hidden' || style.overflowY === 'clip';
      if (
        (clipsX && element.scrollWidth > element.clientWidth + 1) ||
        (clipsY && element.scrollHeight > element.clientHeight + 1)
      ) {
        problems.push(`${name} recorta su contenido`);
      }
    }

    return problems;
  });
}
