"use client";

import { CheckIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type FormEvent, useId, useRef, useState } from "react";

import { sendJson } from "@/components/api";
import { FieldError } from "@/components/field-error";
import { FormAlert } from "@/components/form-alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { fieldLimits } from "@/shared/limits";

import { CharacterCount, showsCount } from "./character-count";
import { useItemRefusal } from "./item-refusals";

// The sheets of the item's buyer (docs/02-UX-DESIGN.md, section 2.4; design
// decision 4 of the T-14 change), with a note and Done:
// - "I bought it" (FR-25), with an optional buyer note (BR-25);
// - "Couldn't buy it" (FR-26), with a required note saying why (BR-25). Done
//   with the note empty points to the field and sends nothing.
// Both notes are limited by BR-32. With no answer the sheet stays open with
// the note, so the buyer can try again; a refusal closes it and the page says
// why. After either answer, the page decides where the focus goes, since the
// button that opened the sheet may be gone.

export type NoteAction = "purchase" | "unavailable";

const ACTIONS = {
  purchase: {
    path: "purchase",
    field: "buyerNote",
    required: false,
    title: "purchaseTitle",
    label: "purchaseNote",
  },
  unavailable: {
    path: "unavailable",
    field: "unavailableNote",
    required: true,
    title: "unavailableTitle",
    label: "unavailableNote",
  },
} as const;

export function NoteDialog({
  action,
  itemId,
  open,
  onOpenChange,
  onRefused,
  onSettled,
}: {
  action: NoteAction;
  itemId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRefused: (message: string) => void;
  /** Called as the sheet closes after an answer, with whether the note was saved. */
  onSettled: (saved: boolean) => void;
}) {
  const t = useTranslations("item");
  const tFields = useTranslations("fieldMessages");
  const router = useRouter();
  const handleRefusal = useItemRefusal();
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const config = ACTIONS[action];

  const [note, setNote] = useState("");
  const [missing, setMissing] = useState(false);
  const [alert, setAlert] = useState<string>();
  const [pending, setPending] = useState(false);
  const answer = useRef<"saved" | "refused">(undefined);

  function reset(next: boolean) {
    if (!next) {
      setNote("");
      setMissing(false);
      setAlert(undefined);
    }
    onOpenChange(next);
  }

  async function done(event: FormEvent) {
    event.preventDefault();
    setAlert(undefined);
    const text = note.trim();
    if (config.required && !text) {
      setMissing(true);
      field.current?.focus();
      return;
    }
    setPending(true);
    const result = await sendJson(
      `/items/${itemId}/${config.path}`,
      "POST",
      text ? { [config.field]: text } : {},
    );
    setPending(false);
    if (result.ok) {
      answer.current = "saved";
      reset(false);
      router.refresh();
      return;
    }
    const message = handleRefusal(result, action);
    if ("offline" in result) {
      setAlert(message);
      return;
    }
    answer.current = "refused";
    reset(false);
    onRefused(message);
  }

  const noteId = `${id}-note`;
  const errorId = `${id}-error`;
  const countId = `${id}-count`;
  const max = fieldLimits.note.max;
  const describedBy = [
    missing && errorId,
    showsCount(note.length, max) && countId,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Dialog
      open={open}
      // While the note is being sent the sheet stays open, so its answer
      // can't arrive after it closed and be taken for a later sheet's.
      onOpenChange={(next) => (next || !pending) && reset(next)}
    >
      <DialogContent
        variant="sheet"
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          const settled = answer.current;
          answer.current = undefined;
          if (!settled) return;
          event.preventDefault();
          onSettled(settled === "saved");
        }}
      >
        <DialogHeader>
          <DialogTitle>{t(config.title)}</DialogTitle>
        </DialogHeader>
        <form onSubmit={done} noValidate className="flex flex-col gap-5">
          {alert && <FormAlert>{alert}</FormAlert>}
          <div className="flex flex-col gap-2">
            <Label htmlFor={noteId} required={config.required}>
              {t(config.label)}
            </Label>
            <Textarea
              ref={field}
              id={noteId}
              value={note}
              maxLength={max}
              aria-required={config.required || undefined}
              aria-invalid={missing || undefined}
              aria-describedby={describedBy || undefined}
              onChange={(event) => {
                setNote(event.target.value);
                // Checked again as the buyer types, once Done pointed to it.
                if (missing) setMissing(!event.target.value.trim());
              }}
            />
            {missing && (
              <FieldError id={errorId}>
                {tFields("unavailableNoteRequired")}
              </FieldError>
            )}
            <CharacterCount id={countId} length={note.length} max={max} />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={pending} aria-busy={pending}>
              <CheckIcon aria-hidden />
              {t("done")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
