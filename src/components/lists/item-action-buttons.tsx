"use client";

import {
  BanIcon,
  CircleCheckIcon,
  LockOpenIcon,
  PencilIcon,
  ShoppingCartIcon,
  TruckIcon,
} from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { MouseEvent } from "react";

import { Button } from "@/components/ui/button";
import type { ItemAction } from "@/shared/items";

// The item page's main button and secondary actions for the user and the
// status (docs/02-UX-DESIGN.md, section 2.5), in a card (the Stitch screen
// 06-item-page): the main button across the card, and Release and Couldn't
// buy it as secondary buttons side by side, stacking when their labels don't
// fit. Reserve and release get the pressed button, which takes the focus back
// when there is no answer.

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
  const showsMain =
    main === "reserve" ||
    main === "purchase" ||
    main === "edit" ||
    (main === "ship" && canShip);
  if (!showsMain && secondary.length === 0) return null;

  return (
    <div className="border-border bg-card shadow-card p-space-md flex flex-col gap-3 rounded-xl border-[1.5px]">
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
        <div className="grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-2">
          {secondary.includes("release") && (
            <Button
              variant="secondary"
              className="px-3 text-center"
              onClick={(event: MouseEvent<HTMLButtonElement>) =>
                onRelease(event.currentTarget)
              }
              disabled={busy}
              aria-busy={pending === "release"}
            >
              <LockOpenIcon aria-hidden />
              {t("release")}
            </Button>
          )}
          {secondary.includes("unavailable") && (
            <Button
              variant="secondary"
              className="px-3 text-center"
              onClick={onUnavailable}
              disabled={busy}
            >
              <BanIcon aria-hidden />
              {t("unavailable")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
