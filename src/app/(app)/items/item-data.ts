import { notFound } from "next/navigation";
import { cache } from "react";

import { db } from "@/server/db/client";
import { NotAvailableError } from "@/server/services/errors";
import { getItem, listItems } from "@/server/services/items";
import { listLists, loadList } from "@/server/services/lists";
import { listRecipients } from "@/server/services/recipients";
import { shippingChoices } from "@/server/services/shipments";

import { loadShell } from "../shell-data";

// What the item page and the edit form read about an item, through the
// services (design decision 1). An item the user can't see gets the "not
// available" state, the same as one that doesn't exist (BR-13). Read once
// per request, for the page and its title.

export const loadItemPage = cache(async (itemId: string) => {
  const { user } = await loadShell();
  const language = user.language ?? "es";

  const item = await getItem(db, user.id, itemId, language).catch(
    (error: unknown) => {
      if (error instanceof NotAvailableError) notFound();
      throw error;
    },
  );
  const list = await loadList(db, item.listId);
  const membership =
    list && user.memberships.find(({ groupId }) => groupId === list.groupId);
  if (!list || !membership) notFound();
  const isMember = membership.type === "member";

  // Members see the item's list beside the item on desktop (design decision 6),
  // and choose among the group's people when editing it.
  const [lists, items, people] = isMember
    ? await Promise.all([
        listLists(db, user.id, list.groupId),
        listItems(db, user.id, list.id, {}, language),
        listRecipients(db, user.id, list.groupId),
      ])
    : [[], [], []];
  // The buyer's own purchased item can be shipped from here (FR-29).
  const shipping =
    item.status === "purchased" && item.buyer?.id === user.id
      ? await shippingChoices(db, user.id, list.groupId, language)
      : null;

  return {
    user,
    item,
    groupId: list.groupId,
    groupName: membership.groupName,
    isMember,
    lists,
    listItems: items,
    people,
    shipping,
  };
});

export type ItemPageData = Awaited<ReturnType<typeof loadItemPage>>;
