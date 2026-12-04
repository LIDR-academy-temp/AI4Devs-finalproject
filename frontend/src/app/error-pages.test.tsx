import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createTranslator, NextIntlClientProvider } from 'next-intl';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import en from '../../messages/en.json';
import es from '../../messages/es.json';
import ErrorPage from './error';
import GlobalError from './global-error';
import NotFoundPage, { generateMetadata } from './not-found';

const request = vi.hoisted(() => ({ locale: 'en' }));

vi.mock('next-intl/server', () => ({
  getTranslations: async (namespace: 'notFound') =>
    createTranslator({
      locale: request.locale,
      messages: request.locale === 'es' ? es : en,
      namespace,
    }),
}));

afterEach(() => {
  cleanup();
  document.cookie = 'NEXT_LOCALE=; max-age=0';
});

describe.each([
  ['es', es],
  ['en', en],
] as const)('páginas de aviso en %s', (locale, messages) => {
  const renderWithMessages = (page: React.ReactElement) =>
    render(
      <NextIntlClientProvider locale={locale} messages={messages}>
        {page}
      </NextIntlClientProvider>,
    );

  it('la dirección inexistente avisa y ofrece volver al inicio', async () => {
    request.locale = locale;
    renderWithMessages(<NotFoundPage />);

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(messages.notFound.heading);
    const link = screen.getByRole('link', { name: messages.notFound.backHome });
    expect(link.getAttribute('href')).toBe('/');
    await expect(generateMetadata()).resolves.toEqual({ title: messages.notFound.title });
  });

  it('el error inesperado avisa y permite reintentar', () => {
    const retry = vi.fn();
    renderWithMessages(<ErrorPage retry={retry} />);

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(messages.error.heading);
    fireEvent.click(screen.getByRole('button', { name: messages.error.retry }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it('el fallo de la estructura común usa el idioma guardado', async () => {
    document.cookie = `NEXT_LOCALE=${locale}`;
    const page = document.implementation.createHTMLDocument('');
    // Este componente dibuja el documento entero, así que necesita uno propio.
    const root = createRoot(page);

    await act(async () => root.render(<GlobalError retry={() => undefined} />));

    expect(page.documentElement.lang).toBe(locale);
    expect(page.body.textContent).toContain(messages.error.heading);
    expect(page.body.textContent).toContain(messages.error.retry);
    await act(async () => root.unmount());
  });
});
