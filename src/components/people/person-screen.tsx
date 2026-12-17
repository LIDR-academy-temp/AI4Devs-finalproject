import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { RecipientView } from "@/server/services/recipients";

import { PersonForm } from "./person-form";

// The person page and the new person form around the form: Back to People and
// the title, which is the person's name or "New person"
// (docs/02-UX-DESIGN.md, section 2.4). Back shows its text, as on the item
// form, so it sits on its own row above the title.

export function PersonScreen(
  props: { groupId: string; person?: undefined } | { person: RecipientView },
) {
  const t = useTranslations("people");
  const tItem = useTranslations("item");
  const { person } = props;
  return (
    <>
      <header className="gap-space-md flex flex-col items-start">
        <Button asChild variant="secondary" className="px-4">
          <Link href="/people">
            <ArrowLeftIcon aria-hidden />
            {tItem("back")}
          </Link>
        </Button>
        <h1 className="text-headline-xl-mobile md:text-headline-xl max-w-full min-w-0 font-bold text-balance [overflow-wrap:anywhere]">
          {person ? person.name : t("newTitle")}
        </h1>
      </header>
      <PersonForm
        groupId={"groupId" in props ? props.groupId : ""}
        person={person}
      />
    </>
  );
}
