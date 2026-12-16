import { ChevronRightIcon, MapPinIcon, TruckIcon } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";

import { calendarDate } from "@/i18n/formats";
import type { ShipmentDetailsView } from "@/server/services/shipments";

// A shipped item's shipping block (FR-30; docs/02-UX-DESIGN.md, section 2.4;
// design decision 11 of the T-16 change): the ship date and service, the
// agency, where it went when the shipment has an address, and the shipment's
// other items, which expand in place, each opening its page. The ship date is
// a calendar date, the same day in every time zone (FR-38).

export function ShippingBlock({ shipment }: { shipment: ShipmentDetailsView }) {
  const t = useTranslations("shipping");
  const tStatus = useTranslations("status");
  const format = useFormatter();
  const others = shipment.otherItems;

  return (
    <section
      aria-labelledby="shipping-details"
      className="border-status-shipped-border bg-card shadow-card flex flex-col gap-3 rounded-xl border-[1.5px] p-5"
    >
      <div className="text-status-shipped-text flex items-center gap-2">
        <TruckIcon className="size-6 shrink-0" aria-hidden />
        <h2 id="shipping-details" className="text-body-xl font-semibold">
          {tStatus("shipped")}
        </h2>
      </div>
      <div className="bg-muted flex flex-col gap-1 rounded-md px-4 py-3">
        <p className="text-body-lg font-semibold">
          <time dateTime={shipment.shipDate}>
            {format.dateTime(calendarDate(shipment.shipDate), "long")}
          </time>
          {" · "}
          {t(`services.${shipment.service}`)}
        </p>
        <p className="text-body-lg text-muted-foreground [overflow-wrap:anywhere]">
          {shipment.agency}
        </p>
        {shipment.address && (
          <p className="text-body-lg flex items-start gap-2 [overflow-wrap:anywhere]">
            <MapPinIcon
              className="text-muted-foreground mt-[3px] size-5 shrink-0"
              aria-hidden
            />
            {t("to", { place: shipment.address.label })}
          </p>
        )}
      </div>
      {others.length > 0 && (
        <details className="group/same">
          <summary className="text-primary hover:text-primary-hover focus-visible:ring-ring flex min-h-12 cursor-pointer list-none items-center gap-1 rounded-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-offset-2 [&::-webkit-details-marker]:hidden">
            {t("sameShipment", { count: others.length })}
            <ChevronRightIcon
              className="size-5 transition-transform group-open/same:rotate-90 motion-reduce:transition-none"
              aria-hidden
            />
          </summary>
          <ul className="flex flex-col">
            {others.map((other) => (
              <li key={other.id}>
                <Link
                  href={`/items/${other.id}`}
                  className="text-body-lg hover:text-primary focus-visible:ring-ring flex min-h-12 items-center rounded-sm [overflow-wrap:anywhere] underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                >
                  {other.name}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
