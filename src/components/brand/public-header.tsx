import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "./logo";

// The header of the public pages: the About page, the Privacy Policy, and the
// Terms of Service (DESIGN.md, Legal Page). The logo and the product name link
// to the app's start, which takes each person where they belong.

export function PublicHeader({
  productName,
  languageSwitch,
}: {
  productName: string;
  /** The language selector, for a person who isn't signed in. */
  languageSwitch?: ReactNode;
}) {
  return (
    <header className="gap-space-md flex flex-wrap items-center justify-between">
      <Link
        href="/"
        className="focus-visible:ring-ring text-headline-md flex min-h-12 items-center gap-3 rounded-md font-semibold outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
      >
        <Logo size={40} />
        {productName}
      </Link>
      {languageSwitch}
    </header>
  );
}
