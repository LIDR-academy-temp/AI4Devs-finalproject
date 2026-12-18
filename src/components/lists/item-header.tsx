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

// The item page's header (docs/02-UX-DESIGN.md, section 2.4; the Stitch
// screen 06-item-page): Back, and More actions with Edit and Delete when the
// user has them, each with its icon and text (DESIGN.md: no icon-only
// controls). Where the row is too narrow for both, More actions wraps to its
// own line, on the right.

export function ItemHeader({
  backHref,
  editHref,
  menu,
  menuButtonRef,
  onDelete,
}: {
  backHref: string;
  editHref: string;
  menu: readonly ItemAction[];
  menuButtonRef: Ref<HTMLButtonElement>;
  /** Opens the delete confirmation. */
  onDelete: () => void;
}) {
  const t = useTranslations("item");

  return (
    <header className="flex flex-wrap items-center gap-2">
      <Button asChild variant="secondary" className="px-4">
        <Link href={backHref}>
          <ArrowLeftIcon aria-hidden />
          {t("back")}
        </Link>
      </Button>
      {menu.length > 0 && (
        // Not modal, like the other menus: a modal menu hides the page from
        // screen readers while its controls stay focusable.
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              ref={menuButtonRef}
              variant="secondary"
              className="ml-auto px-4"
            >
              <EllipsisIcon aria-hidden />
              {t("moreActions")}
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
