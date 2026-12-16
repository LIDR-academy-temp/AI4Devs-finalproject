import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "../brand/logo";
import { Button } from "../ui/button";

// The Privacy Policy and the Terms of Service (docs/02-UX-DESIGN.md, section
// 2.3, screens 13 and 14; DESIGN.md, Legal Page). Presentational: the page
// loads the text, the date, and the contact address.

export type LegalBlock = {
  kind: "paragraph" | "item";
  content: ReactNode;
};

export type LegalSection = {
  id: string;
  heading: string;
  blocks: LegalBlock[];
};

/**
 * A link inside running text. Its vertical padding gives it a 48px tap area
 * without changing the line height (DESIGN.md, Touch and Interaction Targets).
 */
export const inlineLinkClassName =
  "text-primary hover:text-primary-hover focus-visible:ring-ring rounded-sm py-3 font-semibold underline underline-offset-4 outline-none focus-visible:ring-2";

/** Consecutive list items become one list; each paragraph stands alone. */
function groupBlocks(blocks: LegalBlock[]) {
  const groups: { kind: LegalBlock["kind"]; contents: ReactNode[] }[] = [];
  for (const block of blocks) {
    const last = groups.at(-1);
    if (block.kind === "item" && last?.kind === "item")
      last.contents.push(block.content);
    else groups.push({ kind: block.kind, contents: [block.content] });
  }
  return groups;
}

export function LegalPage({
  title,
  effective,
  sections,
  productName,
  backLabel,
  languageSwitch,
}: {
  title: string;
  /** The effective date, already worded, such as "Effective December 15, 2026". */
  effective: string;
  sections: LegalSection[];
  productName: string;
  backLabel: string;
  /** The language selector, for a person who isn't signed in. */
  languageSwitch?: ReactNode;
}) {
  return (
    <main className="px-margin py-space-xl md:px-margin-desktop gap-space-lg mx-auto flex min-h-dvh w-full max-w-[720px] flex-col">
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

      <div className="flex flex-col gap-2">
        <h1 className="text-headline-xl-mobile md:text-headline-xl tracking-tight text-balance">
          {title}
        </h1>
        <p className="text-body-md text-muted-foreground">{effective}</p>
      </div>

      <article className="border-border bg-card shadow-card gap-space-lg p-space-md md:p-space-lg flex flex-col rounded-xl border-[1.5px]">
        {sections.map((section) => (
          <section
            key={section.id}
            aria-labelledby={`section-${section.id}`}
            className="flex max-w-[70ch] flex-col gap-3"
          >
            <h2
              id={`section-${section.id}`}
              className="text-headline-md font-semibold text-balance"
            >
              {section.heading}
            </h2>
            {groupBlocks(section.blocks).map((group, index) =>
              group.kind === "item" ? (
                <ul
                  key={index}
                  className="text-body-lg flex list-disc flex-col gap-2 pl-6 [overflow-wrap:anywhere]"
                >
                  {group.contents.map((content, item) => (
                    <li key={item}>{content}</li>
                  ))}
                </ul>
              ) : (
                <p
                  key={index}
                  className="text-body-lg [overflow-wrap:anywhere]"
                >
                  {group.contents[0]}
                </p>
              ),
            )}
          </section>
        ))}
      </article>

      <Button asChild variant="link" className="self-start">
        <Link href="/">
          <ArrowLeftIcon aria-hidden />
          {backLabel}
        </Link>
      </Button>
    </main>
  );
}
