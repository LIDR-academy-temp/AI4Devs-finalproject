import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { LegalPage } from "@/components/legal/legal-page";
import { PRIVACY_EFFECTIVE_DATE } from "@/shared/legal";

import { loadLegalDocument } from "../legal-document";
import { WelcomeLanguage } from "../welcome-language";

// The Privacy Policy (docs/02-UX-DESIGN.md, section 2.3, screen 13; FR-40),
// for anyone, signed in or not, with no redirect.

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("legal");
  return { title: t("privacyPolicy") };
}

export default async function PrivacyPage() {
  const { signedIn, ...document } = await loadLegalDocument(
    "privacy",
    PRIVACY_EFFECTIVE_DATE,
  );
  return (
    <LegalPage
      {...document}
      languageSwitch={signedIn ? undefined : <WelcomeLanguage />}
    />
  );
}
