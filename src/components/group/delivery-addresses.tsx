"use client";

import {
  BadgeCheckIcon,
  GlobeIcon,
  MapPinIcon,
  MapPinPlusIcon,
  PencilIcon,
  PhoneIcon,
  StarIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";

import { sendJson } from "@/components/api";
import {
  countryName,
  useCountryNames,
  useHydrated,
} from "@/components/country-names";
import { FormAlert } from "@/components/form-alert";
import { useRefusalMessage } from "@/components/lists/item-refusals";
import { EmptyState } from "@/components/screen-states";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/components/ui/utils";
import { fieldLimits } from "@/shared/limits";
import { formatInternational } from "@/shared/phone";

import { AddressSheet } from "./address-sheet";
import { SectionHeading } from "./section-heading";

// The group's delivery addresses on Group (FR-27, BR-27; docs/02-UX-DESIGN.md,
// sections 2.4 and 2.7): a card per address, the default first with its tag,
// + Add address up to 10, and on each card Edit, Make default, and Delete.
// Delete asks first, with Cancel focused; on the default while other addresses
// exist, it says to choose another default first. Each change is confirmed
// with a toast; refusals and failures stay on the card.

export type DeliveryAddress = {
  id: string;
  label: string;
  receiverName: string;
  phone: string;
  address: string;
  country: string;
  isDefault: boolean;
};

const MAX = fieldLimits.deliveryAddresses.maxCount;

export function DeliveryAddresses({
  groupId,
  addresses,
}: {
  groupId: string;
  /** The default first, then by when they were added. */
  addresses: readonly DeliveryAddress[];
}) {
  const t = useTranslations("group");
  const tItem = useTranslations("item");
  const tCommon = useTranslations("common");
  const refusalMessage = useRefusalMessage();
  const router = useRouter();
  const toast = useToast();
  const id = useId();

  // The sheet gets a new key each time it opens, so it starts from the
  // address it edits, or empty.
  const [sheet, setSheet] = useState<{
    key: number;
    open: boolean;
    address?: DeliveryAddress;
  }>({ key: 0, open: false });
  const [deleting, setDeleting] = useState<DeliveryAddress>();
  const [pending, setPending] = useState<string>();
  const [alerts, setAlerts] = useState<Record<string, string>>({});

  const atLimit = addresses.length >= MAX;
  const limitId = `${id}-limit`;

  function openSheet(address?: DeliveryAddress) {
    setSheet(({ key }) => ({ key: key + 1, open: true, address }));
  }

  function showAlert(addressId: string, message?: string) {
    setAlerts((current) => {
      const next = { ...current };
      if (message) next[addressId] = message;
      else delete next[addressId];
      return next;
    });
  }

  async function makeDefault(address: DeliveryAddress) {
    showAlert(address.id);
    setPending(address.id);
    const result = await sendJson(
      `/delivery-addresses/${address.id}`,
      "PATCH",
      { isDefault: true },
    );
    setPending(undefined);
    if (result.ok) {
      // Messages on other cards, such as "choose another default first",
      // no longer apply.
      setAlerts({});
      toast(t("nowDefault", { place: address.label }));
      router.refresh();
      return;
    }
    showAlert(address.id, refusalMessage(result));
  }

  function askToDelete(address: DeliveryAddress) {
    showAlert(address.id);
    if (address.isDefault && addresses.length > 1) {
      showAlert(address.id, t("chooseAnotherDefault"));
      return;
    }
    setDeleting(address);
  }

  async function remove(address: DeliveryAddress) {
    setPending(address.id);
    const result = await sendJson(
      `/delivery-addresses/${address.id}`,
      "DELETE",
      undefined,
    );
    setPending(undefined);
    setDeleting(undefined);
    if (result.ok) {
      setAlerts({});
      toast(t("addressDeleted"));
      router.refresh();
      return;
    }
    if (
      !("offline" in result) &&
      result.error.reason === "DEFAULT_ADDRESS_NOT_DELETABLE"
    ) {
      // Another member changed the default meanwhile.
      showAlert(address.id, t("chooseAnotherDefault"));
      router.refresh();
      return;
    }
    showAlert(address.id, refusalMessage(result));
  }

  const addButton = (
    <Button
      onClick={() => openSheet()}
      disabled={atLimit}
      aria-describedby={atLimit ? limitId : undefined}
    >
      <MapPinPlusIcon aria-hidden />
      {t("addAddressButton")}
    </Button>
  );

  return (
    <section className="border-border bg-card shadow-card flex flex-col gap-4 rounded-xl border-[1.5px] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionHeading icon={MapPinIcon}>
          {t("deliveryAddresses")}
        </SectionHeading>
        {addresses.length > 0 && addButton}
      </div>
      {atLimit && (
        <p id={limitId} className="text-body-md text-muted-foreground">
          {t("addressLimit", { max: String(MAX) })}
        </p>
      )}

      {addresses.length === 0 ? (
        <EmptyState
          icon={MapPinIcon}
          action={addButton}
          // Inside the card: the Stitch empty state, not a nested card.
          className="bg-muted border-2 border-dashed shadow-none"
        >
          {t("noAddresses")}
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {addresses.map((address) => (
            <AddressCard
              key={address.id}
              address={address}
              alert={alerts[address.id]}
              pending={pending === address.id}
              onEdit={() => openSheet(address)}
              onMakeDefault={() => makeDefault(address)}
              onDelete={() => askToDelete(address)}
            />
          ))}
        </ul>
      )}

      <AddressSheet
        key={sheet.key}
        open={sheet.open}
        onOpenChange={(open) => setSheet((current) => ({ ...current, open }))}
        groupId={groupId}
        address={sheet.address}
      />

      <Dialog
        open={deleting !== undefined}
        onOpenChange={(open) => {
          if (!open) setDeleting(undefined);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {tItem("deleteTitle", { name: deleting?.label ?? "" })}
            </DialogTitle>
            <DialogDescription>{t("deleteAddressBody")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">{tCommon("cancel")}</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => deleting && remove(deleting)}
              disabled={pending !== undefined}
              aria-busy={pending !== undefined}
            >
              <Trash2Icon aria-hidden />
              {tItem("delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function AddressCard({
  address,
  alert,
  pending,
  onEdit,
  onMakeDefault,
  onDelete,
}: {
  address: DeliveryAddress;
  alert?: string;
  pending: boolean;
  onEdit: () => void;
  onMakeDefault: () => void;
  onDelete: () => void;
}) {
  const t = useTranslations("group");
  const tItem = useTranslations("item");
  const names = useCountryNames();
  const hydrated = useHydrated();
  const headingId = useId();

  return (
    <li
      aria-labelledby={headingId}
      className={cn(
        "flex flex-col gap-3 rounded-lg border-[1.5px] p-4",
        address.isDefault
          ? "border-primary/30 bg-accent/40"
          : "border-border bg-card",
      )}
    >
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3
            id={headingId}
            className="text-headline-md min-w-0 font-bold break-words"
          >
            {address.label}
          </h3>
          {address.isDefault && (
            <span className="bg-status-shipped-bg text-status-shipped-text text-body-md inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 font-semibold">
              <BadgeCheckIcon className="size-4" aria-hidden />
              {t("default")}
            </span>
          )}
        </div>
        <p
          className={cn(
            "text-body-md flex items-center gap-1.5 font-semibold break-words",
            address.isDefault ? "text-primary" : "text-secondary-foreground",
          )}
        >
          <UserIcon className="size-4 shrink-0" aria-hidden />
          {t("receiver", { name: address.receiverName })}
        </p>
      </div>

      <dl
        className={cn(
          "text-body-md flex flex-col gap-2 rounded-md p-3",
          // On the tinted default card the details sit on white.
          address.isDefault ? "bg-card border-border border" : "bg-muted",
        )}
      >
        <div className="flex items-start gap-2">
          <dt>
            <PhoneIcon
              className="text-whatsapp mt-1 size-4 shrink-0"
              aria-hidden
            />
            <span className="sr-only">{t("phone")}</span>
          </dt>
          <dd className="font-semibold break-all">
            {formatInternational(address.phone)}
          </dd>
        </div>
        <div className="flex items-start gap-2">
          <dt>
            <MapPinIcon
              className={cn(
                "mt-1 size-4 shrink-0",
                address.isDefault ? "text-primary" : "text-muted-foreground",
              )}
              aria-hidden
            />
            <span className="sr-only">{t("address")}</span>
          </dt>
          <dd className="break-words whitespace-pre-line">{address.address}</dd>
        </div>
        <div className="text-muted-foreground flex items-start gap-2">
          <dt>
            <GlobeIcon className="mt-1 size-4 shrink-0" aria-hidden />
            <span className="sr-only">{t("country")}</span>
          </dt>
          {/* The browser names the country once hydrated (T-36). */}
          <dd key={hydrated ? "browser" : "server"} suppressHydrationWarning>
            {countryName(names, address.country)}
          </dd>
        </div>
      </dl>

      {alert && <FormAlert>{alert}</FormAlert>}

      <div className="flex flex-wrap items-center justify-end gap-2">
        {!address.isDefault && (
          <Button
            variant="link"
            onClick={onMakeDefault}
            disabled={pending}
            aria-busy={pending}
            className="mr-auto"
          >
            <StarIcon aria-hidden />
            {t("makeDefault")}
          </Button>
        )}
        <Button variant="secondary" onClick={onEdit} disabled={pending}>
          <PencilIcon aria-hidden />
          {tItem("edit")}
        </Button>
        <Button variant="destructive" onClick={onDelete} disabled={pending}>
          <Trash2Icon aria-hidden />
          {tItem("delete")}
        </Button>
      </div>
    </li>
  );
}
