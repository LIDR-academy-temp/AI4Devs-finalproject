import Link from "next/link";
import type { ReactNode } from "react";

import { PublicHeader } from "../brand/public-header";
import { Button } from "../ui/button";

// The About page (docs/02-UX-DESIGN.md, section 2.3, screen 15; DESIGN.md,
// About Page): what the app is, for people who aren't signed in and for
// Google's brand verification. Presentational: the page loads the text.

export type AboutStep = { title: string; text: string };

export type AboutPageText = {
  productName: string;
  title: string;
  lead: string;
  howItWorks: string;
  steps: AboutStep[];
  notAStoreTitle: string;
  notAStore: string;
  googleTitle: string;
  /** Holds an inline link to the Privacy Policy. */
  google: ReactNode;
  whoCanUseTitle: string;
  whoCanUse: string;
  getStarted: string;
  privacyPolicy: string;
  termsOfService: string;
  /** Holds the contact address as an email link. */
  contact: ReactNode;
};

const cardClassName =
  "border-border bg-card shadow-card p-space-md md:p-space-lg flex flex-col gap-3 rounded-xl border-[1.5px]";

export function AboutPage({
  text,
  languageSwitch,
}: {
  text: AboutPageText;
  /** The language selector, for a person who isn't signed in. */
  languageSwitch?: ReactNode;
}) {
  return (
    <div className="px-margin py-space-xl md:px-margin-desktop gap-space-lg mx-auto flex min-h-dvh w-full max-w-[720px] flex-col">
      <PublicHeader
        productName={text.productName}
        languageSwitch={languageSwitch}
      />

      <main className="gap-space-xl flex flex-col">
        <div className="flex max-w-[70ch] flex-col gap-3">
          <h1 className="text-headline-xl-mobile md:text-headline-xl tracking-tight text-balance">
            {text.title}
          </h1>
          <p className="text-body-lg text-muted-foreground">{text.lead}</p>
        </div>

        <section aria-labelledby="how-it-works" className="flex flex-col gap-4">
          <h2
            id="how-it-works"
            className="text-headline-md font-semibold text-balance"
          >
            {text.howItWorks}
          </h2>
          <ol className="flex flex-col gap-4">
            {text.steps.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span
                  aria-hidden
                  className="bg-primary text-primary-foreground text-label-lg flex size-10 shrink-0 items-center justify-center rounded-full font-semibold"
                >
                  {index + 1}
                </span>
                <div className="flex max-w-[70ch] flex-col gap-1 pt-1">
                  <h3 className="text-headline-md font-semibold">
                    {step.title}
                  </h3>
                  <p className="text-body-lg">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="not-a-store" className={cardClassName}>
          <h2 id="not-a-store" className="text-headline-md font-semibold">
            {text.notAStoreTitle}
          </h2>
          <p className="text-body-lg max-w-[70ch]">{text.notAStore}</p>
        </section>

        <section aria-labelledby="google-account" className={cardClassName}>
          <h2 id="google-account" className="text-headline-md font-semibold">
            {text.googleTitle}
          </h2>
          <p className="text-body-lg max-w-[70ch] [overflow-wrap:anywhere]">
            {text.google}
          </p>
        </section>

        <section aria-labelledby="who-can-use" className="flex flex-col gap-4">
          <div className="flex flex-col gap-3">
            <h2 id="who-can-use" className="text-headline-md font-semibold">
              {text.whoCanUseTitle}
            </h2>
            <p className="text-body-lg max-w-[70ch]">{text.whoCanUse}</p>
          </div>
          <Button asChild className="w-full md:w-auto md:self-start">
            <Link href="/">{text.getStarted}</Link>
          </Button>
        </section>
      </main>

      <footer className="border-border pt-space-md flex flex-col gap-2 border-t">
        <div className="-mx-2 flex flex-wrap gap-x-2">
          <Button asChild variant="link">
            <Link href="/privacy">{text.privacyPolicy}</Link>
          </Button>
          <Button asChild variant="link">
            <Link href="/terms">{text.termsOfService}</Link>
          </Button>
        </div>
        <p className="text-body-md text-muted-foreground [overflow-wrap:anywhere]">
          {text.contact}
        </p>
      </footer>
    </div>
  );
}
