import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { PersonScreen } from "@/components/people/person-screen";

import { requireTab } from "../../shell-data";

// A new person (docs/02-UX-DESIGN.md, section 2.4; FR-09), in the current
// group, for members (BR-12).

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("people");
  return { title: t("newTitle") };
}

export default async function NewPersonPage() {
  const { currentGroup } = await requireTab("people");
  // The current group is always one the user is a member of (BR-13).
  if (!currentGroup) notFound();
  return <PersonScreen groupId={currentGroup.groupId} />;
}
