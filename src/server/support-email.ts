// The contact address the Privacy Policy and the Terms of Service publish
// (FR-40), from SUPPORT_EMAIL (docs/06-INFRASTRUCTURE.md, section 7). Without
// it the pages fail and show the error screen, never a policy with no contact.
export function supportEmail(): string {
  const value = process.env.SUPPORT_EMAIL?.trim();
  if (!value)
    throw new Error(
      "SUPPORT_EMAIL isn't set (docs/06-INFRASTRUCTURE.md, section 7).",
    );
  return value;
}
