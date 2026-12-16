"use client";

import {
  CircleCheckIcon,
  CircleOffIcon,
  PencilIcon,
  ShoppingCartIcon,
  TruckIcon,
  UndoDotIcon,
} from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { MouseEvent } from "react";

import { Button } from "@/components/ui/button";
import type { ItemAction } from "@/shared/items";

// The item page's main button and secondary actions for the user and the
// status (docs/02-UX-DESIGN.md, section 2.5). Reserve and release get the
// pressed button, which takes the focus back when there is no answer.

export function ItemActionButtons({
  main,
  secondary,
  editHref,
  pending,
  canShip,
  onReserve,
  onPurchase,
  onShip,
  onRelease,
  onUnavailable,
}: {
  main: ItemAction | null;
  secondary: readonly ItemAction[];
  editHref: string;
  /** The action whose request is running, if any. */
  pending: ItemAction | undefined;
  /** Whether the shipping sheet has its choices, so I shipped it can open it. */
  canShip: boolean;
  onReserve: (button: HTMLButtonElement) => void;
  onPurchase: () => void;
  onShip: () => void;
  onRelease: (button: HTMLButtonElement) => void;
  onUnavailable: () => void;
}) {
  const t = useTranslations("item");
  const tShipping = useTranslations("shipping");
  const busy = pending !== undefined;

  return (
    <>
      {main === "reserve" && (
        <Button
          onClick={(event: MouseEvent<HTMLButtonElement>) =>
            onReserve(event.currentTarget)
          }
          disabled={busy}
          aria-busy={pending === "reserve"}
        >
          <ShoppingCartIcon aria-hidden />
          {t("reserve")}
        </Button>
      )}
      {main === "purchase" && (
        <Button onClick={onPurchase} disabled={busy}>
          <CircleCheckIcon aria-hidden />
          {t("purchase")}
        </Button>
      )}
      {main === "ship" && canShip && (
        <Button onClick={onShip} disabled={busy}>
          <TruckIcon aria-hidden />
          {tShipping("shipIt")}
        </Button>
      )}
      {main === "edit" && (
        <Button asChild>
          <Link href={editHref}>
            <PencilIcon aria-hidden />
            {t("edit")}
          </Link>
        </Button>
      )}

      {secondary.length > 0 && (
        <div className="flex flex-wrap justify-center gap-x-4">
          {secondary.includes("release") && (
            <Button
              variant="link"
              onClick={(event: MouseEvent<HTMLButtonElement>) =>
                onRelease(event.currentTarget)
              }
              disabled={busy}
              aria-busy={pending === "release"}
            >
              <UndoDotIcon aria-hidden />
              {t("release")}
            </Button>
          )}
          {secondary.includes("unavailable") && (
            <Button variant="link" onClick={onUnavailable} disabled={busy}>
              <CircleOffIcon aria-hidden />
              {t("unavailable")}
            </Button>
          )}
        </div>
      )}
    </>
  );
}
