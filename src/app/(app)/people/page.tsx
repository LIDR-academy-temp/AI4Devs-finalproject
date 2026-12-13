import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { PeopleList } from "@/components/people/people-list";
import { db } from "@/server/db/client";
import { listRecipients } from "@/server/services/recipients";

import { requireTab } from "../shell-data";

// People (docs/02-UX-DESIGN.md, section 2.3; FR-09): the current group's
// people, for members (BR-12).

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("tabs");
  return { title: t("people") };
}

export default async function PeoplePage() {
  const { user, currentGroup } = await requireTab("people");
  // The People tab requires a member group, and the current group is one.
  if (!currentGroup) notFound();
  const people = await listRecipients(db, user.id, currentGroup.groupId);
  return <PeopleList people={people} />;
}
