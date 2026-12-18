import { cookies, headers } from "next/headers";
import type { Messages } from "next-intl";
import { getRequestConfig } from "next-intl/server";

import { getSessionUser } from "../server/auth";
import { browserLanguage, DEFAULT_LANGUAGE } from "../server/http/language";
import {
  isLanguage,
  type Language,
  LANGUAGE_COOKIE,
} from "../shared/languages";
import en from "./en.json";
import es from "./es.json";
import { pageTimeZone, TIME_ZONE_COOKIE } from "../shared/time-zone";
import { formats } from "./formats";

// The language of each page (FR-37, docs/02-UX-DESIGN.md, section 2.8): the
// signed-in user's, then the one chosen on Welcome or One last step, then the
// browser's, then Spanish. Addresses carry no language (design decision 6 of
// the T-04 change). Dates and numbers are formatted in the same language, and
// times of day in the device's time zone, which the browser sends in a cookie
// (FR-38).

// TypeScript reads each English text exactly (en.d.json.ts) and the Spanish ones
// as plain strings. The Spanish file is given the English file's type: unit
// tests check that both have the same keys and the same variables
// (tests/unit/translations.test.ts).
const messages: Record<Language, Messages> = { en, es: es as Messages };

export async function pageLanguage(): Promise<Language> {
  const user = await getSessionUser();
  if (user?.language) return user.language;
  const chosen = (await cookies()).get(LANGUAGE_COOKIE)?.value;
  if (isLanguage(chosen)) return chosen;
  return (
    browserLanguage((await headers()).get("accept-language")) ??
    DEFAULT_LANGUAGE
  );
}

export default getRequestConfig(async () => {
  const locale = await pageLanguage();
  const timeZone = pageTimeZone((await cookies()).get(TIME_ZONE_COOKIE)?.value);
  return { locale, messages: messages[locale], formats, timeZone };
});
