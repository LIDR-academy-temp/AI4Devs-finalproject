import type { ReactNode, Ref } from "react";

// The item page's summary card (DESIGN.md, Cards & List Rows; the Stitch
// screen 06-item-page): the status chip, the item's name as the page's
// heading, and who it is for with the quantity. The heading takes the focus
// after an action, through `headingRef`.

export function ItemSummary({
  name,
  headingRef,
  chip,
  meta,
}: {
  name: string;
  headingRef: Ref<HTMLHeadingElement>;
  /** The status chip. */
  chip: ReactNode;
  /** Who the item is for and its quantity. */
  meta: ReactNode;
}) {
  return (
    <div className="border-border bg-card shadow-card flex flex-col items-start gap-3 rounded-xl border-[1.5px] p-5">
      {chip}
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-headline-xl-mobile md:text-headline-xl w-full font-bold [overflow-wrap:anywhere] outline-none"
      >
        {name}
      </h1>
      {meta}
    </div>
  );
}
