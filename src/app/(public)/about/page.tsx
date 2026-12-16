import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import type { ReactNode } from "react";

import { AboutPage } from "@/components/about/about-page";
import { inlineLinkClassName } from "@/components/legal/legal-page";
import { getSessionUser } from "@/server/auth";
import { supportEmail } from "@/server/support-email";

import { WelcomeLanguage } from "../welcome-language";

// The About page (docs/02-UX-DESIGN.md, section 2.3, screen 15; FR-41): what
// the app is, for anyone, signed in or not, with no redirect. It is the home
// page given to Google (T-41 design decision 8).

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("about.title"), description: t("welcome.about") };
}

export default async function About() {
  const t = await getTranslations("about");
  const tLegal = await getTranslations("legal");
  const tCommon = await getTranslations("common");
  const email = supportEmail();
  // The language selector is for a person who isn't signed in; a user's
  // language is the one saved in Profile (docs/02-UX-DESIGN.md, section 2.8).
  const signedIn = Boolean(await getSessionUser());

  return (
    <AboutPage
      languageSwitch={signedIn ? undefined : <WelcomeLanguage />}
      text={{
        productName: tCommon("appName"),
        title: t("title"),
        lead: t("lead"),
        howItWorks: t("howItWorks"),
        steps: [
          { title: t("requestTitle"), text: t("request") },
          { title: t("reserveTitle"), text: t("reserve") },
          { title: t("purchaseTitle"), text: t("purchase") },
          { title: t("shipTitle"), text: t("ship") },
        ],
        notAStoreTitle: t("notAStoreTitle"),
        notAStore: t("notAStore"),
        googleTitle: t("googleTitle"),
        google: t.rich("google", {
          privacy: (chunks: ReactNode) => (
            <Link href="/privacy" className={inlineLinkClassName}>
              {chunks}
            </Link>
          ),
        }),
        whoCanUseTitle: t("whoCanUseTitle"),
        whoCanUse: t("whoCanUse"),
        getStarted: t("getStarted"),
        privacyPolicy: tLegal("privacyPolicy"),
        termsOfService: tLegal("termsOfService"),
        contact: t.rich("contact", {
          email,
          mail: (chunks: ReactNode) => (
            <a href={`mailto:${email}`} className={inlineLinkClassName}>
              {chunks}
            </a>
          ),
        }),
      }}
    />
  );
}
