"use client";

import type { CountryCode } from "libphonenumber-js";
import { ChevronDownIcon, MapPinIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type FormEvent, useId, useRef, useState } from "react";

import { sendJson } from "@/components/api";
import {
  countryName,
  useCountryNames,
  useCountryOptions,
  useHydrated,
} from "@/components/country-names";
import { FieldError } from "@/components/field-error";
import { FormAlert } from "@/components/form-alert";
import { CharacterCount, showsCount } from "@/components/lists/character-count";
import { useRefusalMessage } from "@/components/lists/item-refusals";
import { PhoneField } from "@/components/phone-field";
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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/components/ui/utils";
import { ADDRESS_COUNTRIES, isAddressCountry } from "@/shared/countries";
import {
  type FieldError as FieldErrorCode,
  fieldErrors,
} from "@/shared/fields";
import { fieldLimits } from "@/shared/limits";
import { createDeliveryAddressRequest } from "@/shared/requests";

import type { DeliveryAddress } from "./delivery-addresses";

// The delivery address form (FR-27; docs/02-UX-DESIGN.md, section 2.4), a
// sheet built from the Stitch addAddressModal: Place name, Receiver's name,
// Phone, Address, and Country, and no default option. Fields are checked on
// save and, from then on, as the member types (FR-39). Saving closes the sheet
// with the success toast; a failure stays inline with what was typed
// (section 2.7). First focus goes to the sheet's close button (DESIGN.md,
// Sheet Focus).

type Field = "label" | "receiverName" | "phone" | "address" | "country";

type Values = Record<Field, string>;

type Errors = Partial<Record<Field, FieldErrorCode>>;

type TextField = "label" | "receiverName" | "address";

const MAX = {
  label: fieldLimits.name.max,
  receiverName: fieldLimits.name.max,
  address: fieldLimits.deliveryAddress.max,
};

function countryOption(names: Intl.DisplayNames, code: CountryCode) {
  return countryName(names, code);
}

/** What is wrong with each field, by the same rules the server uses (BR-32). */
function check(values: Values): Errors {
  const result = createDeliveryAddressRequest.safeParse(values);
  if (result.success) return {};
  const found = fieldErrors(result.error, values) as Errors;
  // An empty phone is missing rather than invalid.
  if (found.phone && values.phone.trim() === "") found.phone = "required";
  return found;
}

export function AddressSheet({
  open,
  onOpenChange,
  groupId,
  address,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  /** The address being edited; none to add one. */
  address?: DeliveryAddress;
}) {
  const t = useTranslations("group");
  const tCommon = useTranslations("common");
  const tFields = useTranslations("fieldMessages");
  const tPhone = useTranslations("phoneField");
  const refusalMessage = useRefusalMessage();
  const router = useRouter();
  const toast = useToast();
  const id = useId();
  const refs = useRef<Partial<Record<Field, HTMLElement | null>>>({});

  const initial: Values = {
    label: address?.label ?? "",
    receiverName: address?.receiverName ?? "",
    phone: address?.phone ?? "",
    address: address?.address ?? "",
    country: address?.country ?? "",
  };
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Errors>({});
  // After the first save, fields are checked as the member types (FR-39).
  const [checking, setChecking] = useState(false);
  const [alert, setAlert] = useState<string>();
  const [pending, setPending] = useState(false);

  const hydrated = useHydrated();
  const names = useCountryNames();
  const countries = useCountryOptions(ADDRESS_COUNTRIES, countryOption);

  function change(field: Field, value: string) {
    const next = { ...values, [field]: value };
    setValues(next);
    if (checking) setErrors(check(next));
  }

  function focusFirst(found: Errors) {
    const first = (
      ["label", "receiverName", "phone", "address", "country"] as const
    ).find((field) => found[field]);
    if (first) refs.current[first]?.focus();
    return first !== undefined;
  }

  function message(field: Field, error: FieldErrorCode): string {
    if (error === "too_long" && field in MAX) {
      return tFields("tooLong", {
        max: String(MAX[field as keyof typeof MAX]),
      });
    }
    switch (field) {
      case "label":
      case "receiverName":
        return tFields("nameRequired");
      case "address":
        return t("addressRequired");
      case "phone":
        return error === "required"
          ? t("receiverPhoneRequired")
          : tPhone("invalid");
      case "country":
        return tPhone("chooseCountry");
    }
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setAlert(undefined);
    setChecking(true);
    const found = check(values);
    setErrors(found);
    if (focusFirst(found)) return;

    // An edit sends only what changed; with no change, the sheet just closes.
    const body = address
      ? Object.fromEntries(
          (Object.keys(values) as Field[])
            .filter((field) => values[field] !== initial[field])
            .map((field) => [field, values[field]]),
        )
      : values;
    if (address && Object.keys(body).length === 0) {
      onOpenChange(false);
      return;
    }

    setPending(true);
    const result = address
      ? await sendJson(`/delivery-addresses/${address.id}`, "PATCH", body)
      : await sendJson(`/groups/${groupId}/delivery-addresses`, "POST", body);
    setPending(false);

    if (result.ok) {
      onOpenChange(false);
      toast(t("addressSaved"));
      router.refresh();
      return;
    }
    if (!("offline" in result)) {
      if (result.error.fields) {
        const mapped = result.error.fields as Errors;
        setErrors(mapped);
        if (focusFirst(mapped)) return;
      }
      if (result.error.reason === "ADDRESS_LIMIT_REACHED") {
        setAlert(
          t("addressLimit", {
            max: String(fieldLimits.deliveryAddresses.maxCount),
          }),
        );
        return;
      }
    }
    setAlert(refusalMessage(result));
  }

  function describedBy(field: Field, length?: number, max?: number) {
    return (
      [
        errors[field] && `${id}-${field}-error`,
        length !== undefined &&
          max !== undefined &&
          showsCount(length, max) &&
          `${id}-${field}-count`,
      ]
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

  const labels: Record<TextField, string> = {
    label: t("placeName"),
    receiverName: t("receiverName"),
    address: t("address"),
  };

  function textField(field: TextField) {
    const max = MAX[field];
    const length = values[field].length;
    const shared = {
      id: `${id}-${field}`,
      value: values[field],
      required: true,
      maxLength: max,
      "aria-invalid": errors[field] ? true : undefined,
      "aria-describedby": describedBy(field, length, max),
    };
    return (
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-${field}`} required>
          {labels[field]}
        </Label>
        {field === "address" ? (
          <Textarea
            {...shared}
            ref={(element) => {
              refs.current[field] = element;
            }}
            onChange={(event) => change(field, event.target.value)}
          />
        ) : (
          <Input
            {...shared}
            ref={(element) => {
              refs.current[field] = element;
            }}
            autoComplete="off"
            onChange={(event) => change(field, event.target.value)}
          />
        )}
        {errorFor(field)}
        <CharacterCount id={`${id}-${field}-count`} length={length} max={max} />
      </div>
    );
  }

  const country = isAddressCountry(values.country) ? values.country : undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent variant="sheet" aria-describedby={undefined}>
        <DialogHeader>
          <div className="flex items-center gap-3">
            {/* Decorative, as on the Stitch screen 08-group. */}
            <span
              aria-hidden
              className="bg-accent text-primary flex size-10 shrink-0 items-center justify-center rounded-full"
            >
              <MapPinIcon className="size-5" />
            </span>
            <DialogTitle>
              {address ? t("editAddress") : t("addAddress")}
            </DialogTitle>
          </div>
        </DialogHeader>
        <form onSubmit={save} noValidate className="flex flex-col gap-5">
          {alert && <FormAlert>{alert}</FormAlert>}
          {textField("label")}
          {textField("receiverName")}
          <div
            ref={(element) => {
              refs.current.phone = element?.querySelector("input") ?? null;
            }}
          >
            <PhoneField
              label={t("phone")}
              requiredMessage={t("receiverPhoneRequired")}
              initialValue={initial.phone}
              defaultCountry={country}
              onChange={(value) => change("phone", value)}
              error={errors.phone ? message("phone", errors.phone) : undefined}
            />
          </div>
          {textField("address")}
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-country`} required>
              {t("country")}
            </Label>
            <div className="relative">
              <select
                ref={(element) => {
                  refs.current.country = element;
                }}
                id={`${id}-country`}
                className={cn(
                  fieldClassName,
                  // Room for the chevron, also when focused or invalid.
                  "cursor-pointer appearance-none pr-12! focus:pr-[calc(3rem-0.5px)]! aria-invalid:pr-[calc(3rem-0.5px)]!",
                )}
                value={values.country}
                required
                aria-invalid={errors.country ? true : undefined}
                aria-describedby={describedBy("country")}
                onChange={(event) => change("country", event.target.value)}
              >
                <option value="">{tPhone("chooseCountry")}</option>
                {hydrated
                  ? countries.map(({ code, label }) => (
                      <option key={code} value={code}>
                        {label}
                      </option>
                    ))
                  : country && (
                      <option
                        key={`initial-${country}`}
                        value={country}
                        suppressHydrationWarning
                      >
                        {countryName(names, country)}
                      </option>
                    )}
              </select>
              <ChevronDownIcon
                className="text-muted-foreground pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2"
                aria-hidden
              />
            </div>
            {errorFor("country")}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={pending} aria-busy={pending}>
              {pending ? tCommon("saving") : tCommon("save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
