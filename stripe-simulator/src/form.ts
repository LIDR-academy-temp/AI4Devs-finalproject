export type Form = { [key: string]: string | Form };

/** Reads Stripe's form encoding: "items[0][price]=x" becomes { items: { 0: { price: 'x' } } }. */
export function parseForm(text: string): Form {
  const root: Form = {};
  for (const [name, value] of new URLSearchParams(text)) {
    const keys = name.split(/[[\]]+/).filter(Boolean);
    const last = keys.pop()!;
    let node = root;
    for (const key of keys) node = (node[key] ??= {}) as Form;
    node[last] = value;
  }
  return root;
}
