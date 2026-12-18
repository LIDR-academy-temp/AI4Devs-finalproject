// The order names are listed in everywhere: ignoring case and accents. The
// database's own order depends on its collation, which differs between
// environments, so names are sorted here instead.

export const NAME_ORDER = new Intl.Collator("es", { sensitivity: "base" });

/** By name, then by ID, so equal names keep a stable order. */
export function sortByName<Named extends { id: string; name: string }>(
  items: readonly Named[],
): Named[] {
  return [...items].sort(
    (a, b) => NAME_ORDER.compare(a.name, b.name) || a.id.localeCompare(b.id),
  );
}
