"use client";

import {
  type CountryCode,
  getCountries,
  getCountryCallingCode,
} from "libphonenumber-js";
import { ChevronDownIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";

import { composePhone, formatAsTyped, splitPhone } from "@/shared/phone";

import {
  countryName,
  useCountryNames,
  useCountryOptions,
  useHydrated,
} from "./country-names";
import { FieldError } from "./field-error";
import { fieldClassName, Input } from "./ui/input";
import { cn } from "./ui/utils";

// A phone number with a country selector and formatting as the user types
// (docs/02-UX-DESIGN.md, section 2.8): the WhatsApp number by default, and the
// receiver's phone in the delivery address form, with its own legend and
// message (DESIGN.md, Phone Field). Country names come from the browser in the
// page's language, built once the page has hydrated (country-names.ts, T-36).

const PHONE_COUNTRIES = getCountries();

function countryLabel(names: Intl.DisplayNames, code: CountryCode) {
  return `${countryName(names, code)} (+${getCountryCallingCode(code)})`;
}

type PhoneFieldProps = {
  /** The saved number, in international format, if any. */
  initialValue?: string | null;
  /**
   * The country to start with when there is no saved number. It is followed
   * until the user types a number or chooses the phone's country.
   */
  defaultCountry?: CountryCode;
  /** Called with the number to send each time it changes. */
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  /** The group's legend; the WhatsApp number's by default. */
  label?: string;
  /** Read to screen readers while there is no error; the WhatsApp number's by default. */
  requiredMessage?: string;
};

export function PhoneField({
  initialValue,
  defaultCountry,
  onChange,
  error,
  disabled,
  label,
  requiredMessage,
}: PhoneFieldProps) {
  const t = useTranslations("phoneField");
  const id = useId();
  const initial = splitPhone(initialValue);
  // Undefined until the user types or chooses, so the country can follow
  // defaultCountry while the field is untouched.
  const [chosen, setChosen] = useState<{ country: CountryCode | undefined }>();
  const country = chosen ? chosen.country : (initial.country ?? defaultCountry);
  const [national, setNational] = useState(initial.national);
  const hydrated = useHydrated();
  const names = useCountryNames();
  const countries = useCountryOptions(PHONE_COUNTRIES, countryLabel);

  function update(nextCountry: CountryCode | undefined, text: string) {
    setChosen({ country: nextCountry });
    setNational(text);
    onChange(composePhone(nextCountry, text));
  }

  const errorId = `${id}-error`;
  const helpId = `${id}-help`;

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-label-lg mb-2 font-semibold">
        {label ?? t("label")} <span aria-hidden>*</span>
      </legend>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="flex flex-col gap-1 sm:w-2/5">
          <label htmlFor={`${id}-country`} className="text-body-md">
            {t("country")}
          </label>
          {/* The arrow is drawn, as on the other selects, so it looks the
              same on every browser (DESIGN.md, Input Fields & Selectors). */}
          <div className="relative">
            <select
              id={`${id}-country`}
              className={cn(
                fieldClassName,
                "cursor-pointer appearance-none pr-12! focus:pr-[calc(3rem-0.5px)]!",
              )}
              value={country ?? ""}
              disabled={disabled}
              onChange={(event) =>
                update(
                  (event.target.value || undefined) as CountryCode | undefined,
                  formatAsTyped(
                    (event.target.value || undefined) as
                      CountryCode | undefined,
                    national,
                  ),
                )
              }
            >
              <option value="">{t("chooseCountry")}</option>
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
                      {countryLabel(names, country)}
                    </option>
                  )}
            </select>
            <ChevronDownIcon
              className="text-muted-foreground pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2"
              aria-hidden
            />
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-1">
          <label htmlFor={`${id}-number`} className="text-body-md">
            {t("number")}
          </label>
          <Input
            id={`${id}-number`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={national}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : helpId}
            onChange={(event) =>
              update(country, formatAsTyped(country, event.target.value))
            }
          />
        </div>
      </div>
      {error ? (
        <FieldError id={errorId}>{error}</FieldError>
      ) : (
        <span id={helpId} className="sr-only">
          {requiredMessage ?? t("required")}
        </span>
      )}
    </fieldset>
  );
}
