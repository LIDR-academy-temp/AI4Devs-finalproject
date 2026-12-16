"use client";

import {
  ArrowLeftIcon,
  EllipsisIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { Ref } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ItemAction } from "@/shared/items";

// The item page's header (docs/02-UX-DESIGN.md, section 2.4): Back, the
// item's name, and the ⋯ menu with Edit and Delete when the user has them.
// The name takes the focus after an action, through `headingRef`.

export function ItemHeader({
  name,
  backHref,
  editHref,
  menu,
  headingRef,
  menuButtonRef,
  onDelete,
}: {
  name: string;
  backHref: string;
  editHref: string;
  menu: readonly ItemAction[];
  headingRef: Ref<HTMLHeadingElement>;
  menuButtonRef: Ref<HTMLButtonElement>;
  /** Opens the delete confirmation. */
  onDelete: () => void;
}) {
  const t = useTranslations("item");

  return (
    <header className="flex items-start gap-2">
      <Button asChild variant="secondary" className="px-3">
        <Link href={backHref} aria-label={t("back")}>
          <ArrowLeftIcon aria-hidden />
        </Link>
      </Button>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-headline-xl-mobile md:text-headline-xl min-w-0 flex-1 self-center font-bold [overflow-wrap:anywhere] outline-none"
      >
        {name}
      </h1>
      {menu.length > 0 && (
        // Not modal, like the other menus: a modal menu hides the page from
        // screen readers while its controls stay focusable.
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              ref={menuButtonRef}
              variant="secondary"
              className="px-3"
              aria-label={t("moreActions")}
            >
              <EllipsisIcon aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" collisionPadding={16}>
            {menu.includes("edit") && (
              <DropdownMenuItem asChild>
                <Link href={editHref}>
                  <PencilIcon aria-hidden />
                  {t("edit")}
                </Link>
              </DropdownMenuItem>
            )}
            {menu.includes("delete") && (
              <DropdownMenuItem
                className="text-destructive"
                onSelect={onDelete}
              >
                <Trash2Icon aria-hidden />
                {t("delete")}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </header>
  );
}
