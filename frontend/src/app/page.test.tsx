import { cleanup, render, screen } from '@testing-library/react';
import { createTranslator, NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it, vi } from 'vitest';
import en from '../../messages/en.json';
import es from '../../messages/es.json';
import RootLayout, { generateMetadata } from './layout';
import HomePage from './page';

const request = vi.hoisted(() => ({ locale: 'en' }));

vi.mock('next-intl/server', () => ({
  getLocale: async () => request.locale,
  getTranslations: async (namespace: 'metadata') =>
    createTranslator({
      locale: request.locale,
      messages: request.locale === 'es' ? es : en,
      namespace,
    }),
}));

afterEach(cleanup);

describe.each([
  ['es', es],
  ['en', en],
])('página de inicio en %s', (locale, messages) => {
  it('muestra sus textos', () => {
    render(
      <NextIntlClientProvider locale={locale} messages={messages}>
        <HomePage />
      </NextIntlClientProvider>,
    );

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(messages.home.heading);
    expect(screen.getByRole('main').textContent).toContain(messages.home.message);
  });

  it('traduce el título y declara el idioma', async () => {
    request.locale = locale;

    await expect(generateMetadata()).resolves.toMatchObject({ title: messages.metadata.title });
    const html = await RootLayout({ children: null });
    expect(html.props.lang).toBe(locale);
  });
});
