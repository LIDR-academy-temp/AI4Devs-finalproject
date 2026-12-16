// The contact address the About page, the Privacy Policy, and the Terms of
// Service publish (FR-40, FR-41), from SUPPORT_EMAIL
// (docs/06-INFRASTRUCTURE.md, section 7). Without a real address the pages
// fail and show the error screen, never a policy with no way to reach anyone.

/** The domains reserved for examples, such as the one in `.env.example`. */
const EXAMPLE_DOMAIN = /@example\.(com|net|org)$/i;

export function supportEmail(): string {
  const value = process.env.SUPPORT_EMAIL?.trim();
  if (!value)
    throw new Error(
      "SUPPORT_EMAIL isn't set (docs/06-INFRASTRUCTURE.md, section 7).",
    );
  if (process.env.NODE_ENV === "production" && EXAMPLE_DOMAIN.test(value))
    throw new Error(
      "SUPPORT_EMAIL is still the example address; set the real one (docs/06-INFRASTRUCTURE.md, section 7).",
    );
  return value;
}
