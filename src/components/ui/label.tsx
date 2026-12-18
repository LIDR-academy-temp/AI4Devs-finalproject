"use client";

import { Label as LabelPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

import { cn } from "./utils";

// Labels stay visible above their field, in label-lg, and a required field's
// label ends in `*`, hidden from screen readers, which hear the field's own
// required state instead (DESIGN.md, Persistent Labels).
export function Label({
  className,
  required,
  children,
  ...props
}: ComponentProps<typeof LabelPrimitive.Root> & { required?: boolean }) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "text-label-lg text-foreground flex items-center gap-2 font-semibold select-none",
        className,
      )}
      {...props}
    >
      {required ? (
        <span>
          {children} <span aria-hidden>*</span>
        </span>
      ) : (
        children
      )}
    </LabelPrimitive.Root>
  );
}
