import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { RecipientView } from "@/server/services/recipients";

import { PersonForm } from "./person-form";

// The person page and the new person form around the form: Back to People and
// the title, which is the person's name or "New person"
// (docs/02-UX-DESIGN.md, section 2.4).

export function PersonScreen(
  props: { groupId: string; person?: undefined } | { person: RecipientView },
) {
  const t = useTranslations("people");
  const tItem = useTranslations("item");
  const { person } = props;
  return (
    <>
      <header className="flex items-center gap-2">
        <Button asChild variant="secondary" className="px-3">
          <Link href="/people" aria-label={tItem("back")}>
            <ArrowLeftIcon aria-hidden />
          </Link>
        </Button>
        <h1 className="text-headline-xl-mobile md:text-headline-xl min-w-0 font-bold [overflow-wrap:anywhere]">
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
