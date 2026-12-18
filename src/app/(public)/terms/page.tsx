import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { LegalPage } from "@/components/legal/legal-page";
import { TERMS_EFFECTIVE_DATE } from "@/shared/legal";

import { loadLegalDocument } from "../legal-document";
import { WelcomeLanguage } from "../welcome-language";

// The Terms of Service (docs/02-UX-DESIGN.md, section 2.3, screen 14; FR-40),
// for anyone, signed in or not, with no redirect.

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("legal");
  return { title: t("termsOfService") };
}

export default async function TermsPage() {
  const { signedIn, ...document } = await loadLegalDocument(
    "terms",
    TERMS_EFFECTIVE_DATE,
  );
  return (
    <LegalPage
      {...document}
      languageSwitch={signedIn ? undefined : <WelcomeLanguage />}
    />
  );
}
