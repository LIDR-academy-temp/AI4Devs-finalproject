import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import {
  devSignInAvailable,
  getSessionUser,
  googleSignInAvailable,
} from "@/server/auth";

import { mainScreenOf } from "../main-screen";
import { WelcomeActions } from "./welcome-actions";
import { WelcomeLanguage } from "./welcome-language";

// Welcome (docs/02-UX-DESIGN.md, section 2.3, screen 1): the logo, the product
// name, a language selector, Continue with Google, and, below the card, what
// the app does and links to the About page, the Privacy Policy, and the Terms
// of Service. A signed-in user goes on to onboarding or to their main screen
// (design decision 4 of the T-05 change).

export default async function WelcomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getSessionUser();
  if (user) {
    redirect(user.onboarded ? await mainScreenOf(user.id) : "/onboarding");
  }

  const t = await getTranslations("welcome");
  const tLegal = await getTranslations("legal");
  const tAbout = await getTranslations("about");
  const { error } = await searchParams;

  return (
    <main className="px-margin py-space-xl md:px-margin-desktop gap-space-lg mx-auto flex min-h-dvh w-full max-w-[640px] flex-col justify-center">
      <WelcomeLanguage />
      <section className="border-border bg-card shadow-card gap-space-xl pt-space-xl pb-space-lg md:p-space-xl flex flex-col rounded-xl border-[1.5px] px-5">
        <div className="gap-space-md flex flex-col items-center text-center">
          <Logo size={96} />
          <div className="flex flex-col gap-2">
            <h1 className="text-headline-xl-mobile md:text-headline-xl tracking-tight text-balance">
              {t("title")}
            </h1>
            <p className="text-body-lg text-muted-foreground mx-auto max-w-[30ch] text-balance">
              {t("tagline")}
            </p>
          </div>
        </div>
        <WelcomeActions
          google={googleSignInAvailable()}
          devSignIn={devSignInAvailable()}
          signInError={Boolean(error)}
        />
      </section>
      {/* What the app does, and links to the public pages (FR-40, FR-41,
          docs/02-UX-DESIGN.md, section 2.3, screen 1). */}
      <footer className="flex flex-col items-center gap-2 text-center">
        <p className="text-body-md text-muted-foreground max-w-[44ch] text-balance">
          {t("about")}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button asChild variant="link">
            <Link href="/about">{tAbout("title")}</Link>
          </Button>
          <Button asChild variant="link">
            <Link href="/privacy">{tLegal("privacyPolicy")}</Link>
          </Button>
          <Button asChild variant="link">
            <Link href="/terms">{tLegal("termsOfService")}</Link>
          </Button>
        </div>
      </footer>
    </main>
  );
}
