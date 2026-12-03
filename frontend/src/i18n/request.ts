import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';
import { loadConfig } from './load-config';
import { LOCALE_COOKIE } from './locales';

export default getRequestConfig(async () => {
  const store = await cookies();
  return loadConfig(store.get(LOCALE_COOKIE)?.value);
});
