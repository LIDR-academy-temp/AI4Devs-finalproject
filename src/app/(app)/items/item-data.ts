import { notFound } from "next/navigation";
import { cache } from "react";

import { db } from "@/server/db/client";
import { NotAvailableError } from "@/server/services/errors";
import { getItemWithGroup, listItems } from "@/server/services/items";
import { listLists } from "@/server/services/lists";
import { listRecipients } from "@/server/services/recipients";
import { shippingChoices } from "@/server/services/shipments";

import { loadShell } from "../shell-data";

// What the item page and the edit form read about an item, through the
// services (design decision 1). An item the user can't see gets the "not
// available" state, the same as one that doesn't exist (BR-13). A buyer whose
// membership ended still reads the item they purchased, until they ship it
// (BR-11; design decision 2 of the T-40 change). Read once per request, for
// the page and its title.

export const loadItemPage = cache(async (itemId: string) => {
  const { user } = await loadShell();
  const language = user.language ?? "es";

  const { item, group, role } = await getItemWithGroup(
    db,
    user.id,
    itemId,
    language,
  ).catch((error: unknown) => {
    if (error instanceof NotAvailableError) notFound();
    throw error;
  });
  const isMember = role === "member";

  // Members see the item's list beside the item on desktop (design decision 6),
  // and choose among the group's people when editing it.
  const [lists, items, people] = isMember
    ? await Promise.all([
        listLists(db, user.id, group.id),
        listItems(db, user.id, item.listId, {}, language),
        listRecipients(db, user.id, group.id),
      ])
    : [[], [], []];
  // The buyer's own purchased item can be shipped from here (FR-29).
  const shipping =
    item.status === "purchased" && item.buyer?.id === user.id
      ? await shippingChoices(db, user.id, group.id, language)
      : null;

  return {
    user,
    item,
    groupId: group.id,
    groupName: group.name,
    isMember,
    // A former buyer leaves the page after shipping (design decision 3 of the
    // T-40 change).
    former: role === "former",
    lists,
    listItems: items,
    people,
    shipping,
  };
});

export type ItemPageData = Awaited<ReturnType<typeof loadItemPage>>;
