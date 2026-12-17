import { PhoneIcon, ShoppingBagIcon, StarIcon, UsersIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { initialsOf } from "@/components/app-shell/app-shell";
import { EmptyState } from "@/components/screen-states";
import { formatInternational } from "@/shared/phone";

import { SectionHeading } from "./section-heading";

// The people in the group (FR-07, BR-04, BR-12; docs/02-UX-DESIGN.md, section
// 2.4): the members with their emails and the Owner tag, and the buyers with
// their WhatsApp numbers. With no buyers, the section invites one (section 2.7).
// Both lists share one card, as on the Stitch screen 08-group.

type Member = {
  id: string;
  name: string;
  isOwner: boolean;
  email: string | null;
};

type Buyer = { id: string; name: string; whatsappNumber: string | null };

function PersonRow({
  name,
  detail,
  tag,
}: {
  name: string;
  detail: ReactNode;
  tag?: ReactNode;
}) {
  return (
    <li className="border-border bg-card flex items-center gap-3 rounded-lg border-[1.5px] p-4">
      <span
        className="bg-primary text-primary-foreground text-headline-md flex size-11 shrink-0 items-center justify-center rounded-full font-bold"
        aria-hidden
      >
        {initialsOf(name, null)}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="text-label-lg min-w-0 break-words">{name}</p>
          {tag}
        </div>
        {detail && (
          <p className="text-body-md text-muted-foreground flex items-center gap-1.5 break-all">
            {detail}
          </p>
        )}
      </div>
    </li>
  );
}

export function PeopleSection({
  members,
  buyers,
  inviteBuyer,
}: {
  members: readonly Member[];
  buyers: readonly Buyer[];
  /** Invite a buyer, for the empty state. */
  inviteBuyer: ReactNode;
}) {
  const t = useTranslations("group");
  return (
    <div className="border-border bg-card shadow-card flex flex-col gap-6 rounded-xl border-[1.5px] p-4 sm:p-5">
      <section className="flex flex-col gap-3">
        <SectionHeading icon={UsersIcon}>{t("members")}</SectionHeading>
        <ul className="flex flex-col gap-3">
          {members.map((member) => (
            <PersonRow
              key={member.id}
              name={member.name}
              detail={member.email}
              tag={
                member.isOwner && (
                  <span className="bg-accent text-accent-foreground text-body-md inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 font-semibold">
                    <StarIcon className="size-4" aria-hidden />
                    {t("owner")}
                  </span>
                )
              }
            />
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <SectionHeading icon={ShoppingBagIcon}>{t("buyers")}</SectionHeading>
        {buyers.length === 0 ? (
          <EmptyState
            icon={ShoppingBagIcon}
            action={inviteBuyer}
            // Inside the card: the Stitch empty state, not a nested card.
            className="bg-muted border-2 border-dashed shadow-none"
          >
            {t("noBuyers")}
          </EmptyState>
        ) : (
          <ul className="flex flex-col gap-3">
            {buyers.map((buyer) => (
              <PersonRow
                key={buyer.id}
                name={buyer.name}
                detail={
                  buyer.whatsappNumber && (
                    <>
                      {/* Decorative: the number is their WhatsApp (BR-04). */}
                      <PhoneIcon
                        className="text-whatsapp size-4 shrink-0"
                        aria-hidden
                      />
                      {formatInternational(buyer.whatsappNumber)}
                    </>
                  )
                }
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
