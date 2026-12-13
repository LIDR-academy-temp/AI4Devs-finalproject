import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { PersonScreen } from "@/components/people/person-screen";
import { db } from "@/server/db/client";
import { ForbiddenError, NotAvailableError } from "@/server/services/errors";
import { getRecipient } from "@/server/services/recipients";

import { requireTab } from "../../shell-data";

// A person's page (docs/02-UX-DESIGN.md, section 2.4; FR-09, FR-10), for
// members of their group. A buyer of that group, like anyone outside it, gets
// the "not available" state (BR-12, BR-13; design decision 4).

type Props = { params: Promise<{ recipientId: string }> };

const loadPerson = cache(async (recipientId: string) => {
  const { user } = await requireTab("people");
  return getRecipient(db, user.id, recipientId).catch((error: unknown) => {
    if (error instanceof NotAvailableError || error instanceof ForbiddenError) {
      notFound();
    }
    throw error;
  });
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const person = await loadPerson((await params).recipientId);
  return { title: person.name };
}

export default async function PersonPage({ params }: Props) {
  const person = await loadPerson((await params).recipientId);
  return <PersonScreen person={person} />;
}
