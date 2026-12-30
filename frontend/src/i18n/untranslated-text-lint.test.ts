// @vitest-environment node
import { join } from 'node:path';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..', '..');
const TEXT_RULES = ['react/jsx-no-literals', 'local/no-untranslated-text'];

const eslint = new ESLint({ cwd: ROOT });

/** Líneas que el lint del proyecto señala como texto sin traducir en una pantalla. */
async function findUntranslated(jsx: string): Promise<number> {
  const code = `export default function Probe({ ok, t }: { ok: boolean; t: (key: string) => string }) {
  return ${jsx};
}`;
  const [result] = await eslint.lintText(code, { filePath: join(ROOT, 'src/app/probe.tsx') });
  return (
    result?.messages.filter((message) => TEXT_RULES.includes(message.ruleId ?? '')).length ?? 0
  );
}

describe('lint contra el texto sin traducir', { timeout: 60_000 }, () => {
  it.each([
    '<p>Hola</p>',
    "<p>{'Hola'}</p>",
    '<p>{`Hola`}</p>',
    "<p>{ok ? 'Hola' : t('x')}</p>",
    "<p>{ok ? t('x') : 'Adiós'}</p>",
    "<p>{ok && 'Hola'}</p>",
    "<p>{t('x') || 'Hola'}</p>",
    "<p>{t('x') + ' hola'}</p>",
    '<p>{`${t("x")} hola`}</p>',
    '<input placeholder="Hola" />',
    '<img alt="Foto" src="x" />',
    "<button aria-label={ok ? 'Abrir' : t('x')} />",
    '<span title={`Hola`} />',
    '<Notice heading="Hola" />',
  ])('señala %s', async (jsx) => {
    expect(await findUntranslated(jsx)).toBeGreaterThan(0);
  });

  it.each([
    "<p>{t('home.message')}</p>",
    "<p>{ok ? t('a') : t('b')}</p>",
    "<p>{ok && <span>{t('a')}</span>}</p>",
    '<img alt="" src="photo.jpg" />',
    '<a className="text-lg" href="/inicio" data-slot="link" />',
    '<input placeholder={t(\'a\')} type="text" />',
    "<p>{t('a')} {t('b')}</p>",
  ])('admite %s', async (jsx) => {
    expect(await findUntranslated(jsx)).toBe(0);
  });
});
