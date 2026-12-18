"use client";

import {
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  InfoIcon,
  MapPinIcon,
  MessageCircleIcon,
  PhoneIcon,
  PlaneIcon,
  ShipIcon,
  TruckIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type FormEvent, useId, useRef, useState } from "react";

import { sendJson } from "@/components/api";
import { countryName, useCountryNames } from "@/components/country-names";
import { FieldError } from "@/components/field-error";
import { FormAlert } from "@/components/form-alert";
import { CharacterCount, showsCount } from "@/components/lists/character-count";
import { useItemRefusal } from "@/components/lists/item-refusals";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { fieldClassName, Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/components/ui/utils";
import type { ShippingChoices } from "@/server/services/shipments";
import { notAfterToday, todayIn } from "@/shared/dates";
import {
  type FieldError as FieldErrorCode,
  fieldErrors,
} from "@/shared/fields";
import { fieldLimits } from "@/shared/limits";
import {
  createShipmentRequest,
  SHIPPING_SERVICES,
  type ShippingService,
} from "@/shared/requests";
import { whatsappLink } from "@/shared/whatsapp";

// Mark as shipped (FR-28, FR-29; docs/02-UX-DESIGN.md, section 2.4; design
// decisions 7 and 10 of the T-16 change), a sheet for one item or a section's
// selection: Ship to, with the chosen address's details and Copy, or the
// no-address message with Message on WhatsApp; the ship date, starting with
// today; and the agency and service, starting with the buyer's last ones.
// Fields are checked on Done and, from then on, as the buyer types (FR-39).
// A refusal stays inline with the values, and the screen refreshes. First
// focus goes to the sheet's close button (DESIGN.md, Sheet Focus). Styled to
// DESIGN.md and design/stitch/11-mark-as-shipped.

type Field = "deliveryAddressId" | "shipDate" | "agency" | "service";

type Values = {
  deliveryAddressId: string;
  shipDate: string;
  agency: string;
  service: ShippingService | "";
};

type Errors = Partial<Record<Field, FieldErrorCode>>;

const FIELDS: readonly Field[] = [
  "deliveryAddressId",
  "shipDate",
  "agency",
  "service",
];

const COPIED_FOR_MS = 3000;

// Decorative: each option's label names the service.
const SERVICE_ICONS = { maritime: ShipIcon, air: PlaneIcon } as const;

/** Today on this device, as the date field takes it (BR-28). */
function deviceToday(): string {
  return todayIn(Intl.DateTimeFormat().resolvedOptions().timeZone, new Date());
}

function initialValues(choices: ShippingChoices): Values {
  const preferred =
    choices.addresses.find(({ isDefault }) => isDefault) ??
    choices.addresses[0];
  return {
    deliveryAddressId: preferred?.id ?? "",
    shipDate: deviceToday(),
    agency: choices.last?.agency ?? "",
    service: choices.last?.service ?? "",
  };
}

/** What is wrong with each field, by the rules the server uses (BR-28, BR-32). */
function check(values: Values, itemIds: readonly string[]): Errors {
  const body = {
    itemIds,
    shipDate: values.shipDate,
    agency: values.agency,
    service: values.service || undefined,
    deliveryAddressId: values.deliveryAddressId || null,
  };
  const result = createShipmentRequest.safeParse(body);
  const found: Errors = result.success
    ? {}
    : (fieldErrors(result.error, body) as Errors);
  if (values.shipDate === "") found.shipDate = "required";
  else if (!found.shipDate && !notAfterToday(values.shipDate, deviceToday())) {
    found.shipDate = "invalid";
  }
  return found;
}

export function ShipSheet({
  open,
  onOpenChange,
  groupId,
  groupName,
  items,
  choices,
  onSettled,
  afterShipping,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  groupName: string;
  /** The purchased items to ship, all of the group. */
  items: readonly { id: string; name: string }[];
  choices: ShippingChoices;
  /** Called as the sheet closes after an answer, with whether the items were shipped. */
  onSettled?: (shipped: boolean) => void;
  /**
   * Where to go after a shipment, in place of refreshing the screen: for a
   * former buyer, whose shipped item is no longer theirs to open (BR-11;
   * design decision 3 of the T-40 change).
   */
  afterShipping?: string;
}) {
  const t = useTranslations("shipping");
  const tItem = useTranslations("item");
  const tCommon = useTranslations("common");
  const tFields = useTranslations("fieldMessages");
  const tErrors = useTranslations("errors");
  const router = useRouter();
  const handleRefusal = useItemRefusal();
  const names = useCountryNames();
  const id = useId();
  const refs = useRef<Partial<Record<Field, HTMLElement | null>>>({});
  const answer = useRef<boolean>(undefined);

  const [values, setValues] = useState<Values>(() => initialValues(choices));
  const [errors, setErrors] = useState<Errors>({});
  // After the first Done, fields are checked as the buyer types (FR-39).
  const [checking, setChecking] = useState(false);
  const [alert, setAlert] = useState<string>();
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [choosingContact, setChoosingContact] = useState(false);

  const itemIds = items.map((item) => item.id);
  const { addresses, contacts } = choices;
  const address =
    addresses.find(({ id }) => id === values.deliveryAddressId) ??
    addresses.find(({ isDefault }) => isDefault) ??
    addresses[0];

  // Each opening starts again from today and the latest choices.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setValues(initialValues(choices));
      setErrors({});
      setChecking(false);
      setAlert(undefined);
      setCopied(false);
      setChoosingContact(false);
    }
  }

  // An address deleted meanwhile leaves the choices with the refresh: the
  // value follows what Ship to now shows, so Done checks and sends the same
  // address, and "no longer available" stays until the buyer acts.
  if (address && address.id !== values.deliveryAddressId) {
    setValues({ ...values, deliveryAddressId: address.id });
  }

  function changeOpen(next: boolean) {
    // While the shipment is being sent the sheet stays open, so its answer
    // can't arrive after it closed.
    if (!next && pending) return;
    onOpenChange(next);
  }

  function change<F extends Field>(field: F, value: Values[F]) {
    const next = { ...values, [field]: value };
    setValues(next);
    if (checking) setErrors(check(next, itemIds));
  }

  function focusFirst(found: Errors) {
    const first = FIELDS.find((field) => found[field]);
    if (first) refs.current[first]?.focus();
    return first !== undefined;
  }

  function message(field: Field, error: FieldErrorCode): string {
    switch (field) {
      case "deliveryAddressId":
        return t("addressUnavailable");
      case "shipDate":
        return error === "required"
          ? t("shipDateRequired")
          : t("shipDateLater");
      case "agency":
        return error === "too_long"
          ? tFields("tooLong", { max: String(fieldLimits.agency.max) })
          : t("agencyRequired");
      case "service":
        return t("serviceRequired");
    }
  }

  async function copy() {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(
        [address.receiverName, address.phone, address.address].join("\n"),
      );
      setCopied(true);
      setTimeout(() => setCopied(false), COPIED_FOR_MS);
    } catch {
      setCopied(false);
    }
  }

  async function done(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setAlert(undefined);
    setChecking(true);
    const found = check(values, itemIds);
    setErrors(found);
    if (focusFirst(found)) return;

    setPending(true);
    const result = await sendJson(`/groups/${groupId}/shipments`, "POST", {
      itemIds,
      shipDate: values.shipDate,
      agency: values.agency,
      service: values.service,
      deliveryAddressId: address?.id ?? null,
    });
    setPending(false);

    if (result.ok) {
      answer.current = true;
      onOpenChange(false);
      if (afterShipping) router.replace(afterShipping);
      else router.refresh();
      return;
    }
    if (!("offline" in result) && result.error.code === "VALIDATION_FAILED") {
      const { itemIds: itemsRefused, ...fields } = (result.error.fields ??
        {}) as Errors & { itemIds?: string };
      if (itemsRefused) {
        // An item is no longer one the buyer can ship here.
        router.refresh();
        setAlert(tErrors("ITEM_CHANGED"));
        return;
      }
      setErrors(fields);
      // The address was deleted: the sheet gets the group's addresses again.
      if (fields.deliveryAddressId) router.refresh();
      focusFirst(fields);
      return;
    }
    setAlert(handleRefusal(result));
  }

  function describedBy(field: Field, extra?: string | false) {
    return (
      [errors[field] && `${id}-${field}-error`, extra]
        .filter(Boolean)
        .join(" ") || undefined
    );
  }

  function errorFor(field: Field) {
    const error = errors[field];
    return error ? (
      <FieldError id={`${id}-${field}-error`}>
        {message(field, error)}
      </FieldError>
    ) : null;
  }

  function contactLink(contact: { name: string; whatsappNumber: string }) {
    return whatsappLink(
      contact.whatsappNumber,
      t("addressMessage", { name: contact.name, group: groupName }),
    );
  }

  const agencyMax = fieldLimits.agency.max;
  const agencyCountId = `${id}-agency-count`;
  const today = open ? deviceToday() : undefined;

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent
        variant="sheet"
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          const shipped = answer.current;
          answer.current = undefined;
          if (!onSettled) return;
          // The button that opened the sheet may be gone after a shipment.
          if (shipped) event.preventDefault();
          onSettled(shipped === true);
        }}
      >
        <DialogHeader>
          <div className="flex items-center gap-3">
            {/* Decorative: the truck in the Shipped colors (DESIGN.md,
                Status Color Pairing Rules). */}
            <span
              aria-hidden
              className="bg-status-shipped-bg text-status-shipped-text flex size-10 shrink-0 items-center justify-center rounded-full"
            >
              <TruckIcon className="size-5" />
            </span>
            <DialogTitle>{t("title", { count: items.length })}</DialogTitle>
          </div>
        </DialogHeader>
        <form onSubmit={done} noValidate className="flex flex-col gap-5">
          {alert && <FormAlert>{alert}</FormAlert>}

          {address ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <MapPinIcon
                  className="text-primary size-5 shrink-0"
                  aria-hidden
                />
                <Label htmlFor={`${id}-deliveryAddressId`} required>
                  {t("shipTo")}
                </Label>
              </div>
              {/* Native select, so the phone's own picker opens; only the
                  arrow is drawn (DESIGN.md, Input Fields & Selectors). */}
              <div className="relative">
                <select
                  ref={(element) => {
                    refs.current.deliveryAddressId = element;
                  }}
                  id={`${id}-deliveryAddressId`}
                  className={cn(
                    fieldClassName,
                    "cursor-pointer appearance-none pr-12",
                  )}
                  value={address.id}
                  required
                  aria-invalid={errors.deliveryAddressId ? true : undefined}
                  aria-describedby={describedBy(
                    "deliveryAddressId",
                    `${id}-address-receiver ${id}-address-place`,
                  )}
                  onChange={(event) => {
                    // Choosing another address answers "no longer available".
                    setErrors((now) => ({
                      ...now,
                      deliveryAddressId: undefined,
                    }));
                    change("deliveryAddressId", event.target.value);
                  }}
                >
                  {addresses.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon
                  className="text-muted-foreground pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2"
                  aria-hidden
                />
              </div>
              {errorFor("deliveryAddressId")}
              {/* The chosen address, with Copy at its top right but last in
                  reading order, after the address it copies. Ship to's
                  description is the receiver and the place, never Copy. */}
              <div className="bg-secondary text-body-md text-foreground grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-3 rounded-md p-4 [overflow-wrap:anywhere]">
                <div
                  id={`${id}-address-receiver`}
                  className="flex min-h-12 flex-col justify-center gap-1"
                >
                  <p className="text-body-lg font-semibold">
                    {address.receiverName}
                  </p>
                  <p className="flex items-center gap-2">
                    <PhoneIcon
                      className="text-secondary-foreground size-4 shrink-0"
                      aria-hidden
                    />
                    {address.phone}
                  </p>
                </div>
                <div
                  id={`${id}-address-place`}
                  className="col-span-2 flex flex-col gap-1"
                >
                  <p className="whitespace-pre-wrap">{address.address}</p>
                  <p suppressHydrationWarning>
                    {countryName(names, address.country)}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  className="col-start-2 row-start-1 px-4"
                  onClick={copy}
                >
                  {copied ? (
                    <CheckIcon aria-hidden />
                  ) : (
                    <CopyIcon aria-hidden />
                  )}
                  {copied ? t("copied") : t("copy")}
                </Button>
              </div>
              <span aria-live="polite" className="sr-only">
                {copied ? t("copied") : ""}
              </span>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {/* An information callout: the items can still be shipped
                  (DESIGN.md, Alerts & Callouts). */}
              <p className="bg-secondary text-body-md text-secondary-foreground flex items-start gap-3 rounded-lg p-4">
                <InfoIcon className="mt-0.5 size-5 shrink-0" aria-hidden />
                {t("noAddress")}
              </p>
              {contacts.length === 1 && (
                <Button asChild variant="whatsapp" className="w-full">
                  <a
                    href={contactLink(contacts[0]!)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircleIcon aria-hidden />
                    {t("messageOnWhatsApp")}
                    <span className="sr-only">
                      ({tCommon("opensInNewTab")})
                    </span>
                  </a>
                </Button>
              )}
              {contacts.length > 1 && (
                <>
                  <Button
                    type="button"
                    variant="whatsapp"
                    className="w-full"
                    aria-expanded={choosingContact}
                    aria-controls={`${id}-contacts`}
                    onClick={() => setChoosingContact((now) => !now)}
                  >
                    <MessageCircleIcon aria-hidden />
                    {t("messageOnWhatsApp")}
                  </Button>
                  {choosingContact && (
                    <section
                      id={`${id}-contacts`}
                      aria-labelledby={`${id}-contacts-title`}
                      className="flex flex-col gap-2"
                    >
                      <h3
                        id={`${id}-contacts-title`}
                        className="text-label-lg font-semibold"
                      >
                        {t("chooseContact")}
                      </h3>
                      <ul className="flex flex-col gap-2">
                        {contacts.map((contact) => (
                          <li key={contact.id}>
                            <Button
                              asChild
                              variant="secondary"
                              className="w-full justify-start"
                            >
                              <a
                                href={contactLink(contact)}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <span className="min-w-0 [overflow-wrap:anywhere]">
                                  {contact.name}
                                </span>
                                <span className="sr-only">
                                  ({tCommon("opensInNewTab")})
                                </span>
                              </a>
                            </Button>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                </>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-shipDate`} required>
              {t("shipDate")}
            </Label>
            <Input
              ref={(element) => {
                refs.current.shipDate = element;
              }}
              id={`${id}-shipDate`}
              type="date"
              value={values.shipDate}
              max={today}
              required
              aria-invalid={errors.shipDate ? true : undefined}
              aria-describedby={describedBy("shipDate")}
              onChange={(event) => change("shipDate", event.target.value)}
            />
            {errorFor("shipDate")}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-agency`} required>
              {t("agency")}
            </Label>
            <Input
              ref={(element) => {
                refs.current.agency = element;
              }}
              id={`${id}-agency`}
              value={values.agency}
              maxLength={agencyMax}
              autoComplete="off"
              required
              aria-invalid={errors.agency ? true : undefined}
              aria-describedby={describedBy(
                "agency",
                showsCount(values.agency.length, agencyMax) && agencyCountId,
              )}
              onChange={(event) => change("agency", event.target.value)}
            />
            {errorFor("agency")}
            <CharacterCount
              id={agencyCountId}
              length={values.agency.length}
              max={agencyMax}
            />
          </div>

          <fieldset
            className="group/service flex flex-col gap-2"
            aria-invalid={errors.service ? true : undefined}
            aria-describedby={describedBy("service")}
          >
            <legend className="text-label-lg text-foreground mb-2 font-semibold">
              {t("service")} <span aria-hidden>*</span>
            </legend>
            {/* Stacked tiles; the chosen one is filled (DESIGN.md, Checkboxes &
                Radio Controls, Border Hierarchy). The circle is the native
                radio itself. */}
            <div className="flex flex-col gap-3">
              {SHIPPING_SERVICES.map((service, index) => {
                const Icon = SERVICE_ICONS[service];
                return (
                  <label
                    key={service}
                    className="border-input bg-card text-foreground has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground has-[:checked]:hover:border-primary-hover has-[:checked]:hover:bg-primary-hover group-aria-invalid/service:border-destructive has-[:focus-visible]:ring-ring not-has-[:checked]:hover:bg-muted flex min-h-14 cursor-pointer items-center gap-3 rounded-md border-2 px-4 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2"
                  >
                    <input
                      ref={
                        index === 0
                          ? (element) => {
                              refs.current.service = element;
                            }
                          : undefined
                      }
                      type="radio"
                      name={`${id}-service`}
                      value={service}
                      checked={values.service === service}
                      required
                      className="border-input bg-card checked:border-card checked:bg-primary size-6 shrink-0 cursor-pointer appearance-none rounded-full border-2 outline-none checked:shadow-[inset_0_0_0_5px_var(--color-card)] forced-colors:appearance-auto"
                      onChange={() => change("service", service)}
                    />
                    <Icon className="size-5 shrink-0" aria-hidden />
                    <span className="text-body-lg font-semibold">
                      {t(`services.${service}`)}
                    </span>
                  </label>
                );
              })}
            </div>
            {errorFor("service")}
          </fieldset>

          <DialogFooter>
            <Button
              type="submit"
              className="w-full"
              // With every item refused, nothing is left to ship.
              disabled={pending || items.length === 0}
              aria-busy={pending}
            >
              <CheckIcon aria-hidden />
              {tItem("done")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
