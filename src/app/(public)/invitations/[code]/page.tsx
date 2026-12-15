import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";

import {
  devSignInAvailable,
  getSessionUser,
  googleSignInAvailable,
} from "@/server/auth";
import { systemClock } from "@/server/clock";
import { db } from "@/server/db/client";
import {
  InvitationInvalidError,
  NotAvailableError,
} from "@/server/services/errors";
import {
  type InvitationPreview,
  previewInvitation,
} from "@/server/services/invitations";
import { isInvitationCode } from "@/shared/invitations";
import type { Language } from "@/shared/languages";

import { InvitationScreen } from "./invitation-screen";

// The Invitation screen (docs/02-UX-DESIGN.md, section 1, flow C, and section
// 2.3, screen 3; design decision 7 of the T-08 change). One state per visit:
// no longer valid, signed out, sent to One last step, already in the group,
// or ready to accept or decline. The markup is in invitation-screen.tsx.

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("invitation");
  return { title: t("title") };
}

/** The preview, or null for a link that no longer works or never did (BR-08, BR-13). */
async function loadPreview(
  code: string,
  userId: string | null,
  language: Language,
): Promise<InvitationPreview | null> {
  if (!isInvitationCode(code)) return null;
  try {
    return await previewInvitation(db, systemClock, code, userId, language);
  } catch (error) {
    if (
      error instanceof NotAvailableError ||
      error instanceof InvitationInvalidError
    ) {
      return null;
    }
    throw error;
  }
}

export default async function InvitationPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { code } = await params;
  const user = await getSessionUser();
  const language = (await getLocale()) as Language;

  const preview = await loadPreview(code, user?.id ?? null, language);
  if (!preview) {
    return <InvitationScreen state="noLongerValid" />;
  }
  const invitation = {
    inviterName: preview.inviterName,
    groupName: preview.groupName,
    type: preview.type,
  };

  if (!user) {
    const { error } = await searchParams;
    return (
      <InvitationScreen
        state="signedOut"
        code={code}
        invitation={invitation}
        google={googleSignInAvailable()}
        devSignIn={devSignInAvailable()}
        signInError={Boolean(error)}
      />
    );
  }

  if (!user.onboarded) {
    redirect(`/onboarding?invitation=${code}`);
  }

  if (preview.alreadyInGroup) {
    return <InvitationScreen state="alreadyInGroup" />;
  }

  return <InvitationScreen state="ready" code={code} invitation={invitation} />;
}
