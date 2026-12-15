import {
  HouseIcon,
  Link2OffIcon,
  ShoppingCartIcon,
  UserCheckIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { initialsOf } from "@/components/app-shell/app-shell";
import { Button } from "@/components/ui/button";
import type { InvitationPreview } from "@/server/services/invitations";
import { invitationPath } from "@/shared/invitations";

import { WelcomeActions } from "../../welcome-actions";
import { WelcomeLanguage } from "../../welcome-language";
import { InvitationActions } from "./invitation-actions";

// The markup of the Invitation screen, one state at a time. The page loads the
// invitation and picks the state; this file only lays it out.

type Invitation = Pick<InvitationPreview, "inviterName" | "groupName" | "type">;

export type InvitationScreenProps =
  | { state: "noLongerValid" }
  | { state: "alreadyInGroup" }
  | {
      state: "signedOut";
      code: string;
      invitation: Invitation;
      google: boolean;
      devSignIn: boolean;
      signInError: boolean;
    }
  | { state: "ready"; code: string; invitation: Invitation };

function Screen({ children }: { children: ReactNode }) {
  return (
    <main className="px-margin py-space-xl md:px-margin-desktop gap-space-lg mx-auto flex min-h-dvh w-full max-w-[640px] flex-col justify-center">
      {children}
    </main>
  );
}

const card =
  "border-border bg-card shadow-card flex flex-col gap-4 rounded-xl border-[1.5px] p-5 md:p-6";

/** A state with one message and a way back: no longer valid, or already in the group. */
async function MessageCard({
  icon: Icon,
  tone,
  message,
}: {
  icon: typeof Link2OffIcon;
  tone: "unavailable" | "joined";
  message: string;
}) {
  const tStates = await getTranslations("states");
  return (
    <Screen>
      <section className={`${card} items-center text-center`}>
        <span
          className={
            tone === "unavailable"
              ? "bg-status-unavailable-bg text-status-unavailable-text flex size-16 items-center justify-center rounded-full"
              : "bg-accent text-accent-foreground flex size-16 items-center justify-center rounded-full"
          }
        >
          <Icon className="size-8" aria-hidden />
        </span>
        <h1 className="text-headline-lg font-bold">{message}</h1>
        <Button asChild className="w-full">
          <Link href="/">
            <HouseIcon aria-hidden />
            {tStates("goToStart")}
          </Link>
        </Button>
      </section>
    </Screen>
  );
}

/** Who invites, to which group, and as what, with what that role does (FR-06). */
async function InvitationDetails({
  invitation,
  children,
}: {
  invitation: Invitation;
  children: ReactNode;
}) {
  const t = await getTranslations("invitation");
  const tCommon = await getTranslations("common");
  const TypeIcon = invitation.type === "member" ? UsersIcon : ShoppingCartIcon;
  return (
    <section className={card}>
      <div className="flex items-center gap-3">
        <span
          className="bg-primary text-primary-foreground text-label-lg flex size-12 shrink-0 items-center justify-center rounded-full"
          aria-hidden
        >
          {initialsOf(invitation.inviterName, null)}
        </span>
        <h1 className="text-headline-md min-w-0 font-bold break-words">
          {t("invitesYou", { name: invitation.inviterName })}
        </h1>
      </div>
      <div className="bg-secondary flex flex-col gap-2 rounded-xl p-4">
        <p className="text-body-md text-muted-foreground font-semibold">
          {t("groupLabel")}
        </p>
        <div className="flex items-center gap-3">
          <span className="bg-primary text-primary-foreground flex size-12 shrink-0 items-center justify-center rounded-xl">
            <UsersIcon className="size-6" aria-hidden />
          </span>
          <p className="text-headline-md min-w-0 font-bold break-words">
            {invitation.groupName}
          </p>
        </div>
      </div>
      <div className="bg-muted flex flex-col gap-3 rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-label-lg">{t("invitedAs")}</p>
          <p className="bg-primary text-primary-foreground text-label-lg inline-flex items-center gap-2 rounded-full px-3 py-1">
            <TypeIcon className="size-4" aria-hidden />
            {tCommon(`membershipTypes.${invitation.type}`)}
          </p>
        </div>
        <p className="text-body-lg text-muted-foreground">
          {t(`roleDescription.${invitation.type}`)}
        </p>
      </div>
      {children}
    </section>
  );
}

export async function InvitationScreen(props: InvitationScreenProps) {
  const t = await getTranslations("invitation");

  switch (props.state) {
    case "noLongerValid":
      return (
        <MessageCard
          icon={Link2OffIcon}
          tone="unavailable"
          message={t("noLongerValid")}
        />
      );
    case "alreadyInGroup":
      return (
        <MessageCard
          icon={UserCheckIcon}
          tone="joined"
          message={t("alreadyInGroup")}
        />
      );
    case "signedOut":
      return (
        <Screen>
          <WelcomeLanguage />
          <InvitationDetails invitation={props.invitation}>
            <p className="text-body-lg text-muted-foreground">
              {t("signInToAccept")}
            </p>
            <WelcomeActions
              google={props.google}
              devSignIn={props.devSignIn}
              signInError={props.signInError}
              returnTo={invitationPath(props.code)}
            />
          </InvitationDetails>
        </Screen>
      );
    case "ready":
      return (
        <Screen>
          <InvitationDetails invitation={props.invitation}>
            <InvitationActions code={props.code} />
          </InvitationDetails>
        </Screen>
      );
  }
}
