import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";

import { ItemForm } from "./item-form";

// The add and edit screens around the item form: Back and the title
// (docs/02-UX-DESIGN.md, section 2.4). Back shows its text, as on the item
// page, so it sits on its own row: with the title it doesn't fit at 360px.

export function ItemFormScreen({
  mode,
  backHref,
  ...form
}: { mode: "add" | "edit"; backHref: string } & ComponentProps<
  typeof ItemForm
>) {
  const t = useTranslations("itemForm");
  const tItem = useTranslations("item");
  return (
    <>
      <header className="gap-space-md flex flex-col items-start">
        <Button asChild variant="secondary" className="px-4">
          <Link href={backHref}>
            <ArrowLeftIcon aria-hidden />
            {tItem("back")}
          </Link>
        </Button>
        <h1 className="text-headline-xl-mobile md:text-headline-xl font-bold text-balance">
          {mode === "add" ? t("addTitle") : t("editTitle")}
        </h1>
      </header>
      <ItemForm key={form.item?.id ?? "new"} {...form} />
    </>
  );
}
