'use client';

import { NextIntlClientProvider } from 'next-intl';
import { useSyncExternalStore } from 'react';
import en from '../../messages/en.json';
import es from '../../messages/es.json';
import { readBrowserLocale } from '@/i18n/browser-locale';
import { defaultLocale } from '@/i18n/locales';
import ErrorPage from './error';
import './globals.css';

const catalogs = { es, en };
const subscribe = () => () => undefined;

/** Sustituye a la estructura común cuando esta falla, así que trae su idioma y sus textos. */
export default function GlobalError({ retry }: Readonly<{ retry: () => void }>) {
  const locale = useSyncExternalStore(
    subscribe,
    () => readBrowserLocale(document.cookie),
    () => defaultLocale,
  );
  const messages = catalogs[locale];

  return (
    <html lang={locale}>
      <body>
        <title>{messages.error.title}</title>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ErrorPage retry={retry} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
