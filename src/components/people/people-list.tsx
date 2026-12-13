import { ChevronRightIcon, PlusIcon, UserPlusIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/screen-states";
import { Button } from "@/components/ui/button";
import type { RecipientView } from "@/server/services/recipients";

// People (docs/02-UX-DESIGN.md, sections 2.3 and 2.7; FR-09, FR-10): the
// current group's people by name, each with their details and notes, and Add.
// A card opens the person's page.

export function PeopleList({ people }: { people: readonly RecipientView[] }) {
  const t = useTranslations("people");
  const tTabs = useTranslations("tabs");

  return (
    <>
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-headline-xl-mobile md:text-headline-xl font-bold">
          {tTabs("people")}
        </h1>
        {people.length > 0 && (
          <Button asChild>
            <Link href="/people/new">
              <PlusIcon aria-hidden />
              {t("add")}
            </Link>
          </Button>
        )}
      </header>
      {people.length === 0 ? (
        <EmptyState
          icon={UserPlusIcon}
          action={
            <Button asChild>
              <Link href="/people/new">
                <PlusIcon aria-hidden />
                {t("addFirst")}
              </Link>
            </Button>
          }
        >
          {t("noPeople")}
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {people.map((person) => (
            <li key={person.id}>
              <Link
                href={`/people/${person.id}`}
                className="border-border bg-card shadow-card hover:bg-muted focus-visible:ring-ring flex flex-col gap-3 rounded-lg border-[1.5px] p-4 focus-visible:ring-2 focus-visible:outline-none"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="text-headline-md font-bold [overflow-wrap:anywhere]">
                    {person.name}
                  </span>
                  <ChevronRightIcon
                    className="text-muted-foreground mt-1 size-6 shrink-0"
                    aria-hidden
                  />
                </span>
                {person.details.length > 0 && (
                  <dl className="text-body-lg flex flex-col">
                    {person.details.map((detail, index) => (
                      <div
                        key={index}
                        className="border-border flex justify-between gap-4 border-b py-2 last:border-b-0"
                      >
                        <dt className="text-muted-foreground [overflow-wrap:anywhere]">
                          {detail.name}
                        </dt>
                        <dd className="text-right font-semibold [overflow-wrap:anywhere]">
                          {detail.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
                {person.notes && (
                  <p className="text-body-md [overflow-wrap:anywhere] whitespace-pre-wrap">
                    <span className="font-semibold">{t("notes")}: </span>
                    {person.notes}
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
