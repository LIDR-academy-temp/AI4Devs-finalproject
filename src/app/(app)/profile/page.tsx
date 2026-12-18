import { MailIcon } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { initialsOf } from "@/components/app-shell/app-shell";

import { loadShell } from "../shell-data";

import { ProfileForm } from "./profile-form";

// Profile (docs/02-UX-DESIGN.md, section 2.3, screen 12; FR-04): language,
// WhatsApp number, the email setting, and sign out. Groups, creating a group,
// deleting the account, and reporting a problem come in milestone 2.
//
// Laid out after design/stitch/12-profile: the title, then a card with the
// user's initials, name, and email, then the settings' cards. The shell's
// loading state, src/app/(app)/loading.tsx, copies these cards' heights:
// update it when they change.

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("profile");
  return { title: t("title") };
}

export default async function ProfilePage() {
  const t = await getTranslations("profile");
  const { user: me } = await loadShell();

  return (
    <>
      <h1 className="text-headline-xl-mobile md:text-headline-xl font-bold">
        {t("title")}
      </h1>
      {(me.name || me.email) && (
        <div className="border-border bg-card shadow-card flex items-center gap-4 rounded-xl border-[1.5px] p-5">
          <span
            className="bg-primary text-primary-foreground text-headline-md flex size-16 shrink-0 items-center justify-center rounded-full"
            aria-hidden
          >
            {initialsOf(me.name, me.email)}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {me.name && (
              <p className="text-headline-md font-semibold break-words">
                {me.name}
              </p>
            )}
            {me.email && (
              <p className="text-body-md text-muted-foreground flex items-start gap-2">
                <MailIcon
                  className="text-secondary-foreground mt-0.5 size-5 shrink-0"
                  aria-hidden
                />
                <span className="min-w-0 break-all">{me.email}</span>
              </p>
            )}
          </div>
        </div>
      )}
      <ProfileForm
        language={me.language ?? "es"}
        whatsappNumber={me.whatsappNumber}
        receiveEmails={me.receiveEmails}
      />
    </>
  );
}
