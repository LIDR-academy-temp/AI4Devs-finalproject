type Messages = { [key: string]: string | Messages };

function flatten(messages: Messages, prefix = ''): Map<string, string> {
  return new Map(
    Object.entries(messages).flatMap(([key, value]) =>
      typeof value === 'string'
        ? [[`${prefix}${key}`, value] as const]
        : [...flatten(value, `${prefix}${key}.`)],
    ),
  );
}

/** Textos que faltan o están vacíos en alguno de los idiomas. */
export function findTranslationProblems(catalogs: Record<string, Messages>): string[] {
  const flat = Object.entries(catalogs).map(
    ([locale, messages]) => [locale, flatten(messages)] as const,
  );
  const keys = new Set(flat.flatMap(([, texts]) => [...texts.keys()]));

  return [...keys].sort().flatMap((key) =>
    flat.flatMap(([locale, texts]) => {
      const text = texts.get(key);
      if (text === undefined) return [`falta "${key}" en ${locale}`];
      return text.trim() === '' ? [`"${key}" está vacío en ${locale}`] : [];
    }),
  );
}
