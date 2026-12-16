"use client";

import { LayoutGridIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Chip, ChipRow } from "@/components/lists/item-filters";
import { NO_TO_BUY_FILTERS, type ToBuyFilters } from "@/shared/items";

// The group and list filters on To buy (FR-21; docs/02-UX-DESIGN.md, section
// 2.4). The group row appears only when the items come from two or more
// groups, which is when there are groups to choose; choosing a group resets
// the list to "All".

type Choice = { id: string; name: string };

export function ToBuyFilterRows({
  groups,
  lists,
  groupId,
  listId,
  onChoose,
}: {
  groups: readonly Choice[];
  lists: readonly (Choice & { groupName: string | null })[];
  groupId: string;
  listId: string;
  onChoose: (filters: ToBuyFilters) => void;
}) {
  const t = useTranslations("toBuy");

  return (
    <div className="flex flex-col gap-3">
      {groups.length > 0 && (
        <ChipRow label={t("byGroup")}>
          <Chip
            pressed={groupId === "all"}
            onClick={() => onChoose(NO_TO_BUY_FILTERS)}
          >
            {t("all")}
          </Chip>
          {groups.map((group) => (
            <Chip
              key={group.id}
              pressed={groupId === group.id}
              onClick={() => onChoose({ groupId: group.id, listId: "all" })}
            >
              {group.name}
            </Chip>
          ))}
        </ChipRow>
      )}
      <ChipRow label={t("byList")}>
        <Chip
          pressed={listId === "all"}
          onClick={() => onChoose({ groupId, listId: "all" })}
        >
          <LayoutGridIcon aria-hidden />
          {t("all")}
        </Chip>
        {lists.map((list) => (
          <Chip
            key={list.id}
            pressed={listId === list.id}
            onClick={() => onChoose({ groupId, listId: list.id })}
          >
            {list.groupName
              ? t("listInGroup", { list: list.name, group: list.groupName })
              : list.name}
          </Chip>
        ))}
      </ChipRow>
    </div>
  );
}
