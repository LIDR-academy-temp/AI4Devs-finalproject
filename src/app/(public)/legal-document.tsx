import type { RichTranslationValues } from "next-intl";
import { getFormatter, getTranslations } from "next-intl/server";
import Link from "next/link";
import type { ReactNode } from "react";

import {
  inlineLinkClassName,
  type LegalSection,
} from "@/components/legal/legal-page";
import { getSessionUser } from "@/server/auth";
import { supportEmail } from "@/server/support-email";
import { calendarDate } from "@/i18n/formats";
import {
  GOOGLE_PERMISSIONS_URL,
  GOOGLE_USER_DATA_POLICY_URL,
} from "@/shared/legal";

import en from "@/i18n/en.json";

// Loads the Privacy Policy or the Terms of Service for their page (FR-40; T-41
// design decision 2). Each namespace's keys are its sections, in reading
// order; in each section, `heading` comes first, then its blocks: `p…` is a
// paragraph, and consecutive `li…` messages make one list.

export type LegalNamespace = "privacy" | "terms";

/**
 * The translator for keys built from the document's structure, such as
 * `privacy.whoWeAre.p1`. TypeScript checks each message's arguments against
 * a literal key, which a key built at run time can't be; the unit tests check
 * these messages instead (tests/unit/legal-pages.test.ts, translations.test.ts).
 */
type DocumentTranslator = {
  (key: string): string;
  rich(key: string, values: RichTranslationValues): ReactNode;
};

export async function loadLegalDocument(
  namespace: LegalNamespace,
  effectiveDate: string,
) {
  const t = await getTranslations();
  const message = t as unknown as DocumentTranslator;
  const format = await getFormatter();
  const email = supportEmail();

  const tags = {
    mail: (chunks: ReactNode) => (
      <a href={`mailto:${email}`} className={inlineLinkClassName}>
        {chunks}
      </a>
    ),
    strong: (chunks: ReactNode) => (
      <strong className="font-semibold">{chunks}</strong>
    ),
    privacy: (chunks: ReactNode) => (
      <Link href="/privacy" className={inlineLinkClassName}>
        {chunks}
      </Link>
    ),
    terms: (chunks: ReactNode) => (
      <Link href="/terms" className={inlineLinkClassName}>
        {chunks}
      </Link>
    ),
    google: (chunks: ReactNode) => (
      <a href={GOOGLE_USER_DATA_POLICY_URL} className={inlineLinkClassName}>
        {chunks}
      </a>
    ),
    googlePermissions: (chunks: ReactNode) => (
      <a href={GOOGLE_PERMISSIONS_URL} className={inlineLinkClassName}>
        {chunks}
      </a>
    ),
  };

  // Both languages have the same sections and blocks in the same order
  // (tests/unit/legal-pages.test.ts), so the English file gives the structure.
  const structure = en[namespace] as Record<string, Record<string, string>>;
  const sections: LegalSection[] = Object.entries(structure).map(
    ([id, blocks]) => ({
      id,
      heading: message(`${namespace}.${id}.heading`),
      blocks: Object.keys(blocks)
        .filter((block) => block !== "heading")
        .map((block) => ({
          kind: block.startsWith("li") ? "item" : "paragraph",
          content: message.rich(`${namespace}.${id}.${block}`, {
            ...tags,
            email,
          }),
        })),
    }),
  );

  return {
    title: t(
      namespace === "privacy" ? "legal.privacyPolicy" : "legal.termsOfService",
    ),
    effective: t("legal.effective", {
      date: format.dateTime(calendarDate(effectiveDate), "long"),
    }),
    sections,
    productName: t("common.appName"),
    backLabel: t("legal.back"),
    // The language selector is for a person who isn't signed in; a user's
    // language is the one saved in Profile (docs/02-UX-DESIGN.md, section 2.8).
    signedIn: Boolean(await getSessionUser()),
  };
}
